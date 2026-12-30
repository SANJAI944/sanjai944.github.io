(()=>{
const cv=document.querySelector('#silicon'),c=cv.getContext('2d'),im=new Image(),person=document.createElement('canvas');
const panel=cv.parentElement,spin=document.getElementById('spin');
let target=0,rotation=0,pose=0,auto=false,last=0,drag=null;
const centers=[192,570,947,1347,192,572,961,1344];
const front=new Image();
front.onload=()=>update();
front.src='front-v6.webp';
const labels=['Front','Left three-quarter','Left side','Left rear','Back','Right rear','Right side','Right three-quarter'];
function play(on){
 auto=on;last=performance.now();spin.textContent=on?'Ⅱ Pause':'↻ 360°';
 spin.setAttribute('aria-pressed',String(on));update()
}
function step(n){play(false);target+=n;update()}
spin.onclick=()=>{if(document.documentElement.classList.contains('paused'))document.getElementById('power').click();play(!auto)};
document.getElementById('prevPose').onclick=()=>step(-1);
document.getElementById('nextPose').onclick=()=>step(1);
panel.addEventListener('keydown',e=>{
 if(e.target.type==='range')return; if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();step(e.key==='ArrowLeft'?-1:1)}
});
panel.onpointerdown=e=>{
 if(e.target.closest('button')||!e.isPrimary)return;
 play(false);drag={x:e.clientX,start:target};panel.setPointerCapture(e.pointerId);
};
panel.onpointermove=e=>{
 if(!drag||!e.isPrimary)return;
 target=drag.start+Math.round((drag.x-e.clientX)/Math.max(34,panel.clientWidth/8));update()
};
panel.onlostpointercapture=()=>drag=null;
const preference=matchMedia('(prefers-reduced-motion:reduce)');
const still={get matches(){return preference.matches||document.documentElement.classList.contains('paused')}};
window.addEventListener('osmotion',()=>{if(still.matches){play(false);tx=ty=mx=my=0}update()});

let W,H,S,tx=0,ty=0,mx=0,my=0,begin=0,active=true,frame=0;
const pi=Math.PI,clamp=x=>Math.max(0,Math.min(1,x));
function portrait(){person.width=im.naturalWidth;person.height=im.naturalHeight;person.getContext("2d").drawImage(im,0,0)}
function size(){
 const r={width:cv.clientWidth,height:cv.clientHeight},ratio=Math.min(2,devicePixelRatio);
 W=r.width;H=r.height;S=Math.min(H/720,W/650);
 cv.width=W*ratio;cv.height=H*ratio;c.setTransform(ratio,0,0,ratio,0,0);
}
function draw(time){
 c.clearRect(0,0,W,H);
 const t=still.matches?0:time/1000, reveal=still.matches?1:1-(1-clamp((time-begin)/1350))**4;
 mx+=(tx-mx)*.07;my+=(ty-my)*.07;
 if(auto&&time-last>850){target++;last=time}
 rotation=still.matches?target:rotation+(target-rotation)*.12;
 const next=(Math.round(rotation)%8+8)%8;
 if(next!==pose){
  pose=next;panel.dispatchEvent(new CustomEvent('angle',{detail:{pose,label:labels[pose]}}));cv.setAttribute('aria-label','Sanjai on a microchip · '+labels[pose]);
  if(!auto)document.getElementById('poseLabel').textContent=labels[pose];
 }
 const zoomIn=panel.closest('#viewer')?Number(document.getElementById('magnify').value):still.matches?1:1+.32*clamp(scrollY/innerHeight);
 const angle=.69+(zoomIn-1)*1.6+rotation*pi/4+.14*Math.sin(t*.42)+mx*.18+(1-reveal)*.62,co=Math.cos(angle),si=Math.sin(angle),pitch=.29+my*.035;
 c.save();c.translate(W*.5+mx*10*S,H*.5+(panel.closest('#viewer')?(zoomIn-1)*310*S:0));
 c.scale(S*zoomIn,S*zoomIn);
 const base=189+Math.sin(t*1.4)*4+my*5;
 function glow(x,y,w,h,col){
  c.save();c.translate(x,y);c.scale(w,h);let g=c.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,col);g.addColorStop(1,'rgba(255,20,10,0)');c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore()
 }
 function line(pts,color,width=1,fill){
  c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));
  if(fill){c.closePath();c.fillStyle=fill;c.fill()}
  if(color){c.lineWidth=width;c.strokeStyle=color;c.stroke()}
 }
 function dot(x,y,r,color){c.beginPath();c.arc(x,y,r,0,2*pi);c.fillStyle=color;c.fill()}
 function P(x,z,h=0){return [(x*co-z*si),base+(x*si+z*co)*pitch-h]}
 function side(k,x,z,h){return [()=>P(x,z,h),()=>P(-z,x,h),()=>P(-x,-z,h),()=>P(z,-x,h)][k]()}
 function square(r,h,cut=10){
  return [[-r+cut,-r],[r-cut,-r],[r,-r+cut],[r,r-cut],[r-cut,r],[-r+cut,r],[-r,r-cut],[-r,-r+cut]].map(([x,z])=>P(x,z,h))
 }
 function slab(r,h,bottom,top,edge,stroke){
  const a=square(r,h),b=square(r,bottom);
  for(let i=0;i<8;i++){let j=(i+1)%8;if(a[i][0]>a[j][0])line([a[i],a[j],b[j],b[i]],'#160d0e',.6,edge)}
  line(a,stroke,1.35,top)
 }
 glow(0,-35,327,340,'#d01b1c70');
 for(let i=0;i<3;i++){
  c.beginPath();c.arc(0,-58,191+i*12,-2.95+t*.04*i,2.8+t*.04*i);
  c.setLineDash(i===1?[1,10]:[]);c.strokeStyle=i===1?'#ff564c80':'#fa594426';c.lineWidth=i===1?4:1;c.stroke();c.setLineDash([])
 }
 for(let i=1;i<=66;i++){
  const x=Math.sin(i*47)*316,y=212-((i*137+t*(7+i%14))%520);
  dot(x,y,.6+i%3*.35,'rgba(255,94,74,'+(.32+.29*Math.cos(t+i))+')')
 }
 c.globalAlpha=reveal;
 glow(0,base+36,367,130,'#ff2314a6');
 for(let k=0;k<4;k++)for(let j=-8;j<=8;j++){
  const path=[[152,14*j],[194+Math.abs(j)*5,14*j],[274+Math.abs(j)*5,23*j],[390+(j*j*31)%155,23*j]].map(([x,z])=>side(k,x,z,-42));
  line(path,j%3?'#ac272873':'#f64b3b99',1.1);
  const prog=(t*.48+(j+10)*.413+k*.22)%1*3,n=Math.floor(prog),u=prog-n;
  const [x,y]=path[n].map((a,i)=>a+(path[n+1][i]-a)*u);
  glow(x,y,10,6,'#ff1609');dot(x,y,1.65,'#ffc7ab')
 }
 slab(172,-31,-46,'#321317','#240a0d','#ff3931');
 for(let k=0;k<4;k++)for(let j=-8;j<=8;j++){
  const p=(x,h)=>side(k,x,j*17,h);
  const pts=[p(147,-16),p(168,-16),p(178,-33),p(189,-33)];
  line(pts,'#310c0d',8);line(pts,'#bd6058',5);line(pts,'#ffb7a6',1.4)
 }
 slab(157,-22,-35,'#3b2022','#1d1013','#9e4540');
 slab(157,-17,-23,'#ff4e41','#ff3025','#ff9586');
 slab(157,-5,-17,'#130f12','#312225','#a76c65');
 const metal=c.createLinearGradient(-170,base-55,124,base+68);
 ['#16161c','#514448','#242128','#17151a','#3c2b30'].forEach((v,i)=>metal.addColorStop(i/4,v));
 slab(137,0,-6,metal,'#642123','#ff645a');
 line(square(120,1).concat([square(120,1)[0]]),'#ed4b4185',1);
 for(let i=0;i<4;i++)dot(...side(i,126,105,1),2,'#ff8177');
 c.save();c.translate(0,base);c.scale(1,.175);
 for(let i=0;i<3;i++){c.beginPath();c.arc(0,0,73+i*11,0,pi*2);c.lineWidth=2;c.strokeStyle='#ff493666';c.stroke()}
 c.restore();
 glow(0,base-3,92,16,'#000000ee');
 for(let x of (pose%4===2?[-9,8]:[-41,39]))glow(x,base,33,6,'#000000');
 const scale=.341+.002*Math.sin(t*1.38),height=1500*scale;
 c.save();c.translate(0,base+1);c.globalAlpha=clamp(reveal*2-.45);
 c.shadowColor='#ff392ea8';c.shadowBlur=12*S;
 const scalePose=height/492;
 const fullFront=pose===0 && front.complete && front.naturalWidth>0;
 const baseline=pose<4?502:504;
 c.imageSmoothingQuality='high';
 function paintPose(){
  if(fullFront) c.drawImage(front,-height/4,-height,height/2,height);
  else c.drawImage(person,centers[pose]-120,pose<4?0:512,240,512,-120*scalePose,-baseline*scalePose,240*scalePose,512*scalePose);
 }
 const scan=clamp((time-begin-180)/1000);
 const portion=still.matches?1:clamp(scan*1.45);
 c.save();
 c.beginPath();c.rect(-135,-height*portion-20,270,height*portion+45);c.clip();

 paintPose();
 c.restore();
 if(pose===0 && !still.matches){
  const blink=Math.max(0,1-Math.abs((t%5.3)-3.2)/.085);
  if(blink>0){
   c.save();c.shadowBlur=0;c.globalAlpha=blink;
   for(const eye of [-13,10]){
    c.fillStyle='#ab6c4e';c.beginPath();c.ellipse(eye*scalePose,-445*scalePose,5*scalePose,2.3*scalePose,0,0,2*pi);c.fill();
    line([[(eye-4)*scalePose,-445*scalePose],[eye*scalePose,-444*scalePose],[(eye+4)*scalePose,-445*scalePose]],'#3a201b',1.3)
   }c.restore()
  }
 }
 if(portion<1){const y=-height*portion;glow(0,y,122,19,'#ff4431');line([[-106,y],[106,y]],'#ffcbba',1.5)}
 c.save();c.shadowBlur=0;c.scale(1,-.24);c.globalAlpha=.15*reveal;
 c.beginPath();c.rect(-135,-132*scalePose,270,135*scalePose);c.clip();paintPose();
 c.restore();c.restore();c.restore();
}
function run(now){frame=0;if(!active)return;draw(now);if(!still.matches||auto)frame=requestAnimationFrame(run)}
function update(){if(!frame)frame=requestAnimationFrame(run)}
 panel.addEventListener('selectpose',e=>{
  play(false);target+=((e.detail-target%8+12)%8)-4;update()
 });
 panel.addEventListener('redraw',()=>{size();update()});
im.onload=()=>{
 portrait();size();begin=performance.now();update();
 addEventListener('resize',()=>{size();update()});
 addEventListener('pointermove',e=>{if(!still.matches){tx=e.clientX/innerWidth*2-1;ty=e.clientY/innerHeight*2-1}});
 new IntersectionObserver(([entry])=>{active=entry.isIntersecting;if(active)update()}).observe(cv);
 preference.addEventListener('change',update)
};
im.src='turn-v6.webp';
})();
