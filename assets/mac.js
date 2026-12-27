(()=>{
const $=id=>document.getElementById(id), mac=$('mac'), box=$('computer');
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
document.querySelector('.keys').innerHTML='<i></i>'.repeat(79);
let reveal,finish,tick;
function time(){
 const d=new Date(), pad=n=>String(n).padStart(2,'0');

 $('now').textContent=pad(d.getHours())+':'+pad(d.getMinutes());
}
function open(){
 const r=mac.getBoundingClientRect();
 box.hidden=false;$('stage').hidden=false;
 const m=$('machine'), w=m.offsetWidth;
 const angle=-7*Math.PI/180, hinge=r.width*.8/1.55/2;
 m.style.setProperty('--s',r.width*.8/w);
 m.style.setProperty('--x',r.left+r.width*.50-innerWidth/2-w/2+hinge*Math.sin(angle)+'px');
 m.style.setProperty('--y',r.top+r.height*.479-innerHeight*.59-hinge*Math.cos(angle)+'px');
 $('home').classList.add('in-flight');$('home').inert=true;$('leave').focus();time();tick=setInterval(time,5000);
 reveal=setTimeout(()=>{
 $('display').hidden=false;void $('display').offsetWidth;box.classList.add('ready');
 $('desktop').hidden=false;$('desktop').dispatchEvent(new Event('enter'));
 },reduce.matches?0:1570);
 finish=setTimeout(()=>{$('stage').hidden=true},reduce.matches?0:2020);
}
function close(){
 clearTimeout(reveal);clearTimeout(finish);clearInterval(tick);
 box.hidden=true;box.classList.remove('ready');$('display').hidden=true;
 $('home').classList.remove('in-flight');$('desktop').hidden=true;box.dispatchEvent(new Event('desktop-close'));$('home').inert=false;mac.focus({preventScroll:true});
}
mac.onclick=open;$('leave').onclick=close;
document.addEventListener('keydown',e=>{if(!e.defaultPrevented&&!box.hidden&&e.key==='Escape')close()});
window.addEventListener('pagehide',()=>{if(!box.hidden)close()});
})();
