(()=>{
const $=id=>document.getElementById(id),dock=$('dock'),win=$('pane'),inside=$('inside'),apple=$('appleMenu'),controls=$('controls');
const apps={Finder:'访达',Calendar:'日历',Notes:'备忘录',Calculator:'计算器',Preview:'预览',Trash:'废纸篓'};
let current='',memo='',drag;
const today=()=>new Date(),date=()=>today().toLocaleDateString('zh-CN',{month:'long',day:'numeric',weekday:'short'});
function icon(k){return k==='Calendar'?'<span class="cal"><b>'+today().toLocaleDateString('zh-CN',{weekday:'short'})+'</b>'+today().getDate()+'</span>':'<img alt="" src="assets/dock/'+k+'.png">'}
function init(){
 $('shortdate').textContent=date();
 dock.innerHTML=Object.keys(apps).map(k=>'<button data-open="'+k+'" aria-label="'+apps[k]+'">'+icon(k)+'</button>').join('');
}
function menus(next){for(const el of [apple,controls])el.hidden=el!==next||!el.hidden;$('apple').setAttribute('aria-expanded',!apple.hidden)}
function hide(close=true){win.hidden=true;if(close){current='';inside.replaceChildren();dock.querySelector('.active')?.classList.remove('active')}}
function calendar(){
 const d=today(),y=d.getFullYear(),m=d.getMonth();
 inside.innerHTML='<h3>'+y+'年 '+(m+1)+'月</h3><div class="month">'+[...'日一二三四五六',...Array(new Date(y,m,1).getDay()).fill(''),...Array.from({length:new Date(y,m+1,0).getDate()},(_,i)=>i+1)].map(n=>'<span class="'+(n===d.getDate()?'today':'')+'">'+n+'</span>').join('')+'</div>'
}
function calc(){
 inside.innerHTML='<div class="pad"><output>0</output>'+['AC','±','%','÷',7,8,9,'×',4,5,6,'−',1,2,3,'+',0,'.','⌫','='].map(k=>'<button>'+k+'</button>').join('')+'</div>';
 const out=inside.querySelector('output');let a=0,op='',fresh=true;
 inside.querySelector('.pad').onclick=e=>{
 if(e.target.tagName!=='BUTTON')return;
 let k=e.target.textContent,s=out.value,x=Number(s)||0;
 if(k==='AC'){a=0;op='';fresh=true;s='0'}
 else if('÷×−+='.includes(k)){
 if(op&&!fresh)x=({'÷':a/x,'×':a*x,'−':a-x,'+':a+x})[op];
 s=Number.isFinite(x)?String(+x.toPrecision(10)):'错误';a=Number(s)||0;op=k==='='?'':k;fresh=true;
 }else if(k==='±')s=String(-x);else if(k==='%')s=String(x/100);else if(k==='⌫')s=s.slice(0,-1)||'0';
 else{if(fresh)s='0';fresh=false;if(k==='.'&&s.includes('.'))return;if(s.length<12)s=(s==='0'&&k!=='.'?'':s)+k}
 out.value=s;
 };
}
const quick=$('quick'),N=12;
let index=0,swipe;
const nameOf=i=>'IMG_'+String(i+1).padStart(4,'0')+'.jpg';
const pathOf=i=>'photos/'+nameOf(i);
function photos(){
 win.className='finder';
 inside.innerHTML='<aside><small>个人收藏</small><button id="toDesk"><svg width="17" height="16" viewBox="0 0 18 16" stroke="currentColor" fill="none" stroke-width="1.5"><rect x="1" y="2" width="16" height="10" rx="1"/><path d="M9 12v3m-4 0h8"/></svg>桌面</button><div><img alt="" src="assets/dock/Folder.png">My 2026</div></aside>'+
 '<div class="files"><div class="fTools"><button id="fBack" aria-label="返回桌面">‹</button><strong>My 2026</strong><button id="fGrid" title="图标视图" aria-pressed="true">⊞</button><button id="fList" title="列表视图" aria-pressed="false">☰</button><button id="fLook" aria-label="快速查看"><svg width="20" height="16" viewBox="0 0 20 16" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M1 8Q10 -4 19 8Q10 20 1 8Z"/><circle cx="10" cy="8" r="3"/></svg></button></div>'+
 '<div id="items">'+Array.from({length:N},(_,i)=>'<button class="shot" data-index="'+i+'"><img alt="" src="'+pathOf(i)+'"><span>'+nameOf(i)+'</span></button>').join('')+'</div><div class="total">12 个项目</div></div>';
 index=0;
 const grip=inside.querySelector(".fTools strong");grip.onpointerdown=e=>{bar.onpointerdown(e)}; const items=$('items');
 $('fBack').onclick=$('toDesk').onclick=()=>{hide();$('myPhotos').focus()};
 $('fLook').onclick=()=>preview(index);
 function mode(list){
  items.classList.toggle('list',list);
  $('fList').setAttribute('aria-pressed',list);$('fGrid').setAttribute('aria-pressed',!list);
 }
 $('fGrid').onclick=()=>mode(false);$('fList').onclick=()=>mode(true);
 items.onfocusin=e=>{if(e.target.dataset.index!=null)index=Number(e.target.dataset.index)};
 items.onclick=e=>{const b=e.target.closest('.shot');if(b)preview(+b.dataset.index)};
 items.onkeydown=e=>{
  const cols=Math.max(1,Math.round(items.clientWidth/items.firstElementChild.offsetWidth));
  const step={ArrowRight:1,ArrowLeft:-1,ArrowUp:-cols,ArrowDown:cols}[e.key];
  if(step){e.preventDefault();items.children[Math.max(0,Math.min(index+step,N-1))].focus()}
  if(e.key===' '){e.preventDefault();preview(index)}
 };
}
function preview(i){
 index=(i+N)%N;window.visitorLog?.photo(index);
 $('qImage').src=pathOf(index);$('qImage').alt=nameOf(index);
 $('qName').textContent=nameOf(index);$('qCount').textContent=(index+1)+' / '+N;
 if(!quick.open)quick.showModal();
}
function previewKey(e){
 if(!['ArrowLeft','ArrowRight','Escape',' '].includes(e.key))return;
 e.preventDefault();e.stopImmediatePropagation();
 if(e.key==='Escape'||e.key===' ')quick.close();else preview(index+(e.key==='ArrowRight'?1:-1));
}
$('qClose').onclick=()=>quick.close();
$('qSize').onclick=()=>quick.classList.toggle('wide');
$('qNext').onclick=()=>preview(index+1);
$('qPrev').onclick=()=>preview(index-1);
quick.onclick=e=>{if(e.target===quick)quick.close()};
quick.onclose=()=>{quick.classList.remove('wide');if(current==='Photos'&&!win.hidden)$('items').children[index].focus()};
$('qView').onpointerdown=e=>{if(!e.target.closest('button'))swipe=[e.clientX,e.clientY]};
$('qView').onpointercancel=()=>swipe=null;
$('qView').onpointerup=e=>{
 if(!swipe)return;
 const dx=e.clientX-swipe[0],dy=e.clientY-swipe[1];swipe=null;
 if(Math.abs(dx)>35&&Math.abs(dx)>Math.abs(dy))preview(index+(dx<0?1:-1));
};

const extra={Secret:'DO NOT OPEN',Dare:'IMG_0004.jpg',Future:'2027.zip',Curry:'可观测宇宙最爱咖喱猪排饭之人.jpg'};
const hiddenPhoto = 'assets/told-you.webp';
function fileIcon(k){
 const icon=k==='Secret'?'<img src="assets/dock/Folder.png" alt="">':
 k==='Curry'?'<img class="printPhoto" alt="" src="assets/curry.jpg">':
 k==='Dare'?'<img class="printPhoto" alt="" src="'+hiddenPhoto+'">':
 '<span class="typeSheet">ZIP</span>';
 return '<button class="file" data-open="'+k+'">'+icon+extra[k]+'</button>'
}
function discover(k){
 if(k==='Trash'||k==='Secret'){
   const files=k==='Trash'?['Curry']:['Dare'];
   inside.innerHTML='<div class="oddFiles">'+files.map(fileIcon).join('')+'</div><div class="fileCount">'+files.length+' 个项目</div>';return
 }
 if(k==='Curry'){
   inside.innerHTML='<button class="parentFolder" data-open="Trash">‹　废纸篓</button><img class="curryPhoto" src="assets/curry.jpg" alt="'+extra.Curry+'">';return
 }
 if(k==='Future'){inside.innerHTML='<div class="arch"><span class="typeSheet">ZIP</span><b>暂无内容</b></div>';return}
 const body='<figure class="takeout"><img src="'+hiddenPhoto+'" alt="told you"><figcaption>告诉过你。</figcaption></figure>';
 inside.innerHTML='<button class="parentFolder" data-open="Secret">‹　DO NOT OPEN</button>'+body;
}

function launch(k){
 if(k==='Finder'&&current==='Photos'&&win.hidden)k='Photos';
 if(!Object.hasOwn(apps,k)&&!Object.hasOwn(extra,k)&&k!=='Photos')return;
 if(current===k){win.hidden=false;return}
 hide();current=k;win.className=k==='Calculator'?'calc':'';win.style.cssText='';win.hidden=false;
 $('caption').textContent=k==='Photos'?'My 2026':(extra[k]||apps[k]);dock.querySelector('[data-open="'+(k==='Curry'?'Trash':k==='Photos'||extra[k]?'Finder':k)+'"]').classList.add('active');
 if(k==='Photos')photos();
 if(k==='Finder')inside.innerHTML='<button class="file" data-open="Photos"><img src="assets/dock/Folder.png" alt="">My 2026</button>'+Object.keys(apps).slice(1,5).map(a=>'<button class="file" data-open="'+a+'">'+icon(a)+apps[a]+'</button>').join('');
 if(k==='Preview')inside.innerHTML='<img class="wall" src="assets/wallpaper.jpg" alt="桌面图片">';
 if(k==='Trash'||extra[k])discover(k);
 if(k==='Finder')inside.insertAdjacentHTML('beforeend',fileIcon('Secret'));
 if(k==='Notes'){let t=document.createElement('textarea');t.placeholder='新建备忘录（仅本次浏览）';t.value=memo;t.oninput=()=>memo=t.value;inside.append(t);t.focus()}
 if(k==='Calendar')calendar();if(k==='Calculator')calc();
 if(win.animate&&!matchMedia('(prefers-reduced-motion: reduce)').matches)win.animate([{opacity:0,transform:'translateY(20px) scale(.95)'},{opacity:1,transform:'none'}],230);
}
$('desktop').addEventListener('click',e=>{
 const b=e.target.closest('button');
 if(b===$('apple'))return menus(apple);
 if(b===$('control'))return menus(controls);
 if(!controls.contains(e.target)||b)menus();
 if(b?.dataset.open)launch(b.dataset.open);
});
$('today').onclick=()=>launch('Calendar');$('shut').onclick=()=>$('leave').click();
$('red').onclick=()=>hide();$('yellow').onclick=$('showDesk').onclick=()=>hide(false);
$('green').onclick=()=>win.classList.toggle('max');
$('light').oninput=e=>$('display').style.filter='brightness('+e.target.value+'%)';
const bar=$('handle');
bar.onpointerdown=e=>{if(e.target.closest('button')||win.classList.contains('max'))return;bar.setPointerCapture(e.pointerId);drag=[e.clientX-win.offsetLeft,e.clientY-win.offsetTop]};
bar.onpointermove=e=>{if(!drag)return;win.style.left=Math.max(0,Math.min(innerWidth-win.offsetWidth,e.clientX-drag[0]))+'px';win.style.top=Math.max(34,Math.min(innerHeight-100,e.clientY-drag[1]))+'px'};
bar.onlostpointercapture=()=>drag=null;
window.addEventListener('resize',()=>win.style.cssText='');
document.addEventListener('keydown',e=>{
 if($('quick').open){previewKey(e);return}
 if($('desktop').hidden||e.key!=='Escape')return;
 if(!apple.hidden||!controls.hidden)menus();else if(!win.hidden)hide();else return;e.preventDefault();
},true);
$('computer').addEventListener('desktop-close',()=>{if($('quick').open)$('quick').close();hide();menus();$('display').style.filter='';$('light').value=100});
$('desktop').addEventListener('enter',init);init();
})();
