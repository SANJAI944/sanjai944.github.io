(()=>{
const q=s=>document.querySelector(s),hero=q('.hero'),panel=q('.visual'),home=panel.parentElement;
const expand=document.createElement('button');
expand.id='expand';expand.setAttribute('aria-label','Expand portrait viewer');expand.title='Expand portrait viewer';
expand.innerHTML='<svg width="18" height="18" viewBox="0 0 20 20" stroke="currentColor" stroke-width="1.7" fill="none"><path d="M2 7V2H7 M13 2H18V7 M18 13V18H13 M7 18H2V13"/></svg>';
q('.turner').append(expand);
const viewer=document.createElement('dialog');viewer.id='viewer';viewer.setAttribute('aria-label','Sanjai portrait studio');
viewer.innerHTML='<div class="studioBar"><strong>ST <span>/ PORTRAIT</span></strong><button id="exitView" aria-label="Close portrait viewer">×</button></div><div class="stageView"></div><div class="angles"><div class="frames"></div><div class="readout"><span id="angleName">01 / Front</span><label>Zoom <input id="magnify" type="range" min="1" max="1.85" step=".05" value="1"></label></div></div>';
hero.append(viewer);
const names=['Front','Left three-quarter','Left side','Left rear','Back','Right rear','Right side','Right three-quarter'];
const imgs=[246,603,941,1282,244,600,945,1297].map((x,i)=>{
 const b=document.createElement('button');b.setAttribute('aria-label',names[i]);b.title=names[i];
 b.style.backgroundPosition= 'calc(50% + '+(307.2-x/2.5)+'px) '+(-6-(i<4?0:512)/2.5)+'px';
 b.onclick=()=>panel.dispatchEvent(new CustomEvent('selectpose',{detail:i}));q('.frames').append(b);return b
});
function mark(i){
 imgs.forEach((b,j)=>b.setAttribute('aria-pressed',i===j));
 q('#angleName').textContent='0'+(i+1)+' / '+names[i]
}
mark(0);panel.addEventListener('angle',e=>mark(e.detail.pose));
function redraw(){panel.dispatchEvent(new Event('redraw'))}
q('#magnify').oninput=redraw;
const anchor=document.createElement('div');
expand.onclick=()=>{
 anchor.style.height=panel.getBoundingClientRect().height+'px';anchor.className='standIn';
 panel.before(anchor);q('.stageView').append(panel);
 viewer.showModal();redraw();q('#exitView').focus({preventScroll:true})
};
q('#exitView').onclick=()=>viewer.close();
viewer.onclose=()=>{anchor.replaceWith(panel);q('#magnify').value=1;redraw();expand.focus({preventScroll:true})};
viewer.onkeydown=e=>{if(e.target.type==='range'||panel.contains(e.target))return;
 if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();q(e.key==='ArrowLeft'?'#prevPose':'#nextPose').click()}};
const data=projects.filter(p=>p.demo);
const labels=['Fragment Lab','AI Calculator','Person detection','Air quality','Health classifier','Support chatbot','Smart lock'];
const text=['Simulate a WAN outage and compare UDP delivery at four traffic rates.','Speak an equation or use the keypad to calculate it.','Count people in a photo or camera feed. Detection runs in your browser.','Adjust eight inputs and see how 100 decision trees vote.','Compare fictional profiles in a classification exercise with no medical meaning.','Ask about orders, returns or warranties in a fictional shop.','Set a temporary passphrase and try locking and unlocking a simulated door.'];
const board=document.createElement('dialog');board.id='board';board.setAttribute('aria-label','Interactive project circuit');
board.innerHTML='<div class="studioBar"><strong>ST <span>/ DEMO BOARD</span></strong><button aria-label="Close demo board">×</button></div><div class="map"><svg id="wires" aria-hidden="true"></svg><div class="ports left"></div><div class="core"><div class="coreArt"></div><div class="coreInfo"><small></small><h2></h2><p></p><a class="cta" target="_blank" rel="noopener">Launch demo ↗</a></div></div><div class="ports right"></div></div>';
document.body.append(board);
const open=document.createElement('button');open.className='circuitOpen';open.innerHTML='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="5" y="5" width="14" height="14" rx="2"/><path d="M9 9H15V15H9Z M9 2V5 M15 2V5 M9 19V22 M15 19V22 M2 9H5 M2 15H5 M19 9H22 M19 15H22"/></svg>Demo board';
q('.intro').append(open);
const shortcut=open.cloneNode(true);q('.project-guide').append(shortcut);
let current=0;
function wires(){
 if(!board.open)return;
 const box=q('.map').getBoundingClientRect(),center=q('.core').getBoundingClientRect();
 q('#wires').innerHTML=ports.map((b,i)=>{
 const r=b.getBoundingClientRect(),left=i<4,x=(left?r.right:r.left)-box.left,y=r.top+r.height/2-box.top;
 const end=(left?center.left:center.right)-box.left,ey=center.top+center.height*(left?(i+1)/5:(i-3)/4)-box.top;
 const d='M'+x+' '+y+' H'+(x+(end-x)*.32)+' L'+(x+(end-x)*.72)+' '+ey+' H'+end;
 return '<path d="'+d+'"/>'+(current===i?'<path class="wireOn" d="'+d+'"/><path class="pulse" d="'+d+'"/>':'')
 }).join('')
}
function show(i){
 current=i;const p=data[i];ports.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
 q('.coreArt').innerHTML=picture(p.art);
 q('.coreInfo small').textContent='0'+(i+1)+' / '+p.group;
 q('.coreInfo h2').textContent=p.title;q('.coreInfo p').textContent=text[i];q('.coreInfo a').href=p.demo;
 if(!document.documentElement.classList.contains('paused')&&!matchMedia('(prefers-reduced-motion:reduce)').matches)q('.coreArt').animate([{opacity:.3,transform:'translateY(8px)'},{opacity:1,transform:'none'}],{duration:300});
 wires()
}
const ports=data.map((p,i)=>{
 const b=document.createElement('button');b.innerHTML='<span>0'+(i+1)+'</span>'+labels[i];b.onclick=()=>show(i);
 q(i<4?'.ports.left':'.ports.right').append(b);return b
});
open.onclick=shortcut.onclick=()=>{board.showModal();show(current);ports[current].focus({preventScroll:true})};
q('#board .studioBar button').onclick=()=>board.close();
board.onkeydown=e=>{
 if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))return;
 e.preventDefault();show((current+ports.length+(['ArrowLeft','ArrowUp'].includes(e.key)?-1:1))%ports.length);ports[current].focus()
};
new ResizeObserver(wires).observe(q('.map'));
})();
