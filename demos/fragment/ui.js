"use strict";
const el=id=>document.getElementById(id), rates=[100,200,220,400];
const table=(head,rows)=>'<table><thead><tr>'+head.map(h=>'<th scope="col">'+h+'</th>').join('')+'</tr></thead><tbody>'+rows.map(row=>'<tr>'+row.map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('')+'</tbody></table>';
const fmt=x=>x.toFixed(2);
let csv='';
for(const r of rates){
 const button=document.createElement('button');
 button.textContent=r;
 button.onclick=()=>{el('rate').value=r;render()};
 el('presets').append(button);
}
function render(){
 const valid=el('settings').checkValidity();
 el('error').textContent=valid?'':'Check the highlighted fields. Enter a value within each allowed range.';
 el('output').hidden=!valid;
 for(const b of el('presets').children)b.setAttribute('aria-pressed',String(+b.textContent===+el('rate').value));
 if(!valid)return;
 const config={nat:el('nat').value==='on'};
 for(const key of ['rate','capacity','bytes','mtu','loss'])config[key]=el(key).valueAsNumber;
 const {rate,capacity,bytes,mtu,loss,nat}=config;
 const {parts,load,mean,phases,changed}=simulate(config);
 el('metrics').innerHTML=[['Fragments per packet',parts.length],['Offered IPv4 load',fmt(load)+' Mbps'],['Mean UDP goodput',fmt(mean)+' Mbps']].map(([label,v])=>'<article>'+label+'<b>'+v+'</b></article>').join('');
 el('phases').innerHTML=phases.map((p,i)=>{
 const bars=[1,2,3,4].map(n=>{
  const on=n!==1||i!==1, demand=on?p.perLink:0;
  return '<div class="row">WAN '+n+'<span>'+(on?fmt(demand)+' Mbps':'Offline')+'</span></div><div class="track '+(demand>capacity?'hot':'')+'"><i style="width:'+Math.min(100,100*demand/capacity)+'%"></i></div>';
 }).join('');
 return '<article><small>'+p.start+'–'+(p.start+40)+' S</small><h3>'+['All links up','WAN 1 offline','Restored'][i]+'</h3>'+bars+'UDP goodput<b>'+fmt(p.useful)+' Mbps</b>Datagram loss · '+fmt(p.drop)+'%</article>';
 }).join('');
 el('changes').textContent=changed+' of 12 source endpoints change during failover · Inspect flows';
 el('flows').innerHTML=table(['Flow','Before','During','After'],phases[0].flows.map((_,j)=>[j+1,...phases.map(p=>'WAN '+p.flows[j].wan+' · '+p.flows[j].source)]));
 el('description').textContent=(bytes-28)+' UDP payload bytes + 8 UDP header bytes. Fragmentation adds '+20*(parts.length-1)+' IPv4 header bytes. Offsets count 8-byte units.';
 el('ladder').innerHTML=table(['Fragment','IPv4 bytes','Offset','More fragments','UDP header'],parts.map((p,i)=>[i+1,p.length,p.offset,p.more,i===0?'Yes':'No']));
 const rows=[],lines=[['input_mbps','wan_mbps','ipv4_bytes','mtu','fragment_loss_pct','nat','start_s','end_s','active_links','offered_mbps','fragments','udp_goodput_mbps','datagram_loss_pct']];
 for(const r of [...new Set([...rates,rate])].sort((a,b)=>a-b)){
  const res=simulate({...config,rate:r});
  rows.push([r,fmt(res.load),fmt(res.phases[1].drop)+'%',fmt(res.mean)]);
  for(const p of res.phases)lines.push([r,capacity,bytes,mtu,loss,nat,p.start,p.start+40,p.links,fmt(res.load),parts.length,fmt(p.useful),fmt(p.drop)]);
 }
 el('matrix').innerHTML=table(['Input Mbps','Offered Mbps','Outage loss','Mean UDP Mbps'],rows);
 csv=lines.map(row=>row.join(',')).join('\r\n');
}
el('settings').oninput=render;
el('settings').onsubmit=e=>e.preventDefault();
el('download').onclick=()=>{
 const a=document.createElement('a');
 a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv'}));
 a.download='fragment-lab-simulation.csv';a.click();
 setTimeout(()=>URL.revokeObjectURL(a.href),1000);
};
render();
