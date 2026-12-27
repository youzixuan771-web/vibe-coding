(()=>{
 const home=document.getElementById('home'),reduce=matchMedia('(prefers-reduced-motion: reduce)');
 const ease='cubic-bezier(.25,.78,.24,1)',smooth='cubic-bezier(.4,0,.18,1)';
 let current=null;
 const animate=(node,frames,duration,easing=ease,delay=0)=>node.animate(frames,{duration,easing,delay,fill:'both'});
 function flight(item,back){
  const r=item.getBoundingClientRect(),kind=item.id;
  const copy=item.firstElementChild.cloneNode();
  const tones={music:'brightness(.9) saturate(.88)',cards:'brightness(.91) saturate(.63)',diary:'brightness(.92) saturate(.68)'};
  Object.assign(copy.style,{position:'fixed',left:r.left+'px',top:r.top+'px',width:r.width+'px',height:r.height+'px',zIndex:4,filter:tones[kind]+' drop-shadow(5px 14px 12px #08090a99)',willChange:'transform,opacity'});
  document.body.append(copy);
  item.style.visibility='hidden';
  const w=innerWidth,h=innerHeight,book=kind==='diary',pod=kind==='music';
  const portrait=w/h<=.8||w<=620;
  const card=Math.min(w/(portrait?4.9:8.9),Math.max(h,400)*.7/(portrait?7.5:4.65),205);
  const width=book?Math.min(w*.83,h*.79,800):pod?Math.min(w/h<=.53?w*.81:w*.9,h*(w/h<=.53 ? .413 : .52),550)/.343:card*2.02;
  const dx=w/2-r.left-r.width/2+(book?width*.073:pod?width*.083:0);
  const dy=h/2-r.top-r.height/2+(book?0:pod?-width*.118:h*.02);
  const angle=book?13:pod?32:-16;
  const pose=(x,y,s,a,flip=0)=>'perspective(1600px) translate3d('+x+'px,'+y+'px,0) rotate('+a+'deg) scale('+s+') rotateY('+flip+'deg)';
  const start=pose(0,0,1,0),end=pose(dx,dy,width/r.width,angle);
  const frames=[
   {transform:start,opacity:1,offset:0,easing:'cubic-bezier(.24,.68,.22,1)'},
   {transform:end,opacity:1,offset:.62,easing:smooth},
   {transform:book?pose(dx-width*.17,dy,width/r.width,angle,-57):end,opacity:book?.88:.45,offset:.81,easing:'ease-out'},
   {transform:book?pose(dx-width*.28,dy,width/r.width,angle,-89):end,opacity:0,offset:1}];
  const motion=copy.animate(frames,{duration:back?760:book?1180:970,direction:back?'reverse':'normal',fill:'both'});
  motion.onfinish=()=>copy.remove();
  return motion;
 }
 function leave(){
  const state=current;if(!state||state.leaving)return;
  state.leaving=true;
  const {frame,item}=state;
  clearTimeout(state.timer);
  frame.inert=true;
  const done=()=>{
   frame.remove();item.style.visibility='';home.inert=false;current=null;
   item.focus({preventScroll:true});
  };
  if(!state.active||reduce.matches||!state.motion||state.motion.playState==="running"){state.motion?.cancel();state.copy?.remove();done();return}
  const exit=flight(item,true);
  animate(frame,[{opacity:1},{opacity:0}],420,smooth,125);
  exit.finished.then(done);
 }
 function show(item){
  const frame=document.createElement('iframe');
  const state=current={frame,item};
  frame.title=item.getAttribute('aria-label');frame.allowFullscreen=true;
  frame.style.cssText='opacity:0;z-index:3;pointer-events:none';
  frame.src=item.getAttribute('href')+'#from-desk';
  home.inert=true;
  state.timer=setTimeout(()=>{if(current===state&&!state.active)location.href=item.href},4500);
  document.body.append(frame);
 }
 window.addEventListener('message',e=>{
  const s=current;if(!s||s.leaving||e.source!==s.frame.contentWindow)return;
  if(e.data==='desk:close'){leave();return}
  if(e.data!=='desk:ready'||s.active)return;
  clearTimeout(s.timer);s.active=true;
  const {item,frame}=s,book=item.id==='diary';
  if(reduce.matches){frame.style.opacity=1;frame.style.pointerEvents='auto';frame.focus();frame.contentWindow.postMessage('desk:enter','*');return}
  s.motion=flight(item,false);s.copy=s.motion.effect.target;
  animate(frame,[{opacity:0},{opacity:1}],book?470:365,smooth,book?365:330);
  frame.contentWindow.postMessage('desk:enter','*');
  s.motion.finished.then(()=>{
   if(s.leaving)return;
   frame.style.pointerEvents='auto';frame.focus({preventScroll:true});
  },()=>{});
 });
 for(const item of home.querySelectorAll('a.obj')){
  item.addEventListener('click',e=>{
   if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||(reduce.matches&&item.id==="cards")||!item.animate)return;
   e.preventDefault();if(!current)show(item);
  });
 }
 window.addEventListener('keydown',e=>{if(e.key==='Escape'&&current)leave()});
})();
