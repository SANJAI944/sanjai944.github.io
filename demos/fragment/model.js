"use strict";
// IPv4 without options. The UDP header occupies the first eight payload bytes.
function fragments(bytes, mtu) {
  if (![bytes,mtu].every(Number.isInteger) || bytes<29 || bytes>65535 || mtu<68 || mtu>65535) throw RangeError("Invalid packet or MTU");
  const parts=[], step=8*Math.floor((mtu-20)/8);
  let left=bytes-20, offset=0;
  while(left){
    const size=left+20<=mtu?left:step;
    left-=size;
    parts.push({length:size+20,offset:offset/8,more:Number(left>0)});
    offset+=size;
  }
  return parts;
}
function simulate({bytes,mtu,rate,capacity,loss,nat}){
  if (![rate,capacity,loss].every(Number.isFinite)||rate<=0||capacity<=0||loss<0||loss>100) throw RangeError("Invalid traffic settings");
  const parts=fragments(bytes,mtu);
  const load=rate*parts.reduce((s,p)=>s+p.length,0)/bytes;
  const survival=(1-loss/100)**parts.length;
  // Twelve equal, persistent flows. Redistribute evenly at each route change.
  const phases=[4,3,4].map((links,i)=>{
    const flows=Array.from({length:12},(_,j)=>{
      const wan=j%links+(links===3?2:1);
      return {wan,source:nat?'203.0.113.'+wan+':'+(50000+j):'10.0.0.'+(j+1)+':5000'};
    });
    const admitted=Math.min(1,links*capacity/load);
    const delivered=admitted*survival;
    return {start:i*40,links,flows,perLink:load/links,drop:100*(1-delivered),
      useful:rate*(bytes-28)/bytes*delivered};
  });
  const changed=phases[0].flows.filter((f,i)=>f.source!==phases[1].flows[i].source).length;
  return {parts,load,phases,changed,mean:phases.reduce((s,p)=>s+p.useful,0)/3};
}
if(typeof module!=='undefined')module.exports={fragments,simulate};
