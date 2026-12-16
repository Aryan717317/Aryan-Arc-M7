import {startLetters} from './letters'
import { createCore } from './engine'
import { makeReactor } from './fallback'

const clamp=(v:number,a=0,b=1)=>Math.min(b,Math.max(a,v))
const fade=(start:number,end:number,t:number)=>{
 const n=clamp((t-start)/(end-start));return n*n*(3-2*n)
}
const mix=(a:number,b:number,t:number)=>a+(b-a)*t
export function startStage(onSection:(n:number)=>void){
 const el=(s:string)=>document.querySelector<HTMLElement>(s)!
 const stage=el('.stage'),scene=el('.scene'),photo=el('.photo'),core=el('.reactor'),intro=el('.intro'),work=el('.work'),charge=el('.charge')
 const scan=el('.scanSwitch')
 const featuredProjects=el('.featuredProof'),ignite=el('#ignite')
 const letters=startLetters(scene),direction=el("#dir"),px=el("#px"),pct=el("#pct")
 const canvas=core.querySelector('canvas')!
 const reduce=matchMedia('(prefers-reduced-motion: reduce)')
 let paint:ReturnType<typeof createCore>=null
 try{paint=createCore(canvas)}catch{ /* Keep the 2D fallback on unsupported GPUs. */ }
 let fallback:ReturnType<typeof makeReactor>|undefined
 if(!paint){
   const safe=document.createElement('canvas');canvas.replaceWith(safe)
   fallback=makeReactor(safe);core.classList.add('flat')
 }
 let progress=0,x=0,cy=0,lastY=0,lastTime=0
 let dirty=true,measure=true,w=0,h=0,dist=0,mobile=false,open=0,diam=0,prev=0,section=-1
 let stageHeight=0,maxScroll=0,faceSize=0,sectionThresholds:number[]=[]
 let geometryDirty=true
 let fallbackActive=false
 let lastHit=-5000,rx=0,ry=0,twist=0,dx=0,dy=0,t0=0,scrollActive=true
 let hold:null|{id:number,x:number,y:number,a:number,b:number}=null,dragged=false
 const sections=['#about','#experience','#contact'].map(el)
 const change=()=>{dirty=true}
 const size=()=>{measure=dirty=true}
 addEventListener('resize',size);addEventListener('scroll',change,{passive:true})
 reduce.addEventListener('change',size)
 document.addEventListener('visibilitychange',change)
 const layout=new ResizeObserver(size)
 layout.observe(document.querySelector('main')!)
 document.fonts.load('800 72px Barlow').then(()=>document.fonts.ready).then(size)
 core.onpointerdown=e=>{
  if(e.button!==0||hold)return
  hold={id:e.pointerId,x:e.clientX,y:e.clientY,a:dx,b:dy};dragged=false
  core.setPointerCapture(e.pointerId)
 }
 core.onpointermove=e=>{
  if(!hold||e.pointerId!==hold.id)return
  const sx=e.clientX-hold.x,sy=e.clientY-hold.y
  if(Math.hypot(sx,sy)>5)dragged=true
  dx=clamp(hold.a+sx/diam*2,-1.8,1.8);dy=clamp(hold.b+sy/diam*2,-.96,.96)
 }
 core.onlostpointercapture=()=>{hold=null}
 core.addEventListener('click',e=>{
  if(dragged&&e.detail){e.stopImmediatePropagation();dragged=false;return}
  lastHit=performance.now();fallback?.pulse()
  core.classList.remove('pulse');void core.offsetWidth;core.classList.add('pulse')
  window.dispatchEvent(new Event('arcpulse'))
 })
 core.onkeydown=e=>{
  if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key)){
   e.preventDefault()
   if(e.key==='ArrowLeft'||e.key==='ArrowRight')dx=e.key==='ArrowLeft'?-.9:.9
   else dy=e.key==='ArrowUp'?-.7:.7
  }
 }
 const prop=(key:string,n:number)=>scene.style.setProperty('--'+key,String(n))
 function update(now:number){
  const y=Math.max(0,scrollY)
  if(measure){
   w=scene.clientWidth;h=scene.clientHeight
   dist=Math.max(1,ignite.offsetTop)
   stageHeight=stage.offsetHeight
   maxScroll=Math.max(1,document.documentElement.scrollHeight-innerHeight)
   sectionThresholds=sections.map(section=>section.getBoundingClientRect().top+y-h*.42)
   mobile=matchMedia('(max-aspect-ratio: 11/10)').matches
   faceSize=mobile?Math.min(h*.75,w*1.60):Math.min(h*1.38,w*1.29)
   photo.style.width=faceSize+'px'
   core.style.width=faceSize+'px'
   letters.measure(w,h,mobile,reduce.matches)
   measure=false
   geometryDirty=true
  }
  dirty=false
  const target=clamp(y/dist,0,2),previousProgress=progress
  const dt=Math.max(.005,Math.min(.038,(now-lastTime)/1000));lastTime=now
  // Subdivide wheel jumps over the assembly so the handoff is visible even
  // with a coarse mouse wheel. Non-adjacent page navigation cuts directly.
  if(reduce.matches)progress=Math.round(target)
  else if(!now||Math.abs(target-progress)>.93||Math.abs(target-progress)<.0015||target>1.95||document.body.hasAttribute('data-cut'))progress=target
  else{progress+=(target-progress)*(1-Math.exp(-dt*22));dirty=true}
  if(lastY!==y||!now){
    direction.textContent=y===0?'↑':y>lastY?'↓':'↑'
    px.textContent=Math.round(y)+'px'
    pct.textContent=Math.min(100,Math.round(y/maxScroll*100))+'%'
    lastY=y
  }
  const wasActive=scrollActive
  scrollActive=y<stageHeight
  const hot=progress<.16,featured=progress>1.53
  let n=featured?2:progress<.62?0:1
  sectionThresholds.forEach((threshold,i)=>{if(y>threshold)n=i+3})
  if(y>=maxScroll-3)n=5
  if(section!==n){section=n;onSection(n)}
  document.body.classList.toggle('scrolled',y>stageHeight-h*.94)
  const nextFallbackActive=scrollActive&&progress>.57&&!document.hidden
  if(nextFallbackActive!==fallbackActive){
   fallbackActive=nextFallbackActive
   fallback?.update(1,fallbackActive)
  }
  // The chapters below the sticky stage still update navigation as they scroll.
  // Their movement doesn't require updating the portrait or reactor geometry.
  if(previousProgress!==progress||geometryDirty||wasActive!==scrollActive)updateScene(hot,featured)
 }
 function updateScene(hot:boolean,featured:boolean){
  geometryDirty=false
  const focus=fade(.017,.9,progress),end=fade(1.08,1.94,progress)
  const startY=(mobile?Math.min(72,h*.077):h*.032)+faceSize*.71
  x=mix(w*.5,mobile?w*.5:w*.265,end)
  cy=mix(mix(startY,h*(mobile?.425:.464),fade(.006,.623,progress)),h*(mobile?.293:.506),end)
  diam=mix(mix(faceSize*.18,Math.min(w*.68,h*.442),fade(.01,.6,progress)),
            mobile?Math.min(w*.58,h*.311):Math.min(w*.398,h*.69),end)
  scene.style.setProperty('--core-y',cy+'px')
  const photoWidth=mix(faceSize,diam/.193,focus)
  // Keep the masked portrait at a fixed layout size. Moving its composited
  // layer avoids resizing and rerasterizing the mask on each scroll frame.
  photo.style.transform=`translate3d(${x}px,${cy}px,0) scale(${photoWidth/faceSize}) translate(-50%,-71%)`
  core.style.transform=`translate3d(${x}px,${cy}px,0) scale(${diam/faceSize}) translate(-50%,-50%)`
  core.style.opacity=String(fade(.57,.78,progress))
  open=fade(1.10,2,progress)
  prop('focus',focus);prop('open',open);prop('intro',1-fade(.03,.215,progress));prop('blue',end)
  prop('shade',fade(.065,.37,progress));prop('assemble',fade(.29,.59,progress)*(1-fade(1.11,1.45,progress)));prop('meter',Math.min(1,progress/.79));prop('show',fade(1.46,1.93,progress));prop('lit',fade(.69,.93,progress)*(1-fade(1.08,1.44,progress)))
  scan.inert=!hot;intro.inert=!hot||!scrollActive;charge.inert=progress<.74||featured||!scrollActive;work.inert=!featured||!scrollActive;core.inert=progress<.62||!scrollActive
  featuredProjects.inert=!hot||!scrollActive
 }
 function frame(now:number){
  const refresh=dirty
  if(refresh)update(now)
  if(!document.hidden)letters.draw(now,progress,x,cy,diam,refresh)
  const active=scrollActive&&!document.hidden
  if(paint&&active&&progress>.57&&now-prev>=(hold?14:30)&&(!reduce.matches||refresh||hold||Math.abs(rx)+Math.abs(ry)+Math.abs(dx)+Math.abs(dy)>.001)){
   const dt=Math.min(.08,(now-prev)/1000);prev=now
   const ease=1-Math.exp(-dt*12)
   if(!hold){dx*=Math.exp(-dt*3.7);dy*=Math.exp(-dt*3.7)}
   rx+=(dy-rx)*ease;ry+=(dx-ry)*ease
   const pulse=reduce.matches?0:Math.max(0,1-(now-lastHit)/950)**2
   if(!reduce.matches)t0+=dt
   twist=open*.14+pulse*.4
   paint?.(t0,open,rx,ry,twist,pulse,diam)
  }
  requestAnimationFrame(frame)
 }
 update(0);requestAnimationFrame(frame)
}

