(()=>{
 const embedded=parent!==window&&location.hash==='#from-desk';
 window.backToWood=()=>{if(embedded)parent.postMessage('desk:close','*');else location.href='index.html#back'};
 if(!embedded)return;
 const root=document.documentElement;
 root.classList.add('arriving');
 let started=false;
 window.addEventListener('message',e=>{
  if(e.source!==parent||e.data!=='desk:enter'||started)return;
  started=true;root.classList.add('entering');
  setTimeout(()=>{root.classList.remove('arriving','entering')},1500);
 });
 window.addEventListener('load',()=>parent.postMessage('desk:ready','*'));
})();
