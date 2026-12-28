import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { frames, describe } from "../src/lib/leetcode/replay.ts";
const read=path=>JSON.parse(readFileSync(new URL("../"+path,import.meta.url),"utf8"));
const ids=read("src/lib/leetcode/recordings.json");
const catalog=read("src/lib/leetcode/index.json");
const seen=new Set();
let total=0, sql=0, shortened=0;
for(const chunk of new Set(ids.map(id=>Math.floor(id/50)))) {
  const entries=read("public/traces/"+chunk+".json");
  for(const [key,r] of Object.entries(entries)){
    const id=Number(key);
    assert.equal(catalog[id-1][0],id);
    assert.equal(Math.floor(id/50),chunk);
    assert(!seen.has(id));
    seen.add(id);
    const run=frames(r);
    assert(run.length>=2 && Object.hasOwn(r,"answer"),key);
    for(const [at,step] of run.entries()){
      assert(step.line===0 || r.lines[step.line],key+" line "+step.line);
      assert(Number.isInteger(step.depth)&&step.depth>=0,key);
      assert(describe(run,at,r).length,key);
      total++;
    }
    assert(Object.hasOwn(run.at(-1).values,"result"),key+" missing result");
    if(r.sql)sql++;
    if(r.sampled||run.some(s=>s.skipped))shortened++;
  }
}
assert.deepEqual([...seen].sort((a,b)=>a-b),ids);
console.log({replays:seen.size,total,sql,shortened});
const guides=read("src/lib/leetcode/examples.json");
const guided=new Set();
for (const chunk of new Set(guides.map(id=>Math.floor(id/50)))) {
  const entries=read("public/traces/examples-"+chunk+".json");
  for(const [key,cases] of Object.entries(entries)){
    const id=Number(key);
    assert.equal(Math.floor(id/50),chunk);
    assert(!seen.has(id)&&!guided.has(id),key);
    assert(cases.length>0,key);
    for (const example of cases) {
      assert(Object.keys(example.input).length>0,key);
      assert(Object.hasOwn(example,"output")&&Array.isArray(example.details),key);
    }
    guided.add(id);
  }
}
assert.deepEqual([...guided].sort((a,b)=>a-b),guides);
assert.deepEqual([...seen,...guided].sort((a,b)=>a-b),catalog.map(p=>p[0]));
console.log({guided:guided.size,catalog:catalog.length});
