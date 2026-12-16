// Pixel Aryan. World coordinates use the midpoint between his shoes.
export function mountPet(){
 const pet = document.querySelector('#pixel'), sheet = document.querySelector('#poses');
 const canvas = pet.querySelector('canvas'), ink = canvas.getContext('2d');
 const core = document.querySelector('.reactor');
 const reduced = matchMedia('(prefers-reduced-motion: reduce)');
 // Each frame is registered to the same baseline. Rectangles in original 1448 x 1086 art.
 const frames = [
  [94,4,216,350], [445,4,217,350], [789,4,216,350], [1147,4,223,350],
  [82,367,240,349], [426,360,241,328], [783,361,249,320], [1141,416,245,300],
  [62,757,245,316], [415,757,245,316], [756,723,263,351], [1119,740,287,331]
 ];
 const controls = '.bottom a,.bottom button,.bottom .count,.heroActions a,.contactLinks a,.contactLinks button,.pager button,.links a,.links button,.charge button,.jobs button,.stack button,.askMore,summary';
 const bound = (x,a,b) => Math.max(a,Math.min(b,x));
 let x,y,w,h,width,floor,lanes,dirty=true,dir=1,vx=0,vy=0;
 let state,age,limit,hand,hover=false,paused=false,turn=0,breaks=0,frame=-1,last=0;
 let pending=0,holdTimer,compact;
 const narrow=matchMedia('(max-aspect-ratio: 11/10)');
 function request(){
  if(!pending && state && !document.hidden)pending=requestAnimationFrame(tick);
 }
 function invalidate(){dirty=true;request()}
 function pose(name,seconds=Infinity){
  state=name; age=0; limit=seconds; pet.dataset.state=name;
  request();
 }
 function fit(){
  dirty=false;
  const oldFloor=floor;
  width=document.documentElement.clientWidth;
  h=pet.offsetHeight; w=pet.offsetWidth;
  floor=innerHeight-parseFloat(getComputedStyle(pet).marginBottom);
  if(compact!==narrow.matches && !hand)x=width*(narrow.matches ? .84 : .377);
  compact=narrow.matches;
  y=bound(y===undefined||y===oldFloor?floor:y,h,floor);
  x=bound(x,w/2,width-w/2);
  // Reserve the actual rectangles of the visible actions, also at narrow widths.
  const margin=w/2+4;
  lanes=[[margin,width-margin]];
  for(const el of document.querySelectorAll(controls)){
   if(el.closest('[inert]'))continue;
   const r=el.getBoundingClientRect();
   if(!r.width || r.top>=floor || r.bottom<=floor-h)continue;
   const cuts=lanes.flatMap(([a,b])=>[[a,Math.min(b,r.left-margin)],[Math.max(a,r.right+margin),b]])
                   .filter(([a,b])=>b>=a);
   if(cuts.length)lanes=cuts;
  }
 }
 function lane(){
  const distance=([a,b])=>Math.abs(x-bound(x,a,b));
  return lanes.reduce((best,v)=>distance(v)<distance(best)?v:best)
 }
 function show(i,angle=0,lift=0,face=dir){
  if(i!==frame){
   const [sx,sy,sw,sh]=frames[i], scale=sheet.naturalWidth/1448;
   ink.clearRect(0,0,144,180);
   ink.drawImage(sheet,sx*scale,sy*scale,sw*scale,sh*scale,72-sw/4,180-sh/2,sw/2,sh/2);
   frame=i;
  }
  const onFloor=y===floor&&!hand;
  if(pet.hasAttribute('data-ground')!==onFloor)pet.toggleAttribute('data-ground',onFloor);
  const edge=x<84?'left':x>width-84?'right':'';
  if(pet.dataset.edge!==edge)pet.dataset.edge=edge;
  pet.style.transform='translate3d('+Math.round(x-w/2)+'px,'+Math.round(y-h)+'px,0)';
  pet.style.setProperty('--ground',bound(1-(floor-y)/h,0,1));
  canvas.style.transform='translateY('+lift+'px) rotate('+angle+'deg) scaleX('+face+')';
 }
 function stroll(){
  pose('walk',3.5+Math.random()*3);
 }
 function launch(speed,height,kind='jump'){
  hand=null;
  if(reduced.matches){y=floor;pose('cheer',1.2);return}
  vx=speed; vy=-Math.sqrt(2*1800*Math.min(height,y-h)); pose(kind)
 }
 function play(){
  if(y<floor){launch(160*dir,h);return}
  const [a,b]=lane();
  dir=x-a>b-x?-1:1;
  switch(turn++%5){
   case 0:pose(state==='wave'?'dance':'wave',1.4);break;
   case 1:launch(dir*Math.min(230,(b-a)*1.25),1.35*h);break;
   case 2:pose('dance',1.8);break;
   case 3:pose('run',.82);break;
   case 4:pose('sit',1.75);break;
  }
 }
 function tick(now){
  pending=0;
  if(pet.closest('[inert]') || document.querySelector('dialog[open]'))return;
  const dt=Math.min(.06,(now-last)/1000); last=now;
  if(dirty)fit();
  const quiet=reduced.matches||paused;
  const still=quiet||hover||pet.matches(':focus-visible');
  if(hand){
   if(state==='held')show(6,reduced.matches?0:bound(-vx/80,-16,16));
   return;
  }else if(['fall','boost','jump'].includes(state)){
   vy+=1800*dt; y+=vy*dt; x+=vx*dt;
   if(x<w/2||x>width-w/2){vx*=-.58;x=bound(x,w/2,width-w/2)}
   if(y<h){y=h;vy=Math.abs(vy)*.25}
   if(y>=floor){
    y=floor;
    x=bound(x,...lane());
    if(vy>760){vy*=-.26;vx*=.5;pose('jump')}
    else{pose('land',.32);vx=vy=0}
   }
   show(state==='land'?7:state==='fall'?6:5)
  }else{
   const [a,b]=lane();
   x=bound(x,a,b);
   age+=dt;
   if(age>=limit){
    if(paused)pose('nap');
    else if(state==='walk'&&!still)pose(['rest','wave','sit','rest','nap'][breaks++%5],2.3);
    else if(state==='land'||state==='run')pose('cheer',.58);
    else if(still)pose('rest');
    else stroll();
   }
   const running=state==='run';
   if((state==='walk'&&!still)||(running&&!reduced.matches)){
    x+=dir*(running?220:Math.min(45,Math.max(14,(b-a)*.24)))*dt;
    if(x>=b||x<=a){dir=x>=b?-1:1;x=bound(x,a,b)}
    const step=Math.floor(age*(running?11:7))%4;
    show(running?[11,1,11,3][step]:[1,2,3,0][step],0,step%2?-2:0)
   }else{
    const beat=reduced.matches?0:Math.sin(age*11);
    switch(state){
     case 'wave':show(4,beat*4,-Math.abs(beat)*2);break;
     case 'dance':show(10,beat*7,-Math.abs(beat)*5,beat<0?-dir:dir);break;
     case 'nap':show(age<.45?8:9);break;
     case 'sit':show(8);break;
     case 'land':show(7);break;
     case 'cheer':show(5);break;
     default:show(0);
    }
   }
  }
  if(state==='rest'&&still)return;
  if(state==='rest'&&!Number.isFinite(limit))stroll();
  if(state==='nap'&&paused&&age>=.45)return;
  if(state==='walk'&&still)return;
  request()
 }
 pet.addEventListener('pointerenter',e=>{hover=e.pointerType==='mouse';request()});
 pet.addEventListener('pointerleave',()=>{hover=false;request()});
 pet.addEventListener('focus',request);
 pet.addEventListener('blur',request);
 pet.addEventListener('contextmenu',e=>e.preventDefault());
 pet.addEventListener('pointerdown',e=>{
  if(hand||e.button!==0)return;
  pet.setPointerCapture(e.pointerId);
  hand={id:e.pointerId,px:e.clientX,py:e.clientY,x,y,time:e.timeStamp};
  vx=vy=0;
  holdTimer=setTimeout(()=>{if(hand&&state!=='held')pose('held')},370);
 });
 pet.addEventListener('pointermove',e=>{
  if(hand?.id!==e.pointerId)return;
  const dx=e.clientX-hand.px,dy=e.clientY-hand.py;
  if(state!=='held'&&Math.hypot(dx,dy)<5)return;
  if(state!=='held')pose('held');
  const dt=Math.max(.012,(e.timeStamp-hand.time)/1000);
  hand.time=e.timeStamp;
  const nx=bound(hand.x+dx,w/2,width-w/2),ny=bound(hand.y+dy,h,floor);
  vx=bound((nx-x)/dt,-1100,1100);vy=bound((ny-y)/dt,-900,900);
  if(Math.abs(vx)>20)dir=Math.sign(vx);
  x=nx;y=ny;request();
 });
 function release(e){
  if(hand?.id!==e.pointerId)return;
  const cancel=e.type!=='pointerup',stale=e.timeStamp-hand.time>85;
  hand=null;clearTimeout(holdTimer);request();
  if(state!=='held'){if(!cancel)play();return}
  const r=core.getBoundingClientRect();
  if(!cancel&&r.bottom>0&&r.top<innerHeight&&!core.closest('[inert]')&&Math.hypot(x-r.left-r.width/2,y-h*.48-r.top-r.height/2)<r.width*.55){
   core.click();return;
  }
  if(cancel||stale)vx=vy=0;
  if(reduced.matches){y=floor;pose('land',.45)}
  else pose('fall')
 }
 for(const name of ['pointerup','pointercancel','lostpointercapture'])pet.addEventListener(name,release);
 pet.onclick=e=>{if(e.detail===0&&!hand)play()};
 pet.onkeydown=e=>{
  if(hand||e.ctrlKey||e.metaKey||e.altKey)return;
  if(e.key==='ArrowUp')launch(0,h*1.5);
  else if(e.key==='ArrowDown'){y=floor;pose('sit',2)}
  else if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
   dir=e.key==='ArrowRight'?1:-1;
   x=bound(x+dir*32,w/2,width-w/2);y=floor;pose('wave',.5)
  }else if(e.key.toLowerCase()==='p'){
   paused=!paused;pet.toggleAttribute('data-paused',paused);
   y=floor;pose(paused?'nap':'rest',paused?Infinity:.2)
  }else return;
  e.preventDefault()
 };
 addEventListener('arcpulse',()=>{
  if(!hand&&sheet.naturalWidth&&h&&!pet.closest('[inert]')){
   if(paused){y=floor;pose('cheer',.6)}
   else launch(dir*165,h*2.1,'boost')
  }
 });
 for(const event of ['resize','scroll','arcchange'])addEventListener(event,invalidate,{passive:true});
 document.addEventListener('visibilitychange',invalidate);
 reduced.addEventListener('change',invalidate);
 const observer=new ResizeObserver(invalidate);
 for(const el of document.querySelectorAll('.bottom>*,.work,.chapter,.contactLinks'))observer.observe(el);
 document.fonts.ready.then(invalidate);
 function start(){
  pet.hidden=false;fit();pose(reduced.matches?'rest':'wave',2)
 }
 if(sheet.complete&&sheet.naturalWidth)start();
 else sheet.addEventListener('load',start,{once:true});
}
