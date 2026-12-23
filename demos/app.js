function predict(model,values){
 const votes=model.labels.map(()=>0);
 for(let branch of model.trees){
   while(branch.length===4)branch=branch[Math.fround(values[branch[0]])<=branch[1]?2:3];
   branch.forEach((v,i)=>votes[i]+=v);
 }
 const best=Math.max(...votes);
 return {votes, winners:model.labels.filter((_,i)=>votes[i]===best)};
}
function reply(data,text){
 const msg=' '+(text.toLowerCase().match(/[\p{L}\p{N}_]+/gu)||[]).join(' ')+' ';
 for(const [keys,answer] of Object.values(data[0])){
   if(keys.some(k=>msg.includes(' '+k+' ')))return answer;
 }
 return data[1];
}
const $=id=>document.getElementById(id),panel=$('panel');
function button(title,parent,fn){
 const el=document.createElement('button');el.type='button';el.textContent=title;el.onclick=fn;$(parent).append(el);return el;
}
function classifier(){
 const air=kind==='air';
 const names=air?['PM2.5','PM10','NO₂','CO','O₃','SO₂','Temperature','Humidity']:['Age','Blood pressure','Glucose level','Cholesterol','BMI','Smoking (0 or 1)','Exercise (0 or 1)','Family history (0 or 1)'];
 panel.innerHTML='<div class="result" role="status"><small>Model output</small><strong id="answer"></strong><p id="votes"></p><div id="distribution"></div></div><div class="row" id="samples"></div><form id="classify"><div class="grid" id="features"></div><button class="primary">Run prediction</button></form>';
 const fields=names.map((name,i)=>{
  const label=document.createElement('label'),input=document.createElement('input');
  label.textContent=name;input.type='number';input.required=true;input.step='any';
  if(!air&&i>=5){input.min=0;input.max=1;input.step=1;}
  else if(!(air&&i===6))input.min=0;
  if(air&&i===7)input.max=100;
  input.oninput=()=>{$('answer').textContent='Ready to predict';$('votes').textContent='Run the model to update the result.';$('distribution').replaceChildren();choose(-1)};
  label.append(input);$('features').append(label);return input;
 });
 const choose=i=>Array.from($('samples').children).forEach((b,j)=>b.setAttribute('aria-pressed',String(j===i)));
 function run(){
  const {votes,winners}=predict(data,fields.map(f=>f.valueAsNumber));
  const total=data.trees.length;
  $('answer').textContent=winners.length>1?'Tie · '+winners.join(' / '):
    air?winners[0]:'Fictional group '+winners[0];
  $('votes').textContent='Votes across '+total+' trees';
  $('distribution').replaceChildren(...data.labels.map((label,i)=>{
   const row=document.createElement('div'),bar=document.createElement('progress');
   bar.max=total;bar.value=votes[i];bar.setAttribute('aria-label',label+' votes');
   row.append(label,bar,String(votes[i]));
   return row;
  }));
 }
 $('classify').onsubmit=e=>{e.preventDefault();run()};
 data.rows.forEach((row,i)=>button((air?'Sample ':'Profile ')+(i+1),'samples',()=>{row.forEach((v,j)=>fields[j].value=v);choose(i);run()}));
 $('samples').firstChild.click();
}
function chat(){
 panel.innerHTML='<div id="log" role="log" aria-label="Conversation"></div><div class="row" id="samples"></div><form class="row" id="chatForm"><input id="question" placeholder="Ask about an order…" aria-label="Your question" required maxlength="350" autocomplete="off"><button class="primary">Send</button><button type="button" id="clear">Clear</button></form>';
 function line(text,me=false){
  const p=document.createElement('p');p.textContent=text;if(me)p.className='me';$('log').append(p);$('log').scrollTop=$('log').scrollHeight;
 }
 function send(text){
  if(!text.trim())return;line(text,true);line(reply(data,text));$('question').value='';
 }
 $('clear').onclick=()=>{$('question').value='';$('log').replaceChildren();line('Welcome! How can I help with your order?')};
 $('clear').click();
 ['Where is my order?','How do I return an item?','Do you offer a warranty?'].forEach(q=>button(q,'samples',()=>send(q)));
 $('chatForm').onsubmit=e=>{e.preventDefault();send($('question').value)};
}
function lock(){
 panel.innerHTML='<div class="result" role="status"><small>Door status</small><strong id="door"></strong><p id="note"></p></div><form id="lockForm" autocomplete="off"><label><span id="prompt"></span><input id="pass" type="password" autocomplete="new-password" required maxlength="120"></label><div class="row"><button class="primary" id="submit"></button><button type="button" id="reset">Reset session</button></div></form>';
 let key='',locked=true;
 function update(note){
  $('pass').value='';$('door').textContent=locked?'Locked':'Unlocked';$('note').textContent=note;
  $('prompt').textContent=key?'Session passphrase':'Choose a demo passphrase';
  $('pass').disabled=!locked;$('pass').parentElement.hidden=!locked;
  $('submit').textContent=!key?'Set passphrase':locked?'Unlock door':'Lock door';
 }
 $('reset').onclick=()=>{locked=true;key='';update('Set a temporary passphrase to start.')};
 $('reset').click();
 $('lockForm').onsubmit=e=>{
  e.preventDefault();const value=$('pass').value;
  if(!locked){locked=true;return update('Door locked again.')}
  if(!value.trim())return update('Enter a nonempty passphrase.');
  if(!key){key=value;return update('Passphrase set. Enter it again to unlock.')}
  if(value!==key)return update('Incorrect passphrase. The door stays locked.');
  locked=false;update('Passphrase accepted.');
 };
}
if(kind==='lock')lock();else if(kind==='chat')chat();else if(kind!=='vision')classifier();

