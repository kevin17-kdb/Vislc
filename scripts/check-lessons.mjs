import {strict as assert} from 'node:assert';
import {experiments} from '../src/lib/learn/experiments.ts';

let count = 0;
for (const lesson of experiments) {
  for(let i=lesson.min;i<=lesson.max;i++) {
    const scenes=lesson.run(i);
    assert(scenes.length);
    for(const scene of scenes){
      assert(scene.label && scene.why && scene.rows.length && scene.bars.length,lesson.topic);
      assert(scene.rows.every(r=>r.length===scene.columns.length));
      assert(scene.focus.every(j=>j>=0&&j<scene.rows.length));
      assert(scene.bars.every(([,n])=>Number.isFinite(n)&&n>=0));
      count++;
    }
    const final=scenes.at(-1);
    const values=final.bars.map(b=>b[1]);
    if(lesson.topic==="OS")assert.equal(final.rows.at(-1)[2],15);
    if(lesson.topic==="AI")assert(Math.abs(values.reduce((a,b)=>a+b)-100)<0.001);
    if(lesson.topic==="Sorting")assert.deepEqual(values,[6,2,8,4,i].sort((a,b)=>a-b));
    if(lesson.topic==="Graphs")assert.equal(values.length,5);
    if(lesson.topic==="Cloud computing") {
      for (const scene of scenes) assert.equal(scene.bars.reduce((sum,b)=>sum+b[1],0),i);
      assert.equal(scenes[1].bars[2][1],Math.max(0,i-16));
      assert.equal(values[2],0);
    }
    if(lesson.topic==="Docker")assert.deepEqual(values,[8,1,24,2].map((n,j)=>j+1<i?0:n));
    if(lesson.topic==="Kafka")assert.equal(values.reduce((a,b)=>a+b),92);
    if(lesson.topic==="Kubernetes")assert.deepEqual(values,[i,i,0]);
    if(lesson.topic==="Search")assert.equal(final.label==="No match",![1,4,6,7,10,12,14].includes(i));
    if(lesson.topic==="SQL")assert.equal(values.reduce((a,b)=>a+b),[95,80,95,65,110].filter(n=>n>=i).reduce((a,b)=>a+b));
    if(lesson.topic==="C#")assert.deepEqual(values,[i,i,0]);
    if(lesson.topic==="Windows"){
      const a=[4,2,6,1,8,3,5];
      const expected=Math.max(...a.slice(i-1).map((_,j)=>a.slice(j,j+i).reduce((a,b)=>a+b)));
      assert(final.label.endsWith("best "+expected));
    }
    if(lesson.topic==="DP"){
      let best=0;
      for(let mask=0;mask<16;mask++){
        let weight=0,score=0;
        [[2,3],[3,4],[4,7],[1,2]].forEach(([w,v],k)=>{if(mask&(1<<k)){weight+=w;score+=v}});
        if(weight<=i)best=Math.max(best,score);
      }
      assert.equal(values.at(-1),best);
    }
  }
}
console.log(experiments.length,"lessons and",count,"scenes passed");
