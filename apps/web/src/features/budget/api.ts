import { db, app } from '../../lib/firebase';
import { collection, onSnapshot, orderBy, query, addDoc } from 'firebase/firestore';
import { getFunctions, httpsCallable } from 'firebase/functions';

export function watchEnvelopes(sid:string, onData:(rows:any[])=>void){
  const ref = collection(db, 'spaces', sid, 'envelopes');
  return onSnapshot(ref, snap => onData(snap.docs.map(d=>({ id:d.id, ...(d.data() as any) }))));
}
export function watchEnvelopeTx(sid:string, onData:(rows:any[])=>void){
  const ref = collection(db, 'spaces', sid, 'envelopeTx');
  const q = query(ref, orderBy('ts','desc'));
  return onSnapshot(q, snap => onData(snap.docs.map(d=>({ id:d.id, ...(d.data() as any) }))));
}

export async function allocatePaycheck(sid:string, netC:number){
  const fn = httpsCallable(getFunctions(app, 'us-central1'), 'allocatePaycheck');
  const res:any = await fn({ sid, netC });
  return res.data.allocations as Record<string,number>;
}
export async function projectCashflow(sid:string){
  const fn = httpsCallable(getFunctions(app, 'us-central1'), 'projectCashflow');
  const res:any = await fn({ sid, months:2 });
  return res.data.projections as any[];
}
export async function createEnvelope(sid:string, data:any){
  const ref = collection(db, 'spaces', sid, 'envelopes');
  await addDoc(ref, data);
}
