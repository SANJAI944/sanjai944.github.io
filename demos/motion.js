(() => {
  const root = document.documentElement;
  const demo = root.dataset.demo;
  const find = s => document.querySelector(s);
  const pages = {
    fragment: 'Fragment Lab', calculator: 'AI Calculator', vision: 'AI Theft Detection',
    air: 'Air Quality Prediction', health: 'AI Health Monitoring System',
    chat: 'Customer Support Chatbot', lock: 'Smart Lock System'
  };
  const controls = document.createElement('div');
  controls.className = 'controls';
  controls.innerHTML = '<button type="button" id="motion"></button><details id="switcher"><summary>Demos <span>⌄</span></summary><div></div></details>';
  const nav = find('nav');
  nav.insertBefore(controls,nav.lastElementChild);
  const menu = find('#switcher');
  for (const [id,title] of Object.entries(pages)) {
    const link = document.createElement('a');
    link.textContent = title;
    link.href = id === 'calculator' ? 'https://sanjai944.github.io/AI-Calculator/' :
      demo === 'calculator' ? 'https://sanjai944.github.io/demos/'+id+'/' : '../'+id+'/';
    if (id === demo) link.setAttribute('aria-current','page');
    menu.querySelector('div').append(link);
  }
  document.addEventListener('click',e => { if (!menu.contains(e.target)) menu.open=false });
  menu.addEventListener('keydown',e => {
    if (e.key === 'Escape') { menu.open=false; menu.querySelector('summary').focus() }
  });
  menu.addEventListener('focusout',e => { if(!menu.contains(e.relatedTarget)) menu.open=false });
  const motion = find('#motion');
  const preference = matchMedia('(prefers-reduced-motion: reduce)');
  function setMotion(off) {
    root.classList.toggle('paused',off);
    root.classList.toggle('playing',!off);
    motion.textContent = off ? '▷ Motion' : 'Ⅱ Motion';
    motion.setAttribute('aria-label',off?'Play animations':'Pause animations');
  }
  let saved;
  try { saved = localStorage.getItem('sanjai-demos-motion') } catch {}
  setMotion(preference.matches || saved==='off');
  preference.addEventListener('change',e=>setMotion(e.matches));
  motion.onclick=()=>{
    setMotion(!root.classList.contains('paused'));
    try { localStorage.setItem('sanjai-demos-motion',root.classList.contains('paused')?'off':'on') } catch {}
  };
  const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
  const symbols = {
    lock: '<path class="shackle" d="M-20 -4V-21a20 20 0 0 1 40 0V-4"/><rect x="-32" y="-4" width="64" height="47" rx="10" fill="#26090f"/><circle cx="0" cy="15" r="4"/><path d="M0 20v8"/>',
    health: '<path d="M0 40L-35 7C-66 -26 -22 -55 0 -27C22 -55 66 -26 35 7Z"/><path class="trace" d="M-56 0h37l8 -13 13 29L13 -6 19 0h37"/>',
    vision: '<path d="M-42 -16v-20h20m44 0h20v20m0 32v20H22m-44 0h-20V16"/><circle r="11" cy="-10"/><path d="M-21 22q2 -26 21 -20q19 -6 21 20"/><path class="scan" d="M-50 0h100"/>',
    chat: '<path d="M-31 -31h62q11 0 11 12v32q0 12 -11 12H-6l-20 14V25h-5q-11 0 -11 -12v-32q0 -12 11 -12Z"/>'+repeat(3,i=>'<circle class="bounce" cx="'+(i*16-16)+'" cy="-3" r="2.7" style="animation-delay:-'+(3-i)*.19+'s"/>'),
    air: '<path class="trace" d="M-40 -13H6a11 11 0 1 0 -10 -15M-48 1H32a11 11 0 1 0 -11 -13M-33 15H8a11 11 0 1 1 -11 13"/>',
    fragment: repeat(4,i=>'<path class="route" d="M-42 0L-15 '+(i*18-27)+'h30L42 0"/><circle cx="0" cy="'+(i*18-27)+'" r="4"/>')+'<circle cx="-43" r="7"/><circle cx="43" r="7"/>',
    calculator: repeat(13,i=>'<path class="pulse" style="animation-delay:-'+(i*.27)+'s" d="M'+(i*8-48)+' 0v-'+(10+24*Math.sin(i*1.33)**2)+'M'+(i*8-48)+' 0v'+(10+24*Math.sin(i*1.33)**2)+'"/>')
  };
  const scene=document.createElement('div');
  scene.className='scene';
  scene.setAttribute('aria-hidden','true');
  scene.innerHTML='<svg viewBox="-200 -110 400 220" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">'+
    '<defs><linearGradient id="plate" x2="0" y2="1"><stop stop-color="#ff293e" stop-opacity=".6"/><stop offset="1" stop-color="#24040b"/></linearGradient></defs>'+
    repeat(19,i=>'<path opacity="'+(.12+i*.014)+'" stroke-width=".72" d="M-206 '+(22+i*3)+'Q-140 '+(-65+i*6)+' -60 22T70 15T208 '+(i*5-55)+'"/>')+
    repeat(28,i=>'<circle class="spark" cx="'+((i*97)%380-190)+'" cy="'+(70-(i*37)%144)+'" r="'+(i%3*.55+.5)+'" fill="currentColor" stroke="none" style="animation-delay:-'+(i*.73)+'s"/>')+
    '<g transform="translate(0 46)">'+repeat(3,i=>'<path transform="translate(0 '+(19-i*10)+')" d="M-96 0L0 -36 96 0 0 36Z" fill="url(#plate)"/>')+
    '<path class="orbit" stroke="#fff" stroke-width="2" d="M-96 0L0 -36 96 0 0 36Z"/></g>'+
    '<g transform="translate(0 -25)"><g class="symbol" stroke="#fff6f4" stroke-width="4">'+symbols[demo]+'</g></g></svg>';
  find('.hero').append(scene);
  const target=find('#door,#answer,#status,#count,#metrics,#log');
  function refresh(){
    if (demo==='lock') scene.classList.toggle('open',target.textContent==='Unlocked');
    if (demo==='calculator') scene.classList.toggle('listening',target.textContent.includes('Listening'));
    if (demo==='fragment') scene.style.setProperty('--speed',Math.max(.35,Math.min(3,420/Number(find('#rate').value)))+'s');
    if(root.classList.contains('paused') || !target.animate || demo==='vision' || demo==='chat')return;
    const el = demo==='calculator'?find('#display'):target;
    el.getAnimations().forEach(a=>a.cancel());
    el.animate([{opacity:.65,transform:'translateY(4px)'},{opacity:1,transform:'none'}],{duration:240,easing:'ease-out'});
  }
  if(target){
    refresh();
    new MutationObserver(refresh).observe(target,{childList:true});
  }
})();
