/* Warm ceramic, cool glass. The desk underneath remains live. */
(()=>{
  'use strict';
  const byId=id=>document.getElementById(id);
  const home=byId('home'), cup=byId('matcha').querySelector('img'), steam=byId('warmth');
  const pane=byId('condensation'), glass=byId('paneMist'), key=byId('wipeKeys');
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const clamp=x=>Math.max(0,Math.min(x,1)), mix=(a,b,t)=>a+(b-a)*t;
  const smooth=x=>{x=clamp(x);return x*x*(3-2*x)};
  const surface=(width,height)=>{
    const c=document.createElement('canvas');
    c.width=Math.max(1,Math.round(width));c.height=Math.max(1,Math.round(height));
    return c.getContext('2d');
  };
  let seed=2341;
  const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
  const grid=Float32Array.from({length:65536},()=>rand()*2-1);
  function noise(x,y){
    const i=Math.floor(x),j=Math.floor(y),x0=i&255,x1=(i+1)&255,a=(j&255)*256,b=((j+1)&255)*256;
    let u=x-i,v=y-j;
    u*=u*(3-2*u);v*=v*(3-2*v);
    return mix(mix(grid[a+x0],grid[a+x1],u),mix(grid[b+x0],grid[b+x1],u),v);
  }
  let pending=location.hash!=='#back', ambient=0,lastPuff=-1;
  if(!pending){
    try{history.replaceState(null,'',location.pathname+location.search)}catch(_){}
  }
  // The plume is confined to a transparent, cup-sized bitmap. Its upper
  // edge fades to zero before reaching the laptop, even on short screens.
  steam.width=112;steam.height=126;
  const air=steam.getContext('2d'), vapor=air&&air.createImageData(112,126);
  function place(){
    const r=cup.getBoundingClientRect(), box=cup.parentElement.getBoundingClientRect();
    const size=r.width;
    Object.assign(steam.style,{width:(size*.66)+'px',height:(size*(matchMedia('(max-aspect-ratio:11/10)').matches ? .99 : .815))+'px',
      left:(r.left-box.left+size*.49)+'px',top:(r.top-box.top+r.height*.44)+'px'});
  }
  function puff(t,boost){
    const px=vapor.data;
    for(let j=0,k=0;j<126;j++){
      const h=1-j/125;
      const v=h*4.5-t*.95;
      const strength=smooth(h*6)*smooth((1-h)*2.6)*(.9+.1*Math.sin(t*1.56-h*7));
      const drift=h*(.147*Math.sin(4*h-t*.73)+.22*noise(17+v*.8,t*.17)-.055);
      const centers=[];
      for(let q=-1;q<=1;q++)centers.push(q*.148*(1-h*.62)+(.035+.035*h)*Math.sin(h*(11+q*2)-t*(1.46+q*.18)+2.3*q));
      for(let i=0;i<112;i++,k+=4){
        const u=i/111-.5;
        const n=noise(5*u+10,v), b=noise(6*u+4+n*.6,v*1.65+10);
        const x=u-drift-(.014+.073*h)*n-.032*b;
        const w=.021+.047*h;
        let d=0;
        for(let q=-1;q<=1;q++){
          const mid=centers[q+1];
          const z=(x-mid)/w;
          d+=1/(1+z*z*1.5)*(q===0?1:.62);
        }
        const density=d*strength*(.9+.32*n+.28*b)*smooth((.5-Math.abs(u))*8);
        px[k]=255;px[k+1]=250;px[k+2]=240;px[k+3]=density*boost;
      }
    }
    air.putImageData(vapor,0,0);
  }
  let began=performance.now();
  function breathe(now){
    ambient=0;
    if(!air||document.hidden||(!pending&&home.inert))return;
    const t=(now-began)/1000;
    if(lastPuff<0||now-lastPuff>=48||reduce.matches){
      puff(reduce.matches?2:t,84+(pending&&!reduce.matches?86*Math.exp(-Math.pow((t-.58)*1.95,2)):0));
      lastPuff=now;
    }
    if(!reduce.matches)ambient=requestAnimationFrame(breathe);
  }
  function restart(){
    if(ambient)cancelAnimationFrame(ambient);
    breathe(performance.now());
  }
  const ctx=glass.getContext('2d');
  if(!ctx||!air)return;
  place();
  window.addEventListener('resize',place);
  cup.addEventListener('load',place);
  if(window.ResizeObserver)new ResizeObserver(place).observe(cup);
  if(window.MutationObserver)new MutationObserver(restart).observe(home,{attributes:true,attributeFilter:['inert','class']});
  document.addEventListener('visibilitychange',restart);
  if(reduce.addEventListener)reduce.addEventListener('change',restart);
  
  let released=false,drag=null,wasKeyboard=false,virtual=null,job=0,tease=0;
  let W,H,sx,sy,grain,field,mask,backing,level,erased,reach,edge,feather;
  let fogAge=0,clearAt=0,previous=0,first=-1,opened=0,ready=false,dirty=true;
  let lastX,lastY,dist=0,gestureStarted=false,advanced=0,clearing=false;
  const trails=[],all=[];
  // Repaint a desk-sized thumbnail using actual element coordinates. No
  // readback from photos, so local previews and Safari do not need CORS permission.
  function image(src){
    const img=new Image();img.onload=()=>{if(ready&&pending){plate();dirty=true}};
    img.src='assets/'+src+'.webp';return img;
  }
  const wide=image('desk-wide'),tall=image('desk-tall'),wood=image('1');
  function dew(g,w,h){
    const scale=Math.min(w,h)/720;
    const film=g.createImageData(w,h),p=film.data;
    for(let i=0;i<p.length;i+=4){
      const grey=rand()<.5?255:0;
      p[i]=p[i+1]=p[i+2]=grey;p[i+3]=rand()*15;
    }
    g.putImageData(film,0,0);
    // Beads of condensation range from pinpricks to a few pooled drops.
    for(let j=0;j<1850;j++){
      const x=rand()*w,y=rand()*h;
      const r=(.35+3.65*Math.pow(rand(),9))*scale;
      if(noise(x/w*9,y/h*7)>.23||Math.hypot(x-w/2,y-h/2)<.105*Math.min(w,h))continue;
      g.save();g.translate(x,y);g.scale(r,r*(1+rand()*.18));
      const bead=g.createLinearGradient(-.25,-1,.3,1);
      bead.addColorStop(0,'rgba(25,26,20,.38)');bead.addColorStop(.47,'rgba(45,41,27,.12)');
      bead.addColorStop(.73,'rgba(248,246,233,.12)');bead.addColorStop(1,'rgba(255,255,252,.58)');
      g.fillStyle=bead;g.beginPath();g.arc(0,0,1,0,Math.PI*2);g.fill();
      g.fillStyle='#fffffff0';g.beginPath();g.arc(-.33,-.54,.21,0,Math.PI*2);g.fill();
      g.restore();
    }
  }
  function plate(){
    const w=glass.width,h=glass.height;
    const blur=Math.max(8,Math.min(W,H)*.024);
    const miniature=surface(W/blur*3,H/blur*3);
    miniature.scale(miniature.canvas.width/W,miniature.canvas.height/H);
    miniature.imageSmoothingQuality='high';
    const photo=(img,x,y,w,h)=>{if(img.naturalWidth)miniature.drawImage(img,x,y,w,h)};
    miniature.fillStyle='#393737';miniature.fillRect(0,0,W,H);photo(wood,0,0,W,H);
    const box=byId('desk').getBoundingClientRect(),m=cup.getBoundingClientRect();
    const {left:x,top:y,width:a,height:b}=box;
    if(matchMedia('(max-aspect-ratio:694/1000)').matches){
      const l=a*4/3;
      miniature.save();miniature.beginPath();miniature.rect(x,y,a,b/2);miniature.clip();
      photo(tall,x,y,a,l);miniature.restore();
      miniature.save();miniature.beginPath();miniature.rect(x,y+b/2,a,b/2);miniature.clip();
      photo(tall,x,y+b-l,a,l);miniature.restore();
    }else photo(matchMedia('(max-aspect-ratio:11/10)').matches?tall:wide,x,y,a,b);
    photo(cup,m.left,m.top,m.width,m.height);
    for(const item of home.querySelectorAll('.obj')){
      const r=item.getBoundingClientRect();
      miniature.save();miniature.translate(r.left+r.width*.5,r.top+r.height*.5);
      if(item.id==='mac')miniature.rotate(-24*Math.PI/180);
      photo(item.querySelector('img'),-r.width/2,-r.height/2,r.width,r.height);
      miniature.restore();
    }
    // Separable soft focus, with smoothed resampling even without ctx.filter.
    const mini=miniature.canvas,soft=surface(mini.width,mini.height);
    for(let axis=0;axis<2;axis++){
      const dest=axis?miniature:soft;
      dest.setTransform(1,0,0,1,0,0);
      const source=axis?soft.canvas:mini;
      let weight=0;
      for(let j=-7;j<=7;j++){
        const v=Math.exp(-j*j/18);weight+=v;
        dest.globalAlpha=v/weight;
        dest.drawImage(source,axis?0:j,axis?j:0);
      }
    }
    backing=surface(w,h);
    backing.fillStyle='#47463f';backing.fillRect(0,0,w,h);
    backing.drawImage(mini,0,0,w,h);
    backing.fillStyle='rgba(225,225,212,.275)';backing.fillRect(0,0,w,h);
    let shade=backing.createRadialGradient(w*.5,h*.5,0,w*.5,h*.5,Math.hypot(w,h)*.51);
    shade.addColorStop(0,'rgba(31,35,30,.34)');shade.addColorStop(.52,'rgba(42,41,33,.09)');shade.addColorStop(1,'rgba(33,36,28,.23)');
    backing.fillStyle=shade;backing.fillRect(0,0,w,h);
    backing.drawImage(grain.canvas,0,0);
  }
  // Use the very same glass and lighting for a second pass over the cup.
  window.steamPlate=()=>{
    W=innerWidth;H=innerHeight;
    const k=Math.min(devicePixelRatio||1,1600/Math.max(W,H));
    glass.width=Math.round(W*k);glass.height=Math.round(H*k);
    grain=surface(glass.width,glass.height);dew(grain,glass.width,glass.height);plate();
    const bitmap=backing.canvas;backing=grain=null;
    return bitmap;
  };
  if(!pending){restart();pane.remove();return}
  function layout(){
    const r=pane.getBoundingClientRect();
    W=Math.max(1,r.width);H=Math.max(1,r.height);
    const k=Math.min(1.6,window.devicePixelRatio||1.2,1500/Math.max(W,H));
    glass.width=Math.max(1,Math.round(W*k));glass.height=Math.max(1,Math.round(H*k));
    grain=surface(glass.width,glass.height);dew(grain,glass.width,glass.height);
    plate();
    const ratio=Math.min(385/Math.max(W,H),226/Math.min(W,H));
    sx=Math.max(2,Math.round(W*ratio));sy=Math.max(2,Math.round(H*ratio));
    mask=surface(sx,sy);field=surface(sx,sy);
    level=field.createImageData(sx,sy);erased=mask.createImageData(sx,sy);
    const n=sx*sy;
    reach=new Float32Array(n);edge=new Float32Array(n);feather=new Float32Array(n);
    const c=cup.getBoundingClientRect();
    const cx=(c.left+.49*c.width)/W*sx,cy=(c.top+.44*c.height)/H*sy;
    const unit=Math.min(sx,sy);
    const far=Math.hypot(Math.max(cx,sx-cx),Math.max(cy,sy-cy)*.81);
    for(let j=0,i=0;j<sy;j++)for(let l=0;l<sx;l++,i++){
      const x=l/unit,y=j/unit,u=(l-cx)/unit,v=(j-cy)/unit;
      const curve=noise(x*4,y*4)*.12;
      const rough=noise(x*13+curve,y*13+.67);
      const r=Math.hypot(u+.062*Math.sin(v*7),v*(v>0?1.9:.81))*unit/far;
      reach[i]=Math.max(0,r+(curve+.043*rough)*Math.min(r*3,1));
      edge[i]=.28*noise(x*41,y*41)+.45*rough+.27*grid[i&65535];
      const p=i*4;
      level.data[p]=246;level.data[p+1]=245;level.data[p+2]=231;
    }
    opened=0;
    for(const seg of trails)rub(...seg);
    if(clearAt)spread();
    dirty=true;
  }
  // Keep the union of the strokes. Returning to an already clear spot never
  // increases the area, and a tap or a sequence of taps never unlocks it.
  function rub(x0,y0,x1,y1){
    x0*=sx;y0*=sy;x1*=sx;y1*=sy;
    const dx=x1-x0,dy=y1-y0,dd=dx*dx+dy*dy||1;
    const R=Math.min(sx,sy)*(W<H ? .106 : .095);
    const left=Math.max(0,Math.floor(Math.min(x0,x1)-1.27*R)),right=Math.min(sx,Math.ceil(Math.max(x0,x1)+1.27*R));
    const top=Math.max(0,Math.floor(Math.min(y0,y1)-1.27*R)),bottom=Math.min(sy,Math.ceil(Math.max(y0,y1)+1.27*R));
    for(let j=top;j<bottom;j++)for(let l=left;l<right;l++){
      const i=j*sx+l,u=l-x0,v=j-y0;
      const t=clamp((u*dx+v*dy)/dd);
      const r=Math.hypot(u-dx*t,v-dy*t)/R+.098*edge[i];
      const strength=smooth((1.13-r)/.36);
      if(strength<=feather[i])continue;
      if(feather[i]<.65&&strength>=.65)opened++;
      feather[i]=strength;
    }
    dirty=true;
  }
  // A two-pass distance field lets condensation evaporate from every
  // wiped edge, even when there are several strokes in different places.
  function spread(){
    for(let i=0;i<reach.length;i++)reach[i]=feather[i]>.55?0:1e4;
    for(const step of [1,-1]){
      for(let y=step===1?0:sy-1;y>=0&&y<sy;y+=step){
        const prev=y-step;
        for(let x=step===1?0:sx-1;x>=0&&x<sx;x+=step){
          const i=y*sx+x,k=i-step*sx;
          if(x-step>=0&&x-step<sx)reach[i]=Math.min(reach[i],reach[i-step]+1);
          if(prev<0||prev>=sy)continue;
          reach[i]=Math.min(reach[i],reach[k]+1,x?reach[k-1]+1.414:1e4,x+1<sx?reach[k+1]+1.414:1e4);
        }
      }
    }
    let max=1;
    for(const v of reach)max=Math.max(v,max);
    for(let i=0;i<reach.length;i++)reach[i]/=max;
  }
  function uncover(now){
    clearAt=now||1;
    pane.classList.remove('prompt');pane.classList.add('rubbing');
    spread();dirty=true;
  }
  function segment(x,y){
    const travel=Math.hypot(x-lastX,y-lastY);
    if(travel<.65)return;
    if(!gestureStarted&&travel<3)return;
    dist+=travel;
    gestureStarted=true;
    const s=[lastX/W,lastY/H,x/W,y/H];
    trails.push(s);rub(...s);lastX=x;lastY=y;
    pane.classList.add('rubbing');clearTimeout(tease);
    if(trails.length===1)advanced=performance.now();
    const pct=opened/(sx*sy);
    const short=Math.min(W,H);
    const enough=Math.min(.066,.119*short/Math.max(W,H));
    if(!clearAt&&dist>short*.18&&pct>=enough)clearing=true;
  }
  function start(x,y){
    lastX=x;lastY=y;gestureStarted=false;
  }
  function down(e){
    if(released||virtual||clearAt||drag!==null||e.button!==0||e.isPrimary===false)return;
    e.preventDefault();
    drag=e.pointerId;
    pane.classList.remove('keyboard');
    try{pane.setPointerCapture(drag)}catch(_){}
    start(e.clientX,e.clientY);
  }
  function move(e){
    if(drag===null||e.pointerId!==drag||released)return;
    segment(e.clientX,e.clientY);
  }
  function up(e){
    if(drag===null||e.pointerId!==drag)return;
    if(e.type==='pointerup')move(e);
    drag=null;
    if(!clearAt&&!clearing)tease=setTimeout(()=>pane.classList.remove('rubbing'),670);
    else if(released)finish();
  }
  function wipeByKey(){
    if(clearAt||released||virtual||drag!==null)return;
    wasKeyboard=true;
    virtual={time:performance.now()};
    start(W*.12,H*.53);
  }
  function onKey(e){
    if(e.key==='Tab'){
      e.preventDefault();pane.classList.add('keyboard','prompt');key.focus({preventScroll:true});
    }else if((e.key==='Enter'||e.key===' '||e.key==='Spacebar')&&!e.metaKey&&!e.ctrlKey&&!e.altKey){
      e.preventDefault();wipeByKey();
    }
  }
  function playGesture(now){
    const p=clamp((now-virtual.time)/(reduce.matches?65:850));
    const n=Math.ceil(p*40);
    while(virtual.index===undefined||virtual.index<n){
      virtual.index=(virtual.index||0)+1;
      const t=virtual.index/40;
      segment(W*(.12+.76*t),H*(.53-.125*Math.sin(t*2*Math.PI)-.08*t));
    }
    if(p===1){
      virtual=null;
      if(!clearAt)clearing=true;
    }
  }
  function render(now){
    const time=reduce.matches?0:now*.001;
    const unit=1/Math.min(sx,sy);
    const opacity=erased.data,cloud=level.data;
    const leaving=clearAt?clamp((now-clearAt)/(reduce.matches?160:1230)):0;
    const coming=clamp((fogAge-.17)/1.68);
    const front=coming*(1.16+.4*coming);
    const settling=!clearAt&&coming>=1;
    for(let y=0,i=0;y<sy;y++){
      const v=y*unit;
      for(let x=0;x<sx;x++,i++){
        const u=x*unit;
        const n=noise(u*3.6+time*.08,v*3.6+time*.22);
        const q=noise(u*7.1+.78*n,v*7.1+.51*n+time*.36);
        const swirl=.6*n+.29*q+.11*noise(u*16-q,v*16+time*.56);
        const p=i*4+3;
        let a=1;
        if(clearAt){
          a=reduce.matches?1-leaving:1-smooth((leaving*1.65-reach[i]+.16*swirl+.08*edge[i]-.07)/.4);
          a*=1-smooth((leaving-.5)*2);
        }else if(!settling){
          const frequency=Math.min(1,front*2.3);
          a=smooth((front-reach[i]+swirl*.33*frequency+.032*edge[i]*frequency)/(.104+frequency*.302));
        }
        const wiped=feather[i];
        opacity[p]=255*a*(1-wiped);
        cloud[p]=29+22*swirl+edge[i]*5+49*4*wiped*(1-wiped)+(settling?0:46*(1-a));
      }
    }
    field.putImageData(level,0,0);mask.putImageData(erased,0,0);
    const w=glass.width,h=glass.height;
    ctx.globalCompositeOperation='source-over';ctx.drawImage(backing.canvas,0,0);
    ctx.drawImage(field.canvas,0,0,w,h);
    ctx.globalCompositeOperation='destination-in';ctx.drawImage(mask.canvas,0,0,w,h);
    if(fogAge>1.26&&!clearAt)pane.classList.add('prompt');
    if(leaving>=1){
      released=true;
      if(drag===null)finish();
    }
  }
  function finish(){
    if(!pending)return;
    pending=false;
    clearTimeout(tease);cancelAnimationFrame(job);
    document.removeEventListener('keydown',onKey,true);
    window.removeEventListener('resize',fit);
    window.removeEventListener('blur',blur);
    window.removeEventListener('pageshow',fit);
    for(const img of [wide,tall,wood,...home.querySelectorAll('img')])img.onload=null;
    for(const [target,event,fn] of all)target.removeEventListener(event,fn);
    pane.remove();home.inert=false;home.removeAttribute('aria-hidden');
    if(wasKeyboard)byId('mac').focus({preventScroll:true});
    glass.width=glass.height=1;
    if(!wasKeyboard&&trails.length)window.visitorLog?.sign(trails,W,H);
    trails.length=all.length=0;
    grain=backing=field=mask=level=erased=reach=edge=feather=null;
    restart();
  }
  function fail(error){console.warn('Steam effect unavailable',error);finish()}
  let refit=false;
  function fit(){refit=true}
  function blur(){if(drag!==null)up({pointerId:drag})}
  function frame(now){
    if(!pending)return;
    try{
      if(refit){refit=false;layout();place()}
      if(first<0)first=now;
      fogAge=reduce.matches?2:Math.max(fogAge,(now-first)/1000+(advanced?Math.max(0,now-advanced)*.0024:0));
      if(virtual)playGesture(now);
      if(clearing&&!clearAt&&fogAge>=1.85)uncover(now);
      const interval=clearAt||fogAge<1.9?30:reduce.matches?Infinity:100;
      if(dirty||now-previous>=interval){
        previous=now;dirty=false;render(now);
      }
      if(!released)job=requestAnimationFrame(frame);
    }catch(error){fail(error)}
  }
  try{
    if(!('PointerEvent' in window)){finish();return}
    pane.hidden=false;
    home.inert=true;home.setAttribute('aria-hidden','true');
    const bind=(event,fn)=>{pane.addEventListener(event,fn);all.push([pane,event,fn])};
    bind('pointerdown',down);bind('pointermove',move);bind('pointerup',up);
    bind('pointercancel',up);bind('lostpointercapture',up);
    bind('contextmenu',e=>e.preventDefault());
    key.addEventListener('click',wipeByKey);
    document.addEventListener('keydown',onKey,true);
    window.addEventListener('resize',fit);
    window.addEventListener('pageshow',fit);
    window.addEventListener('blur',blur);
    for(const img of home.querySelectorAll('img'))if(!img.complete)img.onload=fit;
    layout();ready=true;
    began=performance.now();restart();
    job=requestAnimationFrame(frame);
  }catch(error){fail(error)}
})();