if(kind==='vision'){
 panel.innerHTML='<div class="result" role="status"><small>Local person detection</small><strong id="count">Ready</strong><p id="notice">Select a photo or start the camera. The first run downloads the model.</p></div><canvas hidden id="frame"></canvas><div class="row"><label class="file">Choose photo<input type="file" id="photo" accept="image/jpeg,image/png,image/webp"></label><button id="camera" class="primary">Start camera</button><button id="stop" disabled>Stop & clear</button></div><p class="minor">Camera access is optional. This page does not send photos, video or alerts to a server.</p>';
 const video=document.createElement('video'),canvas=$('frame'),ctx=canvas.getContext('2d');
 video.playsInline=true;video.muted=true;
 let model,session=0;
 function status(n,msg){$('count').textContent=n;$('notice').textContent=msg}
 function stop(){
  session++;if(video.srcObject)video.srcObject.getTracks().forEach(t=>t.stop());video.srcObject=null;
  canvas.hidden=true;canvas.width=1;$('photo').value='';$('camera').disabled=false;$('stop').disabled=true;status('Ready','Select a photo or start the camera.');
 }
 $('stop').onclick=stop;window.addEventListener('pagehide',stop);
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&video.srcObject)stop()});
 function script(src){return new Promise((resolve,reject)=>{const s=document.createElement('script');s.src=src;s.onload=resolve;s.onerror=reject;document.head.append(s)})}
 async function loadModel(){
  if(!window.tf)await script('https://cdn.jsdelivr.net/npm/@tensorflow/tfjs@4.22.0/dist/tf.min.js');
  if(!window.cocoSsd)await script('https://cdn.jsdelivr.net/npm/@tensorflow-models/coco-ssd@2.2.3/dist/coco-ssd.min.js');
  await tf.ready();return cocoSsd.load({base:'lite_mobilenet_v2'});
 }
 async function start(file){
  stop();const id=session;$('stop').disabled=false;$('camera').disabled=true;
  let stage=file?'photo':'camera',image;
  try{
   if(file){image=await createImageBitmap(file)}
   else{
    status('Camera request','Allow camera access to start a local preview.');
    const stream=await navigator.mediaDevices.getUserMedia({video:true,audio:false});
    if(id!==session||document.hidden){stream.getTracks().forEach(t=>t.stop());if(id===session)stop();return}
    video.srcObject=stream;await video.play();image=video;
   }
   if(id!==session)return;
   stage='model';status('Loading model…','Keep this tab open while the detector starts.');
   const w=file?image.width:video.videoWidth,h=file?image.height:video.videoHeight;
   const scale=Math.min(1,900/Math.max(w,h));canvas.width=Math.round(w*scale);canvas.height=Math.round(h*scale);
   canvas.hidden=false;ctx.drawImage(image,0,0,canvas.width,canvas.height);
   if(!model)model=loadModel().catch(err=>{model=null;throw err});
   const net=await model;
   while(session===id){
    ctx.drawImage(image,0,0,canvas.width,canvas.height);
    const people=(await net.detect(canvas,20,0.6)).filter(box=>box.class==='person');
    if(session!==id)break;
    ctx.strokeStyle='#62ffbb';ctx.lineWidth=3;people.forEach(person=>ctx.strokeRect(...person.bbox));
    status(people.length===1?'1 person detected':people.length+' people detected','60% detection threshold. Detections can be missed or incorrect.');
    if(file)break;await new Promise(r=>setTimeout(r,180));
   }
  }catch(err){
   if(session!==id)return;stop();status('Could not start',stage==='camera'?'Check camera permissions or choose a photo.':stage==='photo'?'Try a smaller JPEG or PNG.':'Check your connection and browser support, then retry.');
  }finally{if(file&&image)image.close()}
 }
 $('photo').onchange=e=>{if(e.target.files[0])start(e.target.files[0])};$('camera').onclick=()=>start(null);
}