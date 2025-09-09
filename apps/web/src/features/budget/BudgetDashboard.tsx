import { useEffect, useMemo, useState } from 'react';
import EnvelopeForm from './EnvelopeForm';
import { watchEnvelopes, watchEnvelopeTx, createEnvelope, projectCashflow } from './api';
import type { Envelope, EnvelopeTx } from './types';

export default function BudgetDashboard(){
  const [sid,setSid] = useState<string>(()=>localStorage.getItem('sid')||'demo-space');
  const [envs,setEnvs] = useState<Envelope[]>([]);
  const [ledger,setLedger] = useState<EnvelopeTx[]>([]);
  const [projections,setProjections] = useState<any[]>([]);

  useEffect(()=>{ const u1 = watchEnvelopes(sid, setEnvs); const u2 = watchEnvelopeTx(sid, setLedger); return ()=>{u1();u2();}; },[sid]);
  useEffect(()=>{ projectCashflow(sid).then(setProjections).catch(()=>{}); },[sid]);

  const balances = useMemo(()=>{
    const m:Record<string,number> = {}; for (const e of envs) m[e.id]=0;
    for (const x of ledger) {
      if (x.kind==='fund') m[x.eid]=(m[x.eid]||0)+x.amountC;
      if (x.kind==='spend') m[x.eid]=(m[x.eid]||0)-x.amountC;
      if (x.kind==='transfer'){ if(x.eid) m[x.eid]=(m[x.eid]||0)+x.amountC; if(x.src) m[x.src]=(m[x.src]||0)-x.amountC; }
      if (x.kind==='adjust') m[x.eid]=(m[x.eid]||0)+x.amountC;
    }
    return m;
  },[envs, ledger]);

  return (
    <div style={{ padding:16, display:'grid', gap:16 }}>
      <h2>Budget</h2>
      <label>Space ID <input value={sid} onChange={e=>{setSid(e.target.value); localStorage.setItem('sid', e.target.value);}}/></label>

      <section>
        <h3>Envelopes</h3>
        <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(220px,1fr))', gap:12 }}>
          {envs.map(e=> (
            <div key={e.id} style={{ border:'1px solid #eee', borderRadius:8, padding:12 }}>
              <div style={{ fontWeight:600 }}>{e.name}</div>
              <div style={{ fontSize:12, opacity:.7 }}>{e.type} · priority {e.priority}</div>
              <div style={{ marginTop:8, fontSize:20, fontVariantNumeric:'tabular-nums' }}>{fmt(balances[e.id]||0)}</div>
            </div>
          ))}
        </div>
        <details style={{ marginTop:12 }}>
          <summary>Add envelope</summary>
          <EnvelopeForm onSubmit={(data)=>createEnvelope(sid, data)} />
        </details>
      </section>

      <section>
        <h3>Upcoming Projection</h3>
        <div style={{ overflowX:'auto' }}>
          <table style={{ width:'100%', borderCollapse:'collapse' }}>
            <thead><tr><th style={{ textAlign:'left' }}>Pay Date</th><th>Expected Net</th><th>Shortfall</th><th>Surplus</th></tr></thead>
            <tbody>
              {projections.map((p,i)=> (
                <tr key={i} style={{ borderTop:'1px solid #eee' }}>
                  <td>{p.payDate}</td>
                  <td style={{ textAlign:'right' }}>{fmt(p.expectedNetC)}</td>
                  <td style={{ textAlign:'right', color:'#b00020' }}>{fmt(p.shortfallC)}</td>
                  <td style={{ textAlign:'right', color:'#0a7' }}>{fmt(p.surplusC)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

function fmt(c:number){ const s=(c/100).toFixed(2); return (c<0?'-$':'$')+s.replace('-',''); }
