// No external artwork is painted here. This keeps the souvenir downloadable on local previews.
window.printVisit=function(canvas,log){
 const g=canvas.getContext('2d'),w=680,h=1010;
 canvas.width=w;canvas.height=h;
 const ink='#24251f',stamp='#a13b31',cream='#f8f4e7';
 const font='Menlo, "Courier New", monospace';
 let n=81;
 const ran=()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296};
 g.save();g.beginPath();g.moveTo(0,0);
 for(let x=0;x<w;x+=20){g.lineTo(x+10,8);g.lineTo(x+20,0)}
 g.lineTo(w,h);for(let x=w;x>0;x-=20){g.lineTo(x-10,h-9);g.lineTo(x-20,h)}
 g.closePath();g.clip();g.fillStyle=cream;g.fillRect(0,0,w,h);
 const text=(str,x,y,size=26,align='left',bold=false,color=ink,width=580)=>{
  g.fillStyle=color;g.font=(bold?'bold ':'')+size+'px '+font;g.textAlign=align;g.fillText(str,x,y,width)
 };
 const rule=(y,dash=true)=>{g.lineWidth=2;g.strokeStyle=ink;g.setLineDash(dash?[9,7]:[]);g.beginPath();g.moveTo(48,y);g.lineTo(632,y);g.stroke();g.setLineDash([])};
 const t=log.arrive,p=i=>String(i).padStart(2,'0');
 const date=t.getFullYear()+'.'+p(t.getMonth()+1)+'.'+p(t.getDate()),time=p(t.getHours())+':'+p(t.getMinutes());
 text('SPIDY   /   PRIVATE ARCHIVE',48,64,22);text('NO. '+log.code,630,64,22,'right');
 rule(82,false);
 text('DESK 2026',339,169,79,'center',true);
 text('G U E S T   R E C E I P T',340,218,24,'center');
 rule(249);
 text('CHECK IN',48,296,25);text(date+'   '+time,630,296,25,'right',true);
 rule(326);
 const item=(key,v,y)=>{text(key,48,y,28);text(v,630,y,28,'right',true)};
 item('Matcha latte','01 CUP',382);item('Journal pages',p(log.pages.size)+' / 08',433);item('Photographs',p(log.photos.size)+' / 12',484);
 rule(515);text('ON REPEAT',48,563,23);text('SIDE A',630,563,23,'right');
 text(log.album?.[0]||'A little quiet',48,614,34,'left',true);
 text(log.album?.[1]||'Just you & the steam',48,654,24);
 rule(685);
 text('YOUR MARK',48,728,20);
 const sign=log.signature;
 g.save();
 if(sign?.lines.length){
  const sets=sign.lines.flatMap(l=>[[l[0]*sign.w,l[1]*sign.h],[l[2]*sign.w,l[3]*sign.h]]);
  let ax=Infinity,bx=-Infinity,ay=Infinity,by=-Infinity;
  for(const [x,y] of sets){ax=Math.min(ax,x);bx=Math.max(bx,x);ay=Math.min(ay,y);by=Math.max(by,y)}
  const s=Math.min(2,322/Math.max(1,bx-ax),100/Math.max(1,by-ay));
  g.translate(218,795);g.scale(s,s);g.translate(-(ax+bx)/2,-(ay+by)/2);
  g.strokeStyle='#344867';g.lineWidth=4.8/s;g.lineCap='round';g.lineJoin='round';g.beginPath();
  for(const [a,b,c,d] of sign.lines){g.moveTo(a*sign.w,b*sign.h);g.lineTo(c*sign.w,d*sign.h)}g.stroke();
 }else text('— with love, spidy',48,808,27,'left',true,'#344867');
 g.restore();
 g.save();g.translate(524,778);g.rotate(-.15);g.strokeStyle=stamp;g.lineWidth=3;
 for(const a of [0,7]){g.beginPath();g.ellipse(0,0,106-a,57-a,0,0,Math.PI*2);g.stroke()}
 text('VISITED',0,5,39,'center',true,stamp);text('★   2026   ★',0,32,18,'center',true,stamp);g.restore();
 g.fillStyle=ink;for(let x=54;x<622;){const a=Math.ceil(ran()*4)*2;g.fillRect(x,868,a,51);x+=a+Math.ceil(ran()*3)*2}
 text('Thank you for stopping by.',340,965,26,'center',true);
 for(let i=0;i<43000;i++){
  g.fillStyle=ran()<.45?'#fffef753':'#2d180c10';g.fillRect(ran()*w,ran()*h,1+ran()*1.7,1.1)
 }
 g.restore();
}
