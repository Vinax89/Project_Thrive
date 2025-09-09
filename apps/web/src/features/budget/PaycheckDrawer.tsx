import { useEffect, useState } from 'react';
import { watchEnvelopes, allocatePaycheck } from './api';
import type { Envelope } from './types';

export default function PaycheckDrawer(){
  const [sid,setSid] = useState<string>(()=>localStorage.getItem('sid')||'demo-space');
  const [envs,setEnvs] = useState<Envelope[]>([]);
  const [net,setNet] = useState<number>(0);
  const [alloc,setAlloc] = useState<Record<string,number>>({});
  useEffect(()=>{ const u = watchEnvelopes(sid, setEnvs); return ()=>u(); },[sid]);
  const simulate = async ()=>{ const res = await allocatePaycheck(sid, Math.round(net*100)); setAlloc(res); };
  return (
    <div style={{ padding:16, border:'1px solid #eee', borderRadius:8 }}>
      <h3>Paycheck Allocation</h3>
      <label>Space ID <input value={sid} onChange={e=>{setSid(e.target.value); localStorage.setItem('sid', e.target.value);}}/></label>
      <div style={{ display:'flex', gap:12, alignItems:'center', marginTop:8 }}>
        <input type="number" step="0.01" placeholder="Net paycheck ($)" value={net} onChange={e=>setNet(Number(e.target.value))} />
        <button onClick={simulate}>Allocate & Commit</button>
      </div>
      {Object.keys(alloc).length>0 && (
        <div style={{ marginTop:12 }}>
          <h4>Committed</h4>
          <ul>
            {Object.entries(alloc).map(([eid,c])=> (
              <li key={eid}><b>{envs.find(e=>e.id===eid)?.name||eid}:</b> {fmt(c)}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
function fmt(c:number){ const s=(c/100).toFixed(2); return '$'+s; }
