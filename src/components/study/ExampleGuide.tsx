"use client";

import {useState} from "react";
import {hints} from "@/lib/leetcode/hints";
import type {State} from "@/lib/leetcode/replay";
import {Values} from "./StateValues";

export type Example = {input:State; output:unknown; details:string[]};

function Fields({values}:{values:State}) {
  return <div className="rx-state">
    {Object.entries(values).map(([k,value])=>(
      <div className="rx-var" key={k}>
        <strong>{k}</strong>
        <Values name={k} value={value} previous={value} state={{}} code=""/>
      </div>
    ))}
  </div>;
}

export function ExampleGuide({id,examples}:{id:number;examples:Example[]}) {
  const [selected,choose]=useState(0);
  const [position,seek]=useState(0);
  const example=examples[selected];
  const details=example.details.length ? example.details : hints[id] ?? [];
  const last=details.length+1;
  const finished=position===last;
  const output=example.output;
  const table=typeof output==="object" && output!==null && !Array.isArray(output);
  return <section className="rx" aria-label="Worked example">
    <div className="rx-head"><strong>Visual example</strong><span>Step {position+1} / {last+1}</span></div>
    {examples.length>1 && <div className="vl-tabs rx-tabs">
      {examples.map((_,i)=><button key={i} aria-pressed={i===selected} onClick={()=>{choose(i);seek(0)}}>Example {i+1}</button>)}
    </div>}
    <div className="rx-grid">
      <div className="rx-view">
        <div className="rx-meta">Input</div>
        <Fields values={example.input}/>
      </div>
      <div className="rx-path rx-guide">
        <div className="rx-meta">{finished?"Expected output":position?"Reasoning":"Your prediction"}</div>
        <div aria-live="polite">
          {finished ? <Fields values={table?output as State:{output}}/> :
            position ? <ol>{details.slice(0,position).map((line,i)=><li key={i} aria-current={position===i+1?"step":undefined}>{line}</li>)}</ol> :
            <p>Read the input and predict the output. Step through the explanation or reveal the answer to check your prediction.</p>}
        </div>
      </div>
    </div>
    <div className="rx-controls">
      <button onClick={()=>seek(0)} aria-label="Restart example">↺</button>
      <button disabled={!position} onClick={()=>seek(position-1)} aria-label="Previous example step">‹</button>
      <button className="rx-play" onClick={()=>seek(finished?0:position+1)}>{finished?"Restart":position===last-1?"Reveal":"Next →"}</button>
      <input type="range" aria-label="Example position" min="0" max={last} value={position} onChange={e=>seek(+e.target.value)}/>
      {!finished&&position<last-1&&<button className="rx-reveal" onClick={()=>seek(last)}>Reveal answer</button>}
    </div>
    <footer>Worked example only · No execution trace · Adapted from <a href="https://github.com/doocs/leetcode">Doocs</a> · <a href="/traces/NOTICE.txt">CC BY-SA 4.0</a></footer>
  </section>;
}
