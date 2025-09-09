import { useEffect, useState } from 'react';
import { ref, uploadBytesResumable, getDownloadURL } from 'firebase/storage';
import { getDb, getStorage_ } from '../../lib/firebase';
import { collection, onSnapshot, orderBy, query } from 'firebase/firestore';

export default function ReceiptUpload(){
  const [sid, setSid] = useState<string>(()=>localStorage.getItem('sid')||'demo-space');
  const [rows, setRows] = useState<any[]>([]);
  const [pct, setPct] = useState<number>(0);

  useEffect(()=>{ const qref = query(collection(getDb(),'spaces',sid,'receipts'), orderBy('updatedAt','desc')); const u = onSnapshot(qref, s=> setRows(s.docs.map(d=>({ id:d.id, ...(d.data() as any) })))); return ()=>u(); },[sid]);

  async function onPick(e: React.ChangeEvent<HTMLInputElement>){
    const f = e.target.files?.[0]; if(!f) return;
    const rid = `${Date.now()}`;
    const storage = getStorage_();
    if (!storage) return;
    const r = ref(storage, `receipts/${sid}/${rid}.jpg`);
    const task = uploadBytesResumable(r, f, { contentType: f.type });
    task.on('state_changed', s=> setPct(Math.round(100*s.bytesTransferred/s.totalBytes)));
    await task;
    await getDownloadURL(r); // triggers OCR via CF
  }

  return (
    <div style={{ border:'1px solid #eee', borderRadius:8, padding:12, display:'grid', gap:12 }}>
      <div style={{ display:'flex', alignItems:'center', gap:8 }}>
        <label>Space <input value={sid} onChange={e=>{setSid(e.target.value); localStorage.setItem('sid', e.target.value);}}/></label>
        <input type="file" accept="image/*" onChange={onPick} />
        {pct>0 && pct<100 && <span>{pct}%</span>}
      </div>
      <div>
        <h4>Inbox</h4>
        <table style={{ width:'100%', borderCollapse:'collapse' }}>
          <thead><tr><th>ID</th><th>Merchant</th><th>Date</th><th>Total</th><th>Status</th></tr></thead>
          <tbody>
            {rows.map(r=> (
              <tr key={r.id} style={{ borderTop:'1px solid #eee' }}>
                <td>{r.id}</td><td>{r.merchant||'—'}</td><td>{r.dateISO||'—'}</td><td style={{ textAlign:'right' }}>{fmt(r.totalC)}</td><td>{r.status}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
function fmt(c?:number){ if(typeof c!=='number') return '—'; const s=(c/100).toFixed(2); return '$'+s; }
