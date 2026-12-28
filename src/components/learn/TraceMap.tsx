"use client";
import { useState } from "react";
import type { VisualTrace } from "@/lib/viz/types";

export function TraceMap({trace,position,jump}:{trace:VisualTrace;position:number;jump:(i:number)=>void}){
  const [field,choose]=useState("");
  const steps=trace.steps;
  const at=Math.min(position,steps.length-1);
  const current=steps[at], prior=steps[at-1];
  const keys=Array.from(new Set(steps.flatMap(s=>Object.keys(s.variables))));
  const numeric=keys.filter(k=>steps.some(s=>typeof s.variables[k]==="number"&&Number.isFinite(s.variables[k])));
  const key=numeric.includes(field)?field:numeric[0];
  const start=Math.max(0,Math.min(at-10,steps.length-25));
  const slice=steps.slice(start,start+25);
  const bars=slice.map((s,i)=>{
    const value=key?s.variables[key]:s.metrics.operations??start+i+1;
    return typeof value==="number"&&Number.isFinite(value)?value:null;
  });
  const min=Math.min(0,...bars.map(x=>x??0)),max=Math.max(0,...bars.map(x=>x??0));
  const span=max-min||1;
  const changes=Object.entries(current.variables).filter(([k,v])=>!prior||prior.variables[k]!==v);
  return <div className="trace-map">
    <div className="bench-top">
      <strong>Step history</strong>
      {numeric.length?<select aria-label="Track a variable" value={key} onChange={e=>choose(e.target.value)}>{numeric.map(k=><option key={k}>{k}</option>)}</select>:<span>Operations / step</span>}
      <span>{start+1}–{start+slice.length} of {steps.length}</span>
    </div>
    <div className="trace-bars">{slice.map((s,i)=>{
      const value=bars[i],active=start+i===at;
      return <button key={start+i} aria-current={active?"step":undefined} onClick={()=>jump(start+i)}
        title={s.title+" · "+(value??"—")} aria-label={"Step "+(start+i+1)+", "+s.title+", "+(value??"no value")}>
        <span style={{bottom:(-min/span*100)+"%"}}/>
        {value!==null&&<i style={{bottom:((Math.min(value,0)-min)/span*100)+"%",height:Math.max(3,Math.abs(value)/span*100)+"%"}}/>}
      </button>
    })}</div>
    <div className="trace-change">
      <strong>{key??"Progress"} · {bars[at-start]??"—"}</strong>
      {changes.filter(([k])=>k!==key).slice(0,5).map(([k,v])=>
        <code key={k}>{k} {prior&&k in prior.variables?String(prior.variables[k])+" → ":""}{String(v)}</code>
      )}
      {current.calculation&&<span>{current.calculation}</span>}
    </div>
  </div>;
}
