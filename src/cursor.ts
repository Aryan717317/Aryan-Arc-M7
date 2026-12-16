import './cursor.css'

// The inner dot always follows the event coordinates. Only the rotor and wake lag.
export function installCursor(){
 const media=matchMedia('(any-pointer:fine) and (any-hover:hover) and (prefers-reduced-motion:no-preference) and (forced-colors:none)')
 const root=document.documentElement
 const layer=document.createElement('div')
 layer.className='arc-pointer'
 layer.setAttribute('aria-hidden','true')
 layer.innerHTML=`
   <div class="ion-wake"><i></i><i></i><i></i><i></i><i></i><i></i></div>
   <div class="rotor-pos"><div class="rotor-scale">
     <svg viewBox="-24 -24 48 48" fill="none" stroke="currentColor">
       <circle r="16" opacity=".36" stroke-width=".9"/>
       <circle class="turn" r="16" stroke-width="2.1" pathLength="120" stroke-dasharray="19 21" stroke-linecap="round"/>
       <circle class="counter" r="12" stroke-width="2" pathLength="72" stroke-dasharray="1 5"/>
       <path class="locks" stroke-width="2" d="M-20 -12V-20H-12M12 -20H20V-12M20 12V20H12M-12 20H-20V12"/>
     </svg>
   </div></div>
   <div class="arc-tip"></div>`
 const tip=layer.querySelector<HTMLElement>('.arc-tip')!
 const rotor=layer.querySelector<HTMLElement>('.rotor-pos')!
 const wake=Array.from(layer.querySelectorAll<HTMLElement>('.ion-wake i'),el=>({el,x:0,y:0}))
 const controller=new AbortController()
 const options={passive:true,capture:true,signal:controller.signal}
 let x=0,y=0,rx=0,ry=0,last=0,frame=0,active=false,mouse=false,down=false
 function place(el:HTMLElement,a:number,b:number){el.style.transform='translate3d('+a+'px,'+b+'px,0)'}
 function hide(){
   active=false
   root.classList.remove('arc-mouse')
   layer.hidden=true
   cancelAnimationFrame(frame);frame=0
 }
 function reset(){mouse=down=false;hide()}
 function follow(now:number){
   frame=0
   const dt=Math.min(48,Math.max(4,now-last));last=now
   const lerp=1-Math.exp(-dt/24)
   rx+=(x-rx)*lerp;ry+=(y-ry)*lerp
   const length=Math.hypot(x-rx,y-ry)
   if(length>8){rx=x+(rx-x)*8/length;ry=y+(ry-y)*8/length}
   place(rotor,rx,ry)
   let tx=x,ty=y,maxGap=0
   for(const [i,p] of wake.entries()){
     p.x+=(tx-p.x)*lerp;p.y+=(ty-p.y)*lerp
     const dist=Math.hypot(p.x-x,p.y-y)
     const gap=Math.min(dist,5*(i+1))
     maxGap=Math.max(maxGap,gap)
     if(dist>gap){p.x=x+(p.x-x)*gap/dist;p.y=y+(p.y-y)*gap/dist}
     place(p.el,p.x,p.y)
     p.el.style.opacity=String(Math.min(1,Math.max(0,(gap-2)/12))*(.8-i*.105))
     tx=p.x;ty=p.y
   }
   if(maxGap>.25||length>.25)frame=requestAnimationFrame(follow)
   else place(rotor,x,y)
 }
 function show(target:EventTarget|null){
   if(!mouse||!media.matches||!(target instanceof Element))return hide()
   const action=target.closest('a[href],button,summary,[role="button"]')
   if(target.closest('input,textarea,select,[contenteditable="true"],iframe,video,button:disabled')||
      (!action&&target.closest('p,pre,code,output'))||(!action&&down))return hide()
   // A modal is in the browser top layer. Keep the pointer inside that same layer.
   const host=document.querySelector('dialog[open]')||document.body
   if(layer.parentElement!==host)host.append(layer)
   const mode=action?.matches('#core,#pixel')?'grab':action?'link':'free'
   if(layer.dataset.mode!==mode)layer.dataset.mode=mode
   layer.toggleAttribute('data-down',down)
   if(!active){
     active=true;rx=x;ry=y
     for(const p of wake){p.x=x;p.y=y;p.el.style.opacity='0'}
     place(rotor,x,y);last=performance.now()
     root.classList.add('arc-mouse');layer.hidden=false
   }
   place(tip,x,y)
   if(!frame)frame=requestAnimationFrame(follow)
 }
 function position(e:PointerEvent){
   if(e.pointerType!=='mouse'||!media.matches){if(mouse)reset();return}
   x=e.clientX;y=e.clientY;mouse=true
   show(e.target)
 }
 function burst(){
   const pulse=document.createElement('div')
   pulse.className='ion-flash';place(pulse,x,y)
   for(let i=0;i<7;i++){
     const fragment=document.createElement('i')
     fragment.style.setProperty('--angle',(i*360/7+13)+'deg')
     fragment.style.setProperty('--reach',(i%2?23:14)+'px')
     pulse.append(fragment)
   }
   layer.append(pulse)
   window.setTimeout(()=>pulse.remove(),490)
 }
 function refresh(){
   if(mouse)show(document.elementFromPoint(x,y))
 }
 window.addEventListener('pointermove',position,options)
 window.addEventListener('pointerover',position,options)
 window.addEventListener('pointerdown',e=>{
   if(e.pointerType!=='mouse'||e.button!==0){reset();return}
   position(e)
   if(active)burst()
   down=true
   if(active)layer.setAttribute('data-down','')
 },options)
 window.addEventListener('pointerup',e=>{down=false;position(e);requestAnimationFrame(refresh)},options)
 window.addEventListener('pointerout',e=>{if(!e.relatedTarget)reset()},options)
 window.addEventListener('pointercancel',reset,options)
 window.addEventListener('blur',reset,{signal:controller.signal})
 window.addEventListener('keydown',e=>{if(e.key==='Tab')reset()},options)
 window.addEventListener('arcchange',refresh,options)
 window.addEventListener('scroll',refresh,options)
 document.addEventListener('visibilitychange',reset,options)
 media.addEventListener('change',reset,{signal:controller.signal})
 return ()=>{controller.abort();reset();layer.remove()}
}
