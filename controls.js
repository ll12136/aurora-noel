const $ = id => document.getElementById(id);
function setMode(scattered, focus=false, index=null){
 mode.scattered=scattered;mode.focus=focus;
 if(focus)mode.index=index??((mode.index+1)%cards.length);
 $('scatter').textContent=scattered?'聚成圣诞树':'散开星尘';
 $('photo').textContent=focus?'下一张相片':'查看相片';
}
$('scatter').onclick=()=>setMode(!mode.scattered);
$('photo').onclick=()=>setMode(true,true);
canvas.onclick=e=>{
 const hit=cardHits.find(p=>Math.hypot(e.clientX-p.x,e.clientY-p.y)<Math.max(20,p.w*.7));
 if(hit)setMode(true,true,hit.i);
 else if(mode.focus)setMode(true);
 else setMode(!mode.scattered);
};
$('choose').onclick=()=>$('files').click();
$('files').onchange=async e=>{
 const loaded=[];
 for(const file of e.target.files){
  const url=URL.createObjectURL(file),img=new Image();img.src=url;
  try{await img.decode();const c=document.createElement('canvas'),scale=Math.min(1,1000/Math.max(img.width,img.height));c.width=Math.max(1,img.width*scale);c.height=Math.max(1,img.height*scale);c.getContext('2d').drawImage(img,0,0,c.width,c.height);loaded.push(c)}catch{}finally{URL.revokeObjectURL(url)}
 }
 if(loaded.length){cards.splice(0,0,...loaded);setMode(true,true,0)}
 $('status').textContent=loaded.length?'已加入 '+loaded.length+' 张照片（仅本次打开有效）':'未能读取照片，请选 JPG 或 PNG';
 e.target.value='';
};
function clock(){
 const now=new Date(),target=new Date(now.getFullYear(),11,25);
 if(now.getMonth()===11&&now.getDate()===25){$('countdown').textContent='❄　今天是圣诞节';return}
 if(now>target)target.setFullYear(target.getFullYear()+1);
 const seconds=Math.floor((target-now)/1000);
 $('countdown').textContent='距圣诞　'+Math.floor(seconds/86400)+' 天　'+[Math.floor(seconds/3600)%24,Math.floor(seconds/60)%60,seconds%60].map(n=>String(n).padStart(2,'0')).join('∶');
}
clock();setInterval(clock,1000);
let stream=null,model=null,frame=0,lastGesture='',candidate='',since=0,lastSeen=0;
function stopCamera(){
 cancelAnimationFrame(frame);stream?.getTracks().forEach(track=>track.stop());stream=null;
 $('webcam').srcObject=null;lastGesture=candidate='';$('camera').textContent='启用手势';
}
const actions={open:'scatter',closed:'tree',pinch:'photo'};
async function track(now){
 if(!stream)return;
 const currentStream=stream;
 const video=$('webcam');
 try{
 if(video.readyState>=2&&now-lastSeen>90){
  lastSeen=now;
  const predictions=await model.detect(video);
  if(stream!==currentStream)return;
  const hand=predictions.filter(p=>Object.hasOwn(actions,p.label)).sort((a,b)=>b.score-a.score)[0];
  const g=hand?actions[hand.label]:'';
  if(candidate!==g){candidate=g;since=now}
  if(now-since>180&&g!==lastGesture){
   lastGesture=g;
   if(g==='photo')setMode(true,true);
   if(g==='tree')setMode(false);
   if(g==='scatter')setMode(true);
  }
 }
 frame=requestAnimationFrame(track);
 }catch{if(stream===currentStream){stopCamera();$('status').textContent='手势识别中断，可重新启用或使用按钮'}}
}
async function loadHandtrack(){
 if(!window.handTrack){
  await new Promise((resolve,reject)=>{
   const script=document.createElement('script');
   script.src='./vendor/handtrack/handtrack.min.js';script.onload=resolve;script.onerror=reject;document.head.append(script);
  });
 }
 $('status').textContent='正在加载小模型并预热…';
 return window.handTrack.load({basePath:new URL('./vendor/handtrack/',document.baseURI).href,modelType:'ssd320fpnlite',modelSize:'small',maxNumBoxes:6,scoreThreshold:.55});
}
$('camera').onclick=async()=>{
 if(stream){stopCamera();$('status').textContent='摄像头已关闭';return}
 const button=$('camera');button.disabled=true;
 try{
  $('status').textContent='请允许摄像头访问';
  stream=await navigator.mediaDevices.getUserMedia({video:{width:640,height:480,facingMode:'user'},audio:false});
  const video=$('webcam');video.srcObject=stream;await video.play();
  video.width=video.videoWidth;video.height=video.videoHeight;
  $('status').textContent='正在加载手势识别程序…';
  if(!model)model=await loadHandtrack();
  if(!stream)return;
  button.textContent='关闭摄像头';$('status').textContent='张掌散开 · 握拳聚树 · 捏合看相片';frame=requestAnimationFrame(track);
 }catch(e){stopCamera();$('status').textContent=e.name==='NotAllowedError'?'摄像头权限未开启，可使用右侧按钮':'摄像头或在线模型不可用，可使用页面按钮'}
 finally{button.disabled=false}
};
addEventListener('pagehide',stopCamera);
