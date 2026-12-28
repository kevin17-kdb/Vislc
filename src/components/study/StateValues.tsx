import {display, same, type State} from "@/lib/leetcode/replay";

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

export function Values({name, value, previous, state, code}:{
  name:string; value:unknown; previous:unknown; state:State; code:string
}) {
  const data = value as State | null;
  if (Array.isArray(data?.TreeNode) && data.TreeNode.length) return <Tree list={data.TreeNode}/>;
  const linked = Array.isArray(data?.ListNode);
  const sequence = linked ? data?.ListNode : typeof value==="string" && name!=="query" && value.length>1 && value.length<=24 && !value.includes(" ") ? Array.from(value) : value;
  if (Array.isArray(sequence)) {
    if (!sequence.length) return <code>[]</code>;
    if(sequence.every(x=>Array.isArray(x))) return <Matrix rows={sequence as unknown[][]} previous={previous}/>;
    const prior = linked ? (previous as State)?.ListNode : typeof previous==="string"?Array.from(previous):previous;
    const indices = Object.entries(state).filter(([k,n])=>typeof n==="number" && Number.isInteger(n) &&
      (code.includes(name+"["+k+"]") || (Object.values(state).filter(Array.isArray).length<=1 && /^(i|j|l|r|lo|hi|left|right|mid|idx|start|end)$/.test(k))));
    const numeric = !linked && sequence.length > 1 && sequence.length <= 32 &&
      sequence.every(n => typeof n === "number" && n >= 0 && Number.isFinite(n));
    const peak = numeric ? Math.max(...sequence) : 0;
    return <div className="rx-cells">{sequence.map((v,i)=>
      <span key={i} data-pointer={!linked && indices.some(([,n])=>n===i)}
        data-hot={!same(v,Array.isArray(prior)?prior[i]:undefined)}>
        <small>{i}</small>
        {peak>0 && <i aria-hidden="true"><i style={{height: (v/peak)*100+"%"}}/></i>}
        <b>{display(v)}</b>
        <em>{linked?(i===sequence.length-1?"∅":"→"):indices.filter(([,n])=>n===i).map(([k])=>k).join(" ")}</em>
      </span>)}</div>;
  }
  if (value!==null && typeof value==="object") {
    const pairs = Object.entries(value);
    return pairs.length?<div className="rx-pairs">{pairs.map(([k,v])=>
      <code key={k} data-hot={!same((previous as State)?.[k],v)}>{k} → {display(v)}</code>)}</div>:<code>{"{}"}</code>;
  }
  return <code>{typeof previous === "number" && typeof value === "number" && previous !== value &&
    <span className="rx-old">{previous} → </span>}{display(value)}</code>;
}

