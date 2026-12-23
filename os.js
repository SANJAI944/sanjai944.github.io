(()=>{
const q=s=>document.querySelector(s),all=s=>Array.from(document.querySelectorAll(s)),root=document.documentElement;
const preference=matchMedia('(prefers-reduced-motion:reduce)');
const power=document.createElement('button');power.id='power';q('.visual').append(power);
let paused=false;
function setMotion(off){
 paused=off;root.classList.toggle('paused',off);
 power.setAttribute('aria-pressed',off);
 power.textContent=off?'▶ Motion':'Ⅱ Motion';
 power.setAttribute('aria-label',off?'Resume motion':'Pause motion');
 dispatchEvent(new Event('osmotion'));
}
setMotion(preference.matches);preference.onchange=()=>setMotion(preference.matches);
power.onclick=()=>setMotion(!paused);
const observer=new IntersectionObserver(items=>items.forEach(({target,isIntersecting})=>{
 target.classList.toggle('arrive',isIntersecting&&!paused)
}),{threshold:.05});
all('#work .sectionhead,#interests .interests,#about .aboutphoto,#certificates .sectionhead,#skills .osSkills,#contact .wrap').forEach(e=>observer.observe(e));
const cards=q('#cards');
cards.addEventListener('pointermove',e=>{
 let card=e.target.closest('.card');if(!card||paused||e.pointerType!=='mouse')return;
 const b=card.getBoundingClientRect(),x=(e.clientX-b.left)/b.width,y=(e.clientY-b.top)/b.height;
 card.style.transform='perspective(950px) rotateY('+((x-.5)*14)+'deg) rotateX('+((.5-y)*12)+'deg) translateZ(10px)';
 card.style.setProperty('--lx',x*100+'%');card.style.setProperty('--ly',y*100+'%');
});
cards.addEventListener('pointerout',e=>{const card=e.target.closest('.card');if(card&&!card.contains(e.relatedTarget))card.style.transform=''});
const proof=all('.proof'),items=proof.flatMap(p=>Array.from(p.querySelectorAll('li'),li=>[p.querySelector('summary').firstChild.textContent.trim(),li.textContent]));
proof.forEach(p=>p.open=false);
proof[0].insertAdjacentHTML('beforebegin','<div id="reel" role="region" aria-label="Certificate carousel" tabindex="0"></div><div id="reelNav"><button aria-label="Previous certificate">←</button><output aria-live="polite"></output><button aria-label="Next certificate">→</button></div>');
const reel=q('#reel'),nav=q('#reelNav');
const slides=items.map(([category,title],i)=>{
 const slide=document.createElement('div');slide.className='credential';
 for(const [tag,str] of [['small',category],['b',title],['span','ST  /  '+String(i+1).padStart(2,'0')+'     +     '+(i<5?'INDUSTRY':i<19?'TRAINING':'RECOGNITION')]]){
 const node=document.createElement(tag);node.textContent=str;slide.append(node)}
 reel.append(slide);return slide
});
let pos=0;
function turn(step){
 const n=items.length;pos=(pos+step+n)%n;
 slides.forEach((slide,i)=>{
 const k=(i-pos+n+Math.floor(n/2))%n-Math.floor(n/2),dist=Math.abs(k);
 slide.style.setProperty('--offset',k);slide.style.setProperty('--dist',dist);
 slide.style.opacity=dist>1?0:dist===1?.46:1;
 slide.style.zIndex=n-dist;slide.style.pointerEvents=dist>1?'none':'auto';
 slide.setAttribute('aria-hidden',dist!==0);
 });
 nav.querySelector('output').textContent=String(pos+1).padStart(2,'0')+' / '+n;
 nav.querySelector('output').setAttribute('aria-label',items[pos][1]);
}
turn(0);
nav.firstChild.onclick=()=>turn(-1);nav.lastChild.onclick=()=>turn(1);
reel.onkeydown=e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();turn(e.key==='ArrowLeft'?-1:1)}};
let start;
reel.onpointerdown=e=>{start=e.clientX;reel.setPointerCapture(e.pointerId);e.preventDefault()};
reel.onpointerup=e=>{const delta=e.clientX-start,b=reel.getBoundingClientRect();turn(Math.abs(delta)>26?Math.sign(-delta):Math.sign(e.clientX-b.left-b.width/2))};
const list=q('.skillList'),group=document.createElement('div');group.className='osSkills';list.before(group);group.append(list);observer.observe(group);
const person=new Image();person.src='standing.webp';
function make(id,parent){
 const el=document.createElement('canvas');el.id=id;el.setAttribute('aria-hidden','true');parent.prepend(el);
 const c=el.getContext('2d'),data={el,c,w:0,h:0,visible:true};
 new ResizeObserver(()=>{const d=Math.min(devicePixelRatio,2);data.w=el.clientWidth;data.h=el.clientHeight;el.width=data.w*d;el.height=data.h*d;c.setTransform(d,0,0,d,0,0);dirty=true}).observe(el);
 new IntersectionObserver(([e])=>{data.visible=e.isIntersecting;dirty=true}).observe(el);
 return data
}
let dirty=true;
const orbit=make('orbit',group),globe=make('globe',q('#contact')),rail=make('rail',document.body);
person.onload=()=>dirty=true;
function line(c,x,y,a,b,color,width=1){c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.lineWidth=width;c.strokeStyle=color;c.stroke()}
function dot(c,x,y,r,color){c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=color;c.fill()}
function aura(c,r){const g=c.createRadialGradient(0,0,0,0,0,r);g.addColorStop(0,'#a6222599');g.addColorStop(1,'#ba000000');c.fillStyle=g;c.fillRect(-r,-r,r*2,r*2)}
function skills({c,w,h},t){
 c.save();c.clearRect(0,0,w,h);c.translate(w/2,h/2);c.scale(w/500,h/500);
 aura(c,246);
 const nodes=[];
 for(let i=0;i<3;i++){
 const a=i*1.047+.2;
 c.save();c.rotate(a);c.beginPath();c.ellipse(0,0,208,80,0,0,Math.PI*2);c.strokeStyle='#d5454388';c.lineWidth=1.2;c.stroke();c.restore();
 for(let j=0;j<2;j++){
 const u=t*.32+i*1.8+j*Math.PI,x=208*Math.cos(u),y=80*Math.sin(u);
 nodes.push([x*Math.cos(a)-y*Math.sin(a),x*Math.sin(a)+y*Math.cos(a),Math.sin(u),['C++','Py','IoT','JS','ML','Git'][i*2+j]])
 }}
 function badge([x,y,z,name]){
 const size=24+z*3;
 c.save();c.translate(x,y);
 dot(c,0,0,size+1,z>0?'#ff615b':'#9a3836');dot(c,0,0,size,'#201214');
 c.fillStyle='#fff';c.font='bold 17px monospace';c.textAlign='center';c.textBaseline='middle';c.fillText(name,0,1);c.restore()
 }
 nodes.filter(n=>n[2]<0).forEach(badge);
 if(person.naturalWidth){c.shadowColor='#e73029';c.shadowBlur=15;c.drawImage(person,-103,-155,206,309);c.shadowBlur=0}
 nodes.filter(n=>n[2]>=0).forEach(badge);c.restore()
}
function network({c,w,h},t){
 c.clearRect(0,0,w,h);c.save();c.translate(w*.52,h*.52);const r=Math.min(w,h)*.435;aura(c,r*1.4);
 const pts=[];
 for(let j=0;j<11;j++){
 const lat=(j-5)*.277;
 for(let i=0;i<19;i++){
 const a=i*2*Math.PI/19+t*.19+j*.14,x=Math.cos(a)*Math.cos(lat),z=Math.sin(a)*Math.cos(lat),y=Math.sin(lat);
 pts.push([r*(x*.93-y*.37),r*(x*.37+y*.93),z])
 }}
 pts.forEach(([x,y,z],i)=>{
 for(const k of [i%19===18?i-18:i+1,i+19,i%4?null:i+20]){
 if(!k||!pts[k])continue;
 line(c,x,y,pts[k][0],pts[k][1],'rgba(255,63,56,'+(.24+.18*z)+')')
 }
 dot(c,x,y,1.6+z,'rgba(255,102,89,'+(.54+.42*z)+')');
 if(i%17===0&&z>0)dot(c,x,y,3+Math.sin(t*3+i),'#ffb1a6')
 });c.restore()
}
function trace({c,w,h},t){
 c.clearRect(0,0,w,h);let x=w*.46,progress=scrollY/Math.max(1,root.scrollHeight-innerHeight),y=progress*h;
 line(c,x,0,x,h,'#622323');line(c,x,0,x,y,'#ff3c34',1.7);
 for(let i=0;i<7;i++){
 const a=(i+.2)*h/7;let dx=Math.min(w*.30,14);line(c,x,a,x+dx,a+dx,a<y?"#f74239":"#602223");line(c,x+dx,a+dx,x+dx,a+dx+26,a<y?"#f74239":"#602223");dot(c,x+dx,a+dx+26,1.7,a<y?"#ff6157":"#892c26");dot(c,x,a,Math.min(w*.22,4),a<y?'#ff463e':'#803430');dot(c,x,a,1.4,'#090909');
 }
 dot(c,x,y,3,'#ffb4ac');
}
let prev=-100;
function frame(ms){
 requestAnimationFrame(frame);
 if(!dirty&&(paused||ms-prev<32))return;
 prev=ms;dirty=false;let t=paused?0:ms/1000;
 if(orbit.visible)skills(orbit,t);if(globe.visible)network(globe,t);trace(rail,t)
}
window.addEventListener('scroll',()=>dirty=true,{passive:true});
window.addEventListener('osmotion',()=>dirty=true);
requestAnimationFrame(frame)
})();
