"use client";

import { useEffect, useMemo, useState } from "react";
import { describe, display, frames, same, type Recording, type State } from "@/lib/leetcode/replay";
import recordings from "@/lib/leetcode/recordings.json";

export const recordedIds = new Set<number>(recordings);

function Matrix({ rows, previous }: { rows: unknown[][]; previous: unknown }) {
  return <div className="rx-scroll"><table><tbody>
    {rows.map((row,r)=><tr key={r}>
      {row.map((cell,c)=><td key={c} data-hot={!same(cell,Array.isArray(previous)?previous[r]?.[c]:undefined)}>{display(cell)}</td>)}
    </tr>)}
  </tbody></table></div>;
}

function Tree({ list }: {list: unknown[]}) {
  const levels: number[][] = [[0]];
  const edges: [number,number][] = [];
  let cursor = 1;
  while (cursor < list.length && levels.at(-1)?.length) {
    const children:number[] = [];
    for (const parent of levels.at(-1) ?? []) {
      for(let j=0;j<2 && cursor<list.length;j++,cursor++) {
        if(list[cursor]!==null){ children.push(cursor);edges.push([parent,cursor]); }
      }
    }
    levels.push(children);
  }
  const width = Math.max(240,...levels.map(row=>row.length*60));
  const xy:Record<number,{x:number;y:number}> = {};
  levels.forEach((row,i)=>row.forEach((id,k)=>{xy[id]={x:width*(k+.5)/row.length,y:22+i*54}}));
  return <div className="rx-scroll"><svg width={width} height={levels.length*54} role="img" aria-label={"Level order "+display(list)}>
    {edges.map(([a,b])=><line key={b} x1={xy[a].x} x2={xy[b].x} y1={xy[a].y} y2={xy[b].y} stroke="var(--text-muted)"/>)}
    {Object.entries(xy).map(([id,{x,y}])=><g key={id}>
      <circle cx={x} cy={y} r="18" fill="var(--bg-elevated)" stroke="var(--accent-cyan)"/>
      <text x={x} y={y+4} textAnchor="middle" fill="currentColor" fontSize="11">{display(list[+id])}</text>
    </g>)}
  </svg></div>;
}

function Values({name, value, previous, state, code}:{
  name:string; value:unknown; previous:unknown; state:State; code:string
}) {
  const data = value as State | null;
  if (Array.isArray(data?.TreeNode)) return <Tree list={data.TreeNode}/>;
  const linked = Array.isArray(data?.ListNode);
  const sequence = linked ? data?.ListNode : typeof value==="string" && value.length>1 && value.length<=24 && !value.includes(" ") ? Array.from(value) : value;
  if (Array.isArray(sequence)) {
    if (!sequence.length) return <code>[]</code>;
    if(sequence.every(x=>Array.isArray(x))) return <Matrix rows={sequence as unknown[][]} previous={previous}/>;
    const prior = linked ? (previous as State)?.ListNode : typeof previous==="string"?Array.from(previous):previous;
    const indices = Object.entries(state).filter(([k,n])=>typeof n==="number" && Number.isInteger(n) &&
      (code.includes(name+"["+k+"]") || (Object.values(state).filter(Array.isArray).length<=1 && /^(i|j|l|r|lo|hi|left|right|mid|idx|start|end)$/.test(k))));
    return <div className="rx-cells">{sequence.map((v,i)=>
      <span key={i} data-hot={!same(v,Array.isArray(prior)?prior[i]:undefined)}>
        <small>{i}</small><b>{display(v)}</b>
        <em>{linked?(i===sequence.length-1?"∅":"→"):indices.filter(([,n])=>n===i).map(([k])=>k).join(" ")}</em>
      </span>)}</div>;
  }
  if (value!==null && typeof value==="object") {
    const pairs = Object.entries(value);
    return pairs.length?<div className="rx-pairs">{pairs.map(([k,v])=>
      <code key={k} data-hot={!same((previous as State)?.[k],v)}>{k} → {display(v)}</code>)}</div>:<code>{"{}"}</code>;
  }
  return <code>{display(value)}</code>;
}

export function Timeline({record}:{record:Recording}) {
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
      <strong>{record.sql?"SQL query replay":"Python execution replay"}</strong>
      <span>{record.sampled||run.some(s=>s.skipped)?"Sampled steps · ":""}{at+1} / {run.length}</span>
    </div>
    <div className="rx-grid">
      <div className="rx-view">
        <div className="rx-meta">{step.scope} {step.depth>0&&" · depth "+step.depth}</div>
        <div className="rx-state">
          {Object.entries(step.values).map(([k,v])=>
            <div key={k} className="rx-var" data-changed={step.changed.includes(k)}>
              <strong>{k}</strong>
              <Values name={k} value={v} previous={step.before[k]} code={step.code} state={step.values}/>
            </div>)}
        </div>
        {at===last && <div className="rx-answer">✓ Matched output　<code>{display(record.answer)}</code></div>}
      </div>
      <div className="rx-path">
        <div className="rx-meta">Execution order</div>
        {run.slice(Math.max(0,at-2),at+4).map((s,i)=>{
          const n=Math.max(0,at-2)+i;
          return <button key={n} onClick={()=>go(n)} aria-current={n===at?"step":undefined}>
            <span>{s.line||"IN"}</span><code>{s.code}</code>
          </button>})}
      </div>
    </div>
    <div className="rx-note" aria-live="polite">{describe(run,at,record)}</div>
    <div className="rx-controls">
      <button onClick={()=>go(0)} aria-label="Restart replay">↺</button>
      <button onClick={()=>go(at-1)} disabled={!at} aria-label="Previous operation">‹</button>
      <button className="rx-play" onClick={()=>{if(at===last)set(0);play(!playing)}}>{playing?"Pause":at===last?"Replay":"▶ Play"}</button>
      <button onClick={()=>go(at+1)} disabled={at===last} aria-label="Next operation">›</button>
      <input aria-label="Execution position" type="range" min={0} max={last} value={at} onChange={e=>go(+e.target.value)}/>
      <select aria-label="Replay speed" value={speed} onChange={e=>rate(+e.target.value)}>{[.5,1,1.5,2,4].map(n=><option key={n} value={n}>{n}×</option>)}</select>
    </div>
    <footer>One checked example · Highlights show changes. Index labels show matching positions. Long values may be shortened.{" "}
      <a href={record.source==="dataset"?"https://github.com/newfacade/LeetCodeDataset":"https://github.com/doocs/leetcode"}>{record.source==="dataset"?"LeetCodeDataset":"Doocs"}</a>
      {" · "}<a href="/traces/NOTICE.txt">Sources and licenses</a>
    </footer>
  </section>;
}

export function Execution({id}:{id:number}) {
  const [record,set]=useState<Recording|null>(null);
  const [failed,fail]=useState(false);
  const [retry,refresh]=useState(0);
  useEffect(()=>{
    if(!recordedIds.has(id))return;
    const c=new AbortController();
    fetch("/traces/"+Math.floor(id/50)+".json",{signal:c.signal}).then(async res=>{
      if(!res.ok)throw Error();
      const data=(await res.json())[id];
      if(!data?.steps?.length)throw Error();
      if(!c.signal.aborted)set(data);
    }).catch(()=>{if(!c.signal.aborted)fail(true)});
    return ()=>c.abort();
  },[id,retry]);
  if(!recordedIds.has(id))return null;
  if(failed)return <button onClick={()=>{fail(false);refresh(retry+1)}}>Replay unavailable · Retry</button>;
  return record?<Timeline record={record}/>:<p>Loading execution replay…</p>;
}
