(()=>{
 'use strict';
 const $=id=>document.getElementById(id),motion=!matchMedia('(prefers-reduced-motion:reduce)').matches;
 const log={arrive:new Date(),code:String(1000+Math.floor(Math.random()*9000)),photos:new Set(),pages:new Set(),album:null,signature:null};
 window.visitorLog={
  sign(lines,w,h){log.signature=lines.length?{w,h,lines:lines.slice(-12000)}:null},
  photo(i){log.photos.add(i)}
 };
 window.addEventListener('message',e=>{
  const frame=document.querySelector('iframe');
  if(!frame||e.source!==frame.contentWindow||!e.data)return;
  const {visit,index}=e.data;
  if(visit==='album'&&Number.isInteger(index)&&window.sleeves[index])log.album=window.sleeves[index];
  if(visit==='pages'&&Array.isArray(index))for(const n of index)if(Number.isInteger(n)&&n>=0&&n<8)log.pages.add(n);
 });
 const dialog=$('visitor'),items=['mist','ticket'];
 let helpTimer;
 function hint(t){
  clearTimeout(helpTimer);$('hint').textContent=t;$('hint').classList.add('on');helpTimer=setTimeout(()=>$('hint').classList.remove('on'),2600)
 }
 function open(id){
  if(dialog.open)return;
  $('hint').classList.remove('on');
  for(const k of items)$(k).hidden=id!==k;
  dialog.dataset.kind=id;dialog.showModal();
  dialog.scrollTop=0;
  if(id==='mist')newMist();
  if(id==='ticket'){
   printVisit($('slip'),log);
   $('slip').setAttribute('aria-label','本次来访，手账 '+log.pages.size+' 页，相片 '+log.photos.size+' 张，'+(log.album?.[0]||'一杯抹茶'));
   $('take').href=$('slip').toDataURL('image/png');
  }
 }
 dialog.addEventListener('click',e=>{
  if(e.target.closest('[data-done]')||e.target===dialog)dialog.close()
 });
 dialog.addEventListener('close',()=>{clearTimeout(fogTime);writing=null;plate=null});
 $('stub').onclick=()=>open('ticket');
 // Touch the actual airborne cord, leaving the rest of the book in place.
 const charm=document.createElement('span');charm.className='plush';$('diary').append(charm);
 $('tug').onclick=()=>{
  if(!motion){hint('小挂件晃了一下。');return}
  charm.getAnimations().forEach(a=>a.cancel());
  charm.animate([0,-26,13,-10,6,-3,1.2,0].map(r=>({transform:'rotate('+r+'deg)',easing:'ease-in-out'})),{duration:1700})
 };
 // The cup accepts either a tap or a stationary hold.
 const tea=$('tea'),fog=$('drawFog'),ink=fog.getContext('2d');
 let press,pressTime,plate,writing,lines=[],fogTime,stains=0;
 function touchTea(){
  const cup=$('matcha').querySelector('img');
  if(motion)cup.animate([{translate:'-50% -50%'},{translate:'-50% -55%'},{translate:'-50% -50%'}],450);
  const ring=document.createElement('span');
  $('stains').append(ring);const shift=[[-10,5],[-6,-6],[2,7],[-11,-2]][stains%4];
  ring.style.translate=shift[0]+'cqw '+shift[1]+'cqw';ring.style.rotate=stains*64+'deg';
  if($('stains').childElementCount>4)$('stains').firstChild.remove();
  setTimeout(()=>ring.remove(),17500);
  hint(stains++?'小票就压在杯碟下面。':'长按唤醒雾气');
 }
 tea.onpointerdown=e=>{
  if(e.button!==0||press)return;
  tea.setPointerCapture(e.pointerId);
  press={x:e.clientX,y:e.clientY,id:e.pointerId};
  pressTime=setTimeout(()=>{press=null;open('mist')},450)
 };
 function cancelPress(){clearTimeout(pressTime);press=null}
 tea.onpointermove=e=>{if(press&&Math.hypot(press.x-e.clientX,press.y-e.clientY)>18)cancelPress()};
 tea.onpointercancel=tea.onlostpointercapture=cancelPress;
 tea.onpointerup=e=>{if(press&&press.id===e.pointerId){cancelPress();touchTea()}};
 tea.oncontextmenu=e=>e.preventDefault();
 tea.onclick=e=>{if(!e.detail)open('mist')};
 function newMist(){
  plate=window.steamPlate();fog.width=plate.width;fog.height=plate.height;
  clearFog(false);
 }
 function clearFog(reset=true){
  clearTimeout(fogTime);writing=null;lines=[];
  ink.globalCompositeOperation='source-over';ink.drawImage(plate,0,0);ink.globalCompositeOperation='destination-out';
  $('mist').classList.remove('marked');
  if(reset)window.visitorLog.sign([],fog.width,fog.height)
 }
 function fade(){
  let k=0;
  function frame(){
   if(!plate||!dialog.open||writing)return;
   ink.globalCompositeOperation='source-over';ink.globalAlpha=motion?.08:1;ink.drawImage(plate,0,0);ink.globalAlpha=1;
   if(motion&&k++<50)fogTime=setTimeout(frame,45);
   else clearFog(false);
  }
  frame()
 }
 $('clearFog').onclick=()=>clearFog();
 const point=(e,el)=>{const b=el.getBoundingClientRect();return [(e.clientX-b.left)/b.width,(e.clientY-b.top)/b.height]};
 function write(e){
  if(!writing||e.pointerId!==writing.id)return;
  const a=point(e,fog),b=writing.last;
  ink.globalCompositeOperation='destination-out';
  const width=Math.max(11,Math.min(fog.width,fog.height)*.043);
  ink.shadowBlur=width*.21;ink.shadowColor='#000';ink.lineWidth=width;ink.lineCap='round';
  ink.beginPath();ink.moveTo(b[0]*fog.width,b[1]*fog.height);ink.lineTo(a[0]*fog.width+.01,a[1]*fog.height);ink.stroke();ink.shadowBlur=0;
  lines.push([...b,...a]);writing.last=a
 }
 fog.onpointerdown=e=>{
  if(writing||e.button!==0)return;
  clearTimeout(fogTime);fog.setPointerCapture(e.pointerId);$('mist').classList.add('marked');
  writing={id:e.pointerId,last:point(e,fog)};write(e)
 };
 fog.onpointermove=write;
 fog.onpointerup=fog.onpointercancel=fog.onlostpointercapture=e=>{
  if(!writing||writing.id!==e.pointerId)return;
  writing=null;window.visitorLog.sign(lines,fog.width,fog.height);fogTime=setTimeout(fade,2900)
 };
 window.addEventListener('resize',()=>{if(plate&&dialog.open)newMist()});
})();
