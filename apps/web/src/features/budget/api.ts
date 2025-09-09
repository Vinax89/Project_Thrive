
import { getDb, getFunctions_ } from '../../lib/firebase';
import { collection, onSnapshot, orderBy, query, addDoc } from 'firebase/firestore';
import { httpsCallable } from 'firebase/functions';

export function watchEnvelopes(sid:string, onData:(rows:any[])=>void){
  const db = getDb(); if (!db) return () => {};
  const ref = collection(db, 'spaces', sid, 'envelopes');
  return onSnapshot(ref, snap => onData(snap.docs.map(d=>({ id:d.id, ...(d.data() as any) }))));
}
export function watchEnvelopeTx(sid:string, onData:(rows:any[])=>void){
  const db = getDb(); if (!db) return () => {};
  const ref = collection(db, 'spaces', sid, 'envelopeTx');
  const q = query(ref, orderBy('ts','desc'));
  return onSnapshot(q, snap => onData(snap.docs.map(d=>({ id:d.id, ...(d.data() as any) }))));
}
export async function allocatePaycheck(sid:string, netC:number){
  const fns = getFunctions_(); if (!fns) throw new Error('Firebase not configured');
  const fn = httpsCallable(fns, 'allocatePaycheck');
  const res:any = await fn({ sid, netC });
  return res.data.allocations as Record<string,number>;
}
export async function projectCashflow(sid:string){
  const fns = getFunctions_(); if (!fns) return [];
  const fn = httpsCallable(fns, 'projectCashflow');
  const res:any = await fn({ sid, months:2 });
  return res.data.projections as any[];
}
export async function createEnvelope(sid:string, data:any){
  const db = getDb(); if (!db) throw new Error('Firebase not configured');
  const ref = collection(db, 'spaces', sid, 'envelopes');
  await addDoc(ref, data);
}
