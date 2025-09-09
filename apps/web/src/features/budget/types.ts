export type Envelope = { id:string; name:string; type:'fixed'|'percent'|'sinking'|'goal'|'buffer'; priority:number; rule:any; active?:boolean };
export type EnvelopeTx = { id:string; eid:string; kind:'fund'|'spend'|'transfer'|'adjust'; amountC:number; ts:string; txRef?:string; src?:string };
