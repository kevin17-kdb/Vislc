"use client";

import { useEffect, useMemo, useState } from "react";
import { describe, display, frames, type Recording } from "@/lib/leetcode/replay";
import recordings from "@/lib/leetcode/recordings.json";

import { Solutions } from "./Solutions";
import { RotateCcw, ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import {Values} from "./StateValues";
import guided from "@/lib/leetcode/examples.json";
import { ExampleGuide, type Example } from "./ExampleGuide";

const exampleIds = new Set<number>(guided);
export const recordedIds = new Set<number>(recordings);

export function Timeline({record,id}:{record:Recording;id:number}) {
  const run=useMemo(()=>frames(record),[record]);
  const [at,set]=useState(0);
  const [speed,rate]=useState(1);
  const [playing,play]=useState(false);
  const last=run.length-1;
  const step=run[at];
  function go(i:number){play(false);set(Math.max(0,Math.min(last,i)))}
  useEffect(()=>{
    if(!playing || at===last)return;
    const timer=setTimeout(()=>{set(at+1);if(at+1===last)play(false)},1450/speed);
    return ()=>clearTimeout(timer);
  },[playing,at,last,speed]);
  return <section className="rx" aria-label="Solution replay" tabIndex={0}
    onKeyDown={e=>{if(e.target!==e.currentTarget)return;
      if(e.key==="ArrowLeft"||e.key==="ArrowRight"){e.preventDefault();go(at+(e.key==="ArrowLeft"?-1:1))}}}>
    <div className="rx-head">
      <strong>{record.sql ? "Query walkthrough" : "Visual walkthrough"}</strong>
      <span>{record.sampled||run.some(s=>s.skipped)?"Sampled steps · ":""}{at+1} / {run.length}</span>
    </div>
    <div className="rx-meter"><div style={{width: ((at+1)/run.length*100)+"%"}}/></div>
    <div className="rx-grid study-split">
      <div className="run-column">
      <div className="rx-view">
        <div className="rx-meta"><span className="change-key">Changed</span>{step.scope} {step.depth>0&&" · depth "+step.depth}</div>
        <div className="rx-state">
          {Object.entries(step.values).map(([k,v])=>
            <div key={k} className="rx-var" data-changed={at>0 && step.changed.includes(k)}>
              <strong>{k}</strong>
              <Values name={k} value={v} previous={at ? step.before[k] : v} code={step.code} state={step.values}/>
            </div>)}
        </div>
        {at===last && <div className="rx-answer">✓ Matched output　<code>{display(record.answer)}</code></div>}
      </div>
    <div className="rx-note" aria-live="polite"><strong>{!at?"Input":at===last?"Output":step.skipped?"Jump":step.changed.length?"Update":"Step"}</strong> {describe(run,at,record)}</div>
    <div className="rx-controls">
      <button onClick={()=>go(0)} aria-label="Restart replay"><RotateCcw size={16}/></button>
      <button onClick={()=>go(at-1)} disabled={!at} aria-label="Previous operation"><ChevronLeft size={19}/></button>
      <button className="rx-play" onClick={()=>{if(at===last)set(0);play(!playing)}}>{playing?<Pause size={15}/>:<Play size={15}/>} {playing?"Pause":at===last?"Replay":"Play"}</button>
      <button onClick={()=>go(at+1)} disabled={at===last} aria-label="Next operation"><ChevronRight size={19}/></button>
      <input aria-label="Execution position" type="range" min={0} max={last} value={at} onChange={e=>go(+e.target.value)}/>
      <select aria-label="Replay speed" value={speed} onChange={e=>rate(+e.target.value)}>{[.5,1,1.5,2,4].map(n=><option key={n} value={n}>{n}×</option>)}</select>
    </div>
      <details className="trace-details">
        <summary>{record.sql ? "SQL query plan" : record.source==="observed" ? "Recorded operations" : "Python execution trace"}</summary>
      <div className="rx-path">
        <div className="rx-meta">Execution order · select a step</div>
        {run.slice(Math.max(0,at-2),at+4).map((s,i)=>{
          const n=Math.max(0,at-2)+i;
          return <button key={n} onClick={()=>go(n)} aria-current={n===at?"step":undefined}>
            <span>{s.line||"IN"}</span><code>{s.code}</code>
          </button>})}
      </div>
      </details>
      </div>
      <Solutions id={id} drawer/>
    </div>
    <footer>{record.sql?"Query plan and result rows. Row order may differ. ":""}{record.source==="studio"?"Illustrative model. ":""}One recorded example. Long values may be shortened.{" "}
      {record.source==="observed" ? <a href="https://github.com/kamyu104/LeetCode-Solutions">Observed states · summarized operations</a> : record.source==="studio" ? "Vislc · illustrative algorithm on a fixed input" : <a href={record.source==="dataset"?"https://github.com/newfacade/LeetCodeDataset":"https://github.com/doocs/leetcode"}>{record.source==="dataset"?"LeetCodeDataset":"Doocs"}</a>}
      {" · "}<a href="/traces/NOTICE.txt">Sources and licenses</a>
    </footer>
  </section>;
}

export function Execution({id}:{id:number}) {
  return <StudyModes key={id} id={id}/>;
}

function StudyModes({id}:{id:number}) {
  const [guide,showGuide]=useState(!recordedIds.has(id));
  return <>
    {guide && <Solutions id={id}/>}
    {exampleIds.has(id)&&recordedIds.has(id)&&
      <div role="group" aria-label="Study mode" className="study-modes">
        {["Watch replay","Predict the output"].map((label,index)=>
          <button key={label} type="button" aria-pressed={guide===Boolean(index)}
            onClick={()=>showGuide(Boolean(index))}>{label}</button>)}
      </div>}
    <RecordingView key={String(guide)} id={id} guide={guide}/>
  </>;
}

function RecordingView({id,guide}:{id:number;guide:boolean}) {
  const [record,set]=useState<Recording|Example[]|null>(null);

  const [failed,fail]=useState(false);
  const [retry,refresh]=useState(0);
  useEffect(()=>{
    if(!recordedIds.has(id)&&!exampleIds.has(id))return;
    const c=new AbortController();
    fetch("/traces/"+(guide?"examples-":"")+Math.floor(id/50)+".json",{signal:c.signal}).then(async res=>{
      if(!res.ok)throw Error();
      const data=(await res.json())[id];
      if(guide ? !Array.isArray(data)||!data.length : !data?.steps?.length)throw Error();
      if(!c.signal.aborted)set(data);
    }).catch(()=>{if(!c.signal.aborted)fail(true)});
    return ()=>c.abort();
  },[id,guide,retry]);
  if(!recordedIds.has(id)&&!exampleIds.has(id))return null;
  if(Array.isArray(record))return <ExampleGuide id={id} examples={record}/>;
  if(failed)return <><Solutions id={id}/><button onClick={()=>{fail(false);refresh(retry+1)}}>Replay unavailable · Retry</button></>;
  return record?<Timeline id={id} record={record}/>:<p>Loading visualization…</p>;
}
