const assert=require('node:assert/strict');
const {simulate,fragments}=require('./model');
const base={rate:400,capacity:120,mtu:1500,bytes:4000,loss:0,nat:true};
const r=simulate(base);
assert.deepEqual(r.parts.map(p=>[p.length,p.offset,p.more]),[[1500,0,1],[1500,185,1],[1040,370,0]]);
assert.equal(r.load,404);
assert.equal(r.phases[0].useful,397.2);
assert.equal(r.phases[2].drop,0);
assert.equal(r.phases[1].drop.toFixed(2),'10.89');
assert.equal(simulate({...base,nat:false}).changed,0);
assert.equal(r.changed,9);
assert.equal(simulate({...base,loss:100}).mean,0);
assert.throws(()=>fragments(4000,0));
for(const mtu of [68,1499,1500,9000,65535]){
 for(const bytes of [29,1499,1500,1501,4000,65535]){
  const a=fragments(bytes,mtu);
  let sum=0;
  for(const p of a){
   assert.equal(p.offset*8,sum);
   assert(p.length<=mtu);
   if(p.more)assert.equal((p.length-20)%8,0);
   sum+=p.length-20;
  }
  assert.equal(sum,bytes-20);
  assert.equal(a.at(-1).more,0);
 }
}
let runs=0;
for(const rate of [100,200,220,400])for(const capacity of [15,120,150,250])for(const loss of [0,1,100])for(const nat of [true,false]){
 const sim=simulate({...base,rate,capacity,loss,nat});
 for(const p of sim.phases){
  assert.equal(new Set(p.flows.map(f=>f.source)).size,12);
  assert.equal(new Set(p.flows.map(f=>f.wan)).size,p.links);
  if(p.links===3)assert(p.flows.every(f=>f.wan!==1));
  const expected=Math.min(rate,capacity*p.links/1.01)*3972/4000*(1-loss/100)**3;
  assert(Math.abs(p.useful-expected)<1e-8);
 }
 runs++;
}
console.log(runs,'scenarios passed',r.mean);
