import { onObjectFinalized } from 'firebase-functions/v2/storage';
import { getFirestore, FieldValue } from 'firebase-admin/firestore';
export const parseSchedule = onObjectFinalized({ bucket: 'bolt-financial-hub.appspot.com' }, async (e)=>{
  if (!e.data?.name?.startsWith('schedules/')) return;
  const [_, sid, filename] = e.data.name!.split('/'); const schId = filename.replace(/\.(csv|ics|pdf)$/i,'');
  const db = getFirestore();
  await db.collection('spaces').doc(sid).collection('schedules').doc(schId)
    .set({ status:'parsed', events:[], updatedAt: FieldValue.serverTimestamp() }, { merge: true });
});
