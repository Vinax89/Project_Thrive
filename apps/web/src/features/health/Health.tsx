
import { firebaseReady, getFunctions_ } from '../../lib/firebase';
import { httpsCallable } from 'firebase/functions';
import { useState } from 'react';

export default function Health() {
  const [resp, setResp] = useState<any>(null);
  const [err, setErr] = useState<any>(null);

  const ping = async () => {
    try {
      const fns = getFunctions_(); if (!fns) throw new Error('Firebase not configured');
      const r: any = await httpsCallable(fns, 'ping')({});
      setResp(r.data); setErr(null);
    } catch (e:any) { setErr(e?.message || String(e)); }
  };

  return (
    <div style={{ padding: 12, border: '1px solid #eee', borderRadius: 8 }}>
      <h3>Health</h3>
      <ul style={{ margin: 0 }}>
        <li>firebaseReady: <b>{String(firebaseReady())}</b></li>
        <li>location: <code>{location.href}</code></li>
      </ul>
      <button onClick={ping} style={{ marginTop: 8 }}>Ping Functions</button>
      {resp && <pre>{JSON.stringify(resp, null, 2)}</pre>}
      {err && <pre style={{ color: '#b00020' }}>{String(err)}</pre>}
    </div>
  );
}
