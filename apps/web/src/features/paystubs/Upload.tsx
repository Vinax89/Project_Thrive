import { useEffect, useState } from 'react';
import { getStorage_ } from '../../lib/firebase';
import { ref, uploadBytesResumable } from 'firebase/storage';
import { getDb, getFunctions_ } from '../../lib/firebase';
import { collection, onSnapshot, orderBy, query, doc } from 'firebase/firestore';
import { httpsCallable } from 'firebase/functions';

export default function PaystubUpload(){
  const [sid, setSid] = useState<string>(()=>localStorage.getItem('sid')||'demo-space');
  const [rows, setRows] = useState<any[]>([]);
  const [pct, setPct] = useState<number>(0);

  useEffect(()=>{ const qref = query(collection(getDb(),'spaces',sid,'paystubs'), orderBy('updatedAt','desc')); const u = onSnapshot(qref, s=> setRows(s.docs.map(d=>({ id:d.id, ...(d.data() as any) })))); return ()=>u(); },[sid]);

  async function onPick(e: React.ChangeEvent<HTMLInputElement>){
    const f = e.target.files?.[0]; if(!f) return;
    const pid = `${Date.now()}`;
    const storage = getStorage_();
    if (!storage) return;
    const ext = f.type.includes('pdf')? 'pdf':'jpg';
    const r = ref(storage, `paystubs/${sid}/${pid}.${ext}`);
    const task = uploadBytesResumable(r, f, { contentType: f.type });
    task.on('state_changed', s=> setPct(Math.round(100*s.bytesTransferred/s.totalBytes)));
    await task;
  }

  async function confirm(p:any){
    const fns = getFunctions_();
    if (!fns) return;
    const fn = httpsCallable(fns,'confirmPaystub');
    await fn({ sid, pid: p.id, patch: {} });
  }

  return (
    <div style={{ border:'1px solid #eee', borderRadius:8, padding:12, display:'grid', gap:12 }}>
      <div style={{ display:'flex', alignItems:'center', gap:8 }}>
        <label>Space <input value={sid} onChange={e=>{setSid(e.target.value); localStorage.setItem('sid', e.target.value);}}/></label>
        <input type="file" accept="application/pdf,image/*" onChange={onPick} />
        {pct>0 && pct<100 && <span>{pct}%</span>}
      </div>
      <div>
        <h4>Paystubs</h4>
        <table style={{ width:'100%', borderCollapse:'collapse' }}>
          <thead><tr><th>ID</th><th>Employer</th><th>Period</th><th>Gross</th><th>Net</th><th>Status</th><th>Action</th></tr></thead>
          <tbody>
            {rows.map(p=> (
              <tr key={p.id} style={{ borderTop:'1px solid #eee' }}>
                <td>{p.id}</td>
                <td>{p.employer||'—'}</td>
                <td>{p.period? `${p.period.start} → ${p.period.end}`:'—'}</td>
                <td style={{ textAlign:'right' }}>{fmt(p.grossC)}</td>
                <td style={{ textAlign:'right' }}>{fmt(p.netC)}</td>
                <td>{p.status}</td>
                <td>{p.status!=='confirmed' && <button onClick={()=>confirm(p)}>Confirm</button>}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
function fmt(c?:number){ if(typeof c!=='number') return '—'; const s=(c/100).toFixed(2); return '$'+s; }
