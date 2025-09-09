import { useState } from 'react';
export default function EnvelopeForm({ onSubmit }:{ onSubmit:(data:any)=>void }){
  const [name,setName] = useState('');
  const [type,setType] = useState<'fixed'|'percent'|'sinking'|'goal'|'buffer'>('fixed');
  const [priority,setPriority] = useState(1);
  const [amount,setAmount] = useState(0);
  const [percent,setPercent] = useState(0);
  const [target,setTarget] = useState(0);
  return (
    <form onSubmit={e=>{ e.preventDefault(); onSubmit({ name, type, priority, rule: { amountC: Math.round(amount*100), percent: percent/100, targetC: Math.round(target*100) }, active:true }); }} style={{ display:'grid', gap:8 }}>
      <input placeholder="Name" value={name} onChange={e=>setName(e.target.value)} />
      <select value={type} onChange={e=>setType(e.target.value as any)}>
        <option value="fixed">Fixed</option>
        <option value="percent">Percent</option>
        <option value="sinking">Sinking</option>
        <option value="goal">Goal</option>
        <option value="buffer">Buffer</option>
      </select>
      <input type="number" placeholder="Priority" value={priority} onChange={e=>setPriority(Number(e.target.value))} />
      {type==='fixed' && <input type="number" placeholder="Amount ($)" value={amount} onChange={e=>setAmount(Number(e.target.value))} />}
      {type==='percent' && <input type="number" placeholder="Percent (%)" value={percent} onChange={e=>setPercent(Number(e.target.value))} />}
      {(type==='sinking'||type==='goal') && <input type="number" placeholder="Target ($)" value={target} onChange={e=>setTarget(Number(e.target.value))} />}
      <button type="submit">Add Envelope</button>
    </form>
  );
}
