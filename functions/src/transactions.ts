import { secureCall } from './guard.js';
import { getFirestore, FieldValue } from 'firebase-admin/firestore';
import { plaidClient } from './util/plaid.js';

export const transactionsSync = secureCall('transactionsSync', async ({ uid, data })=>{
  const { itemId } = data as { itemId:string };
  const db = getFirestore();
  const itemRef = db.collection('users').doc(uid).collection('plaidItems').doc(itemId);
  const item = await itemRef.get();
  if (!item.exists) throw new Error('plaid_item_not_found');
  
  const cursor = item.get('cursor') ?? null;
  // TODO: lookup access token from Secret Manager path in item doc
  const access_token = item.get('accessToken') ?? 'access-sandbox-***';
  
  const client = plaidClient();
  const resp = await client.transactionsSync({ access_token, cursor: cursor ?? undefined });
  const { added=[], modified=[], removed=[], next_cursor } = resp.data;
  
  const txCol = db.collection('spaces').doc(item.get('sid')).collection('transactions');
  const batch = db.batch();
  
  const toDoc = (t:any)=>({ 
    amountC: Math.round(Math.abs(t.amount)*100) * (t.amount<0?-1:1), 
    isoDate: t.date, 
    merchant: t.merchant_name||t.name||'Unknown', 
    pending: !!t.pending, 
    accountId: t.account_id, 
    plaidTxId: t.transaction_id, 
    fetchedAt: FieldValue.serverTimestamp(), 
    description: t.name, 
    category: (t.category||[])[0]||'Uncategorized',
    plaidItemId: itemId,
  });

  for(const t of added)   batch.set(txCol.doc(), toDoc(t), { merge: true });
  for(const t of modified) batch.set(txCol.doc(), toDoc(t), { merge: true });
  for(const r of removed) {
    const snap = await txCol.where('plaidTxId','==',r.transaction_id).limit(1).get();
    if (!snap.empty) batch.delete(snap.docs[0].ref);
  }

  batch.set(itemRef, { cursor: next_cursor, updatedAt: new Date() }, { merge: true });
  await batch.commit();

  return { added: added.length, modified: modified.length, removed: removed.length };
});
