(()=>{
 // Keep hit points in paper coordinates as the book turns, zooms and spins.
 const root=document.createElement('div');root.id='margins';book.append(root);
 let sound;
 function clink(n){
  try{
   sound??=new (window.AudioContext||window.webkitAudioContext)();
   if(sound.state==='suspended')sound.resume();
   const t=sound.currentTime;
   for(const [f,decay,a] of [[1691,.12,.038],[3958,.07,.018],[6525,.04,.008],[893,.038,.014]]){
    const hit=sound.createOscillator(),v=sound.createGain();
    hit.frequency.value=f*(1+n*.006);
    v.gain.setValueAtTime(.0001,t);v.gain.exponentialRampToValueAtTime(a,t+.002);v.gain.exponentialRampToValueAtTime(.0001,t+decay);
    hit.connect(v);v.connect(sound.destination);hit.start(t);hit.stop(t+decay+.01)
   }
  }catch{}
 }
 function target(name,style,x,y,w,h,angle=0){
  const b=document.createElement('button');b.className='secret '+style;b.type='button';
  b.setAttribute('aria-label',name);
  Object.assign(b.style,{left:x+'px',top:y+'px',width:w+'px',height:h+'px',rotate:angle+'deg'});
  b.onpointerdown=e=>e.stopPropagation();
  root.append(b);return b
 }
 const spot=(page,name,style,x,y,w,h,angle=0)=>target(name,style,(page%2?508.89:-64.44)+x/0.54,(y-43.8)/0.54,w/0.54,h/0.54,angle);
 function flash(node,frames,duration){
  if(!reduced.matches&&node.animate)node.animate(frames,{duration,easing:'ease-in-out'})
 }
 function tears(){
  const b=spot(1,'碰一下泪滴','tear',220,99,48,67);
  b.innerHTML='<i></i><i></i>';
  b.onclick=()=>{
   if(reduced.matches){b.classList.toggle('shine');return}
   for(const [j,d] of [...b.children].entries()){
    d.getAnimations().forEach(a=>a.cancel());
    d.animate([{opacity:0,transform:'translateY(0) scale(.6)'},{opacity:1,offset:.11},{opacity:.88,offset:.6},{opacity:0,transform:'translateY(137px) scale(.77)'}],{duration:1460,delay:j*210,easing:'cubic-bezier(.5,.06,.52,.98)'})
   }
  }
 }
 function cat(){
  const b=spot(5,'猫咪眨眼','pounce',214,82,80,46,23);
  b.innerHTML='<i></i><i></i>';
  b.onclick=()=>{
   if(reduced.matches){b.classList.toggle('shine');return}
   for(const d of b.children){
    d.getAnimations().forEach(a=>a.cancel());
    flash(d,[{opacity:0},{opacity:1,offset:.12,background:'#11121b',boxShadow:'none'},{opacity:1,offset:.24,background:'#11121b',boxShadow:'none'},{opacity:.8,offset:.4,background:'#d4fcff',boxShadow:'0 0 26px 11px #55aeff'},{opacity:0}],1300)
   }
  }
 }
 // The print is lifted from the actual texture. A little paper slip is tucked underneath.
 function instax(i,x,y,w,h,angle){
  const b=spot(i,'翻动拍立得','instant',x,y,w,h,angle);
  const front=document.createElement('canvas'),hidden=document.createElement('span');
  front.width=Math.round(w/.3);front.height=Math.round(h/.3);
  const g=front.getContext('2d');
  g.translate(front.width/2,front.height/2);g.rotate(-angle*rad);g.drawImage(imgs[i],-x/.3,-y/.3);
  hidden.setAttribute('aria-hidden','true');b.append(hidden,front);
  let drag=null,up=false;
  function lift(q){
   front.style.transform='perspective(790px) rotateY('+(-q*106)+'deg)';
   hidden.style.opacity=Math.min(q*4,1);b.style.zIndex=q>.06?3:1
  }
  function flip(next){up=next;clearTimeout(b.settle);front.style.opacity=1;
    if(!up)b.settle=setTimeout(()=>{front.style.opacity=''},reduced.matches?0:530);front.style.transition=reduced.matches?'none':'transform .52s cubic-bezier(.2,.68,.2,1)';lift(+up);b.setAttribute('aria-expanded',up)}
  b.onpointerdown=e=>{
   e.stopPropagation();if(e.button!==0||drag)return;
   b.setPointerCapture(e.pointerId);drag={id:e.pointerId,x:e.clientX,y:e.clientY,frac:+up,moved:false};front.style.transition='none'
  };
  b.onpointermove=e=>{
   if(!drag||drag.id!==e.pointerId)return;
   const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
   if(Math.hypot(dx,dy)>6)drag.moved=true;
   if(!drag.moved)return;
   const a=(turn+angle)*rad,delta=(dx*Math.cos(a)+dy*Math.sin(a))/(fit*scale*w/.54);
   drag.frac=clip(up?1-Math.abs(delta):Math.abs(delta),0,1);
   lift(drag.frac)
  };
  b.onpointerup=e=>{
   if(!drag||drag.id!==e.pointerId)return;
   flip(drag.moved?drag.frac>.38:!up);drag=null
  };
  b.onpointercancel=b.onlostpointercapture=()=>{if(drag)flip(up);drag=null};
  b.onclick=e=>{if(!e.detail)flip(!up)};
  flip(false)
 }
 function refreshSecrets(){
  root.replaceChildren();if(!illustrated||moving||!opened)return;
  const pages=single?[at()]:[2*spread,2*spread+1];
  if(parent!==window)parent.postMessage({visit:'pages',index:pages},'*');
  if(pages.includes(1))tears();
  if(pages.includes(5))cat();
  if(pages.includes(2)){
   instax(2,186,148,122,98,-.5);
   instax(2,136,296,127,104,0)
  }
  if(pages.includes(3)){
   instax(3,151,146,132,102,10);
   instax(3,106,304,124,100,-8)
  }
  for(let i=0;i<6;i++){
   const ring=target('轻敲第 '+(i+1)+' 个金属环','ding',500,79+i*100.66,108,49);
   ring.onclick=()=>{
    clink(i);flash(ring,[{background:'transparent'},{background:'#fff0a598',boxShadow:'0 0 18px #fdcc6177'},{background:'transparent'}],285)
   }
  }
 }
 window.spreadUpdate=refreshSecrets;
 window.hideSecrets=()=>root.replaceChildren();
 Promise.all(imgs.map(ready)).then(()=>{if(!root.childElementCount)refreshSecrets()})
})();
