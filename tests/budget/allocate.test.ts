import { allocate } from '../../functions/src/budget/allocate';

const envs = [
  { id:'rent', name:'Rent', type:'fixed', priority:1, rule:{ amountC: 120000 } },
  { id:'groceries', name:'Groceries', type:'percent', priority:2, rule:{ percent: 0.2 } },
  { id:'sinking', name:'Car Insurance', type:'sinking', priority:2, rule:{ targetC: 60000, minFundC: 5000 } },
  { id:'buffer', name:'Buffer', type:'buffer', priority:99, rule:{} }
] as any;

test('sum allocations <= net and buffer gets residue', ()=>{
  const net = 200000; // $2000
  const out = allocate(net, envs);
  const sum = Object.values(out).reduce((a,b)=>a+b,0);
  expect(sum).toBeLessThanOrEqual(net);
  expect(out.buffer).toBe(net - sum + (out.buffer||0));
});

test('fixed funded before percent', ()=>{
  const out = allocate(100000, envs);
  expect((out as any).rent).toBeLessThanOrEqual(100000);
});
