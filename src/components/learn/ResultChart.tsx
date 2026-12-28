"use client";
import {useState} from "react";
import type {SqlQueryOutput} from "@/lib/sql/pgliteRunner";

function number(value:unknown) {
  if(typeof value!=="number" && typeof value!=="bigint" && !(typeof value==="string"&&value.trim()))return null;
  const n=Number(value);
  return Number.isFinite(n)?n:null;
}

export function ResultChart({result}:{result:SqlQueryOutput}) {
  const [field,setField]=useState("");
  const [label,setLabel]=useState("");
  const rows=result.rows.slice(0,20);
  const fields=result.columns.filter(c=>rows.some(r=>number(r[c])!==null)&&rows.every(r=>r[c]==null||number(r[c])!==null));
  const key=fields.includes(field)?field:fields.find(f=>!/(^id$|_id$)/i.test(f))??fields[0];
  const labels=result.columns.filter(c=>c!==key);
  const name=labels.includes(label)?label:labels.find(f=>!fields.includes(f))??labels[0];
  if(!rows.length||result.error)return null;
  const groups=new Map<string,number>();
  rows.forEach(r=>{const s=String(r[name]??"NULL");groups.set(s,(groups.get(s)??0)+1)});
  const pairs=key?rows.map((row,i)=>({label:name?String(row[name]??"NULL"):"#"+(i+1),value:number(row[key])})):Array.from(groups,([label,value])=>({label,value}));
  const max=Math.max(0,...pairs.map(x=>x.value??0)),min=Math.min(0,...pairs.map(x=>x.value??0)),span=max-min||1;
  return <section className="trace-map">
    <div className="bench-top"><strong>Query result · {key||"Row counts"}</strong>
      {fields.length>0&&<select aria-label="Value column" value={key} onChange={e=>setField(e.target.value)}>{fields.map(f=><option key={f}>{f}</option>)}</select>}
      {labels.length>0&&<select aria-label="Label column" value={name} onChange={e=>setLabel(e.target.value)}>{labels.map(f=><option key={f}>{f}</option>)}</select>}
      {result.rows.length>20&&<span>First 20 rows</span>}
    </div>
    <div className="bench-bars">{pairs.map(({label,value},i)=><div key={i}>
      <span title={label}>{label}</span>
      <div><i style={{marginLeft:((Math.min(value??0,0)-min)/span*100)+"%",width:(Math.abs(value??0)/span*100)+"%",background:(value??0)<0?"var(--accent-rose)":undefined}}/></div>
      <b>{value??"NULL"}</b>
    </div>)}</div>
  </section>;
}
