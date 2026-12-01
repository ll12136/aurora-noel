const canvas = document.querySelector('#scene'), ctx = canvas.getContext('2d');
const sky = document.createElement('canvas'), bg = sky.getContext('2d');
const tau = 2 * Math.PI, pick = a => a[Math.floor(Math.random()*a.length)];
const mode = {scattered:false, focus:false, index:-1};
let W,H,cx,base,size,spread=0,zoom=0,cardHits=[];
const lights=['#ff5359','#fff1ac','#ffc55c','#9febfa','#fd9fc4'];
const leaves=['#0d574a','#20815c','#32a274','#70cd97','#abdeaa','#d3edd0'];
function particle(kind,y,r,a,color,radius){
 const angle=Math.random()*tau, dist=Math.sqrt(Math.random());
 return {kind,y,r,a,color,radius,dx:Math.cos(angle)*dist*.64,dy:Math.sin(angle)*dist*.51,phase:Math.random()*tau};
}
const particles=[];
for(let i=0;i<3900;i++){
 const y=1-Math.sqrt(Math.random()),a=Math.random()*tau;
 const edge=(1-y)*(.265+.035*Math.sin(y*48))+.01;
 particles.push(particle('leaf',y,edge*Math.sqrt(Math.random()),a,pick(leaves),.0009+Math.random()*.0018));
}
for(let i=0;i<1040;i++){
 const y=i/1040,a=y*tau*8;
 particles.push(particle('light',y,(1-y)*.30+.013,a,pick(['#fff8da','#ffe39d','#ffbc79']),.0028));
}
for(let i=0;i<150;i++){
 const y=1-Math.sqrt(Math.random());
 particles.push(particle('ball',y,(1-y)*.286+.014,Math.random()*tau,pick(lights),.004+Math.random()*.005));
}
for(let i=0;i<54;i++)particles.push(particle('gift',Math.random()*.04,-(.11+Math.random()*.24),Math.random()*tau,pick(['#e94a56','#0fb89c','#a51c42','#f5bf8a']),.013+Math.random()*.021));
const snow=Array.from({length:180},()=>[Math.random(),Math.random(),Math.random()]);
function gradient(g,x,y,r,color){
 const f=g.createRadialGradient(x,y,0,x,y,r);f.addColorStop(0,color);f.addColorStop(1,'transparent');
 g.fillStyle=f;g.fillRect(x-r,y-r,r*2,r*2);
}
function resize(){
 W=innerWidth;H=canvas.clientHeight;const pixel=Math.min(devicePixelRatio,1.7);
 canvas.width=W*pixel;canvas.height=H*pixel;ctx.setTransform(pixel,0,0,pixel,0,0);
 sky.width=W;sky.height=H;cx=W*(W>650?.64:.52);base=H*(W>650?.81:.74);size=Math.min(H*(W>650?.65:.47),W*1.07);
 const night=bg.createLinearGradient(0,0,0,H);night.addColorStop(0,'#040518');night.addColorStop(.58,'#101b43');night.addColorStop(.78,'#1d3772');night.addColorStop(1,'#050a1d');bg.fillStyle=night;bg.fillRect(0,0,W,H);
 for(const [x,y,s] of snow){bg.fillStyle='#d4e4ff';bg.fillRect(x*W,y*H*.66,s*1.7+.4,s*1.7+.4)}
 bg.globalCompositeOperation='lighter';
 for(let k=0;k<2;k++)for(let x=0;x<W;x+=2){
  const u=x/W,y=H*(.35+.10*Math.sin(u*8+k*.55)+.048*Math.sin(u*14+k));
  const h=H*(.045+.092*Math.pow(Math.sin(x*.072+k),8)+.05*Math.sin(u*17)**2);
  const g=bg.createLinearGradient(0,y-h,0,y+8);g.addColorStop(0,'transparent');g.addColorStop(.6,'#195cbb22');g.addColorStop(.88,'#19c1ea66');g.addColorStop(.95,'#53deff99');g.addColorStop(1,'transparent');bg.fillStyle=g;bg.fillRect(x,y-h,2,h+8);
 }
 bg.globalCompositeOperation='source-over';
 for(let layer=0;layer<2;layer++){
  let x=-W*.08;while(x<W){const width=W*(.10+Math.random()*.16),peak=x+width*.47,y=H*(.53+Math.random()*.12+layer*.08),bottom=H*(.76+layer*.06);
   bg.fillStyle=layer?'#14244b':'#28508b';bg.beginPath();bg.moveTo(x,bottom);bg.lineTo(peak,y);bg.lineTo(x+width,bottom);bg.fill();
   bg.fillStyle=layer?'#243d67':'#4275ac';bg.beginPath();bg.moveTo(peak,y);bg.lineTo(peak-width*.08,y+(bottom-y)*.54);bg.lineTo(peak+width*.02,y+(bottom-y)*.39);bg.lineTo(x+width,bottom);bg.fill();x+=width*.72;
  }
 }
 gradient(bg,cx,base+size*.065,size*.32,'#ffc68d69');
}
function makeCard(icon,color){
 const c=document.createElement('canvas');c.width=300;c.height=340;const g=c.getContext('2d');
 const f=g.createLinearGradient(0,0,280,340);f.addColorStop(0,color);f.addColorStop(1,'#183248');g.fillStyle=f;g.fillRect(0,0,300,340);
 for(const [x,y,s] of snow){g.fillStyle='#fff9';g.fillRect(x*300,y*340,s*3+1,s*3+1)}
 g.font='100px "Segoe UI Emoji"';g.textAlign='center';g.fillText(icon,150,199);
 g.fillStyle='#fff3d8';g.font='italic 23px Georgia';g.fillText('Joyeux Noël',150,284);return c;
}
const cards=[makeCard('🦌','#b76342'),makeCard('⛄','#6b96b3'),makeCard('🎄','#4d947a')];
function card(img,x,y,w,angle){
 const h=w*1.18;ctx.save();ctx.translate(x,y);ctx.rotate(angle);
 ctx.shadowColor='#ffdf9d';ctx.shadowBlur=Math.min(22,w*.2);ctx.fillStyle='#f7edda';ctx.fillRect(-w/2,-h/2,w,h);ctx.shadowBlur=0;
 const iw=w*.88,ih=h*.79,sw=img.naturalWidth||img.width,sh=img.naturalHeight||img.height,scale=Math.min(sw/iw,sh/ih);
 ctx.drawImage(img,(sw-iw*scale)/2,(sh-ih*scale)/2,iw*scale,ih*scale,-iw/2,-h*.44,iw,ih);
 ctx.restore();
}
function draw(t){
 t*=.001;spread+=((mode.scattered?1:0)-spread)*.07;zoom+=((mode.focus?1:0)-zoom)*.12;
 ctx.drawImage(sky,0,0);const rot=t*.23;
 if(spread<.98){
  ctx.save();ctx.globalAlpha=(1-spread)**2;
  for(let tier=0;tier<11;tier++){
   const level=tier/11,tip=base-size*(1-level),low=base-size*Math.max(0,.79-level),wide=size*(level*.275+.022);
   const fill=ctx.createLinearGradient(cx-wide,0,cx+wide,0);fill.addColorStop(0,'#0a3b3c');fill.addColorStop(.44,'#23765a');fill.addColorStop(1,'#083636');
   ctx.fillStyle=fill;ctx.beginPath();ctx.moveTo(cx,tip);
   for(let k=0;k<=80;k++){const u=1-k/40;ctx.lineTo(cx+wide*u,low+size*(.023*(1-u*u)+.008*Math.sin(k*8.3+tier)))}
   ctx.closePath();ctx.fill();
  }
  ctx.restore();
 }
 for(const p of particles){
  const a=p.a+rot,z=Math.sin(a),s=spread;
  const x=cx+size*(p.r*Math.cos(a)*(1-s)+(p.dx+.035*Math.sin(t*.4+p.phase))*s);
  const y=base-size*((p.y+p.r*z*.22)*(1-s)+(.44+p.dy+.025*Math.cos(t*.6+p.phase))*s);
  const r=Math.max(.5,p.radius*size*(.8+.20*z));
  ctx.fillStyle=p.color;
  if(p.kind==='gift'){ctx.fillRect(x-r,y-r,2*r,1.7*r);ctx.fillStyle='#ffe8ce';ctx.fillRect(x-r*.15,y-r,.28*r,1.7*r);ctx.fillRect(x-r,y-r*.65,2*r,.17*r)}
  else if(p.kind==='ball'){ctx.beginPath();ctx.arc(x,y,r,0,tau);ctx.fill();ctx.fillStyle='#fff6dc';ctx.fillRect(x-r*.45,y-r*.65,r*.55,r*.55)}
  else {ctx.globalAlpha=p.kind==='leaf'?.56+.4*(z+1)/2:.72+.28*Math.sin(p.phase+t*2);ctx.fillRect(x,y,r*2,r*2);ctx.globalAlpha=1}
 }
 const sy=base-size*1.016;gradient(ctx,cx,sy,size*.085,'#ffc47bad');ctx.fillStyle='#fff2b7';ctx.beginPath();
 for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,r=size*(i%2?.017:.04);ctx.lineTo(cx+Math.cos(a)*r,sy+Math.sin(a)*r)}ctx.closePath();ctx.fill();
 for(const [x,y,s] of snow){ctx.fillStyle='#e3eeffb3';ctx.fillRect(((x+t*.003*s)%1)*W,((y+t*(.012+.018*s))%1)*H,1+s*1.4,1+s*1.4)}
 cardHits=[];for(let i=0;i<Math.min(6,cards.length);i++){
  const a=i*tau/Math.min(6,cards.length)+rot*.6,w=size*(.059+.014*Math.sin(a)),x=cx+Math.cos(a)*size*(.36+.14*spread),y=base-size*(.26+.25*Math.sin(a));
  card(cards[i],x,y,w,.09*Math.sin(a));cardHits.push({x,y,w,i});
 }
 if(zoom>.005&&cards[mode.index])card(cards[mode.index],cx,base-size*.51,Math.min(W*.55,size*.42)*zoom,-.035*zoom);
 requestAnimationFrame(draw);
}
resize();addEventListener('resize',resize);requestAnimationFrame(draw);
