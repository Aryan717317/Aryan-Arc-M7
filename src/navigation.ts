const names:Record<string,string>={
 home:'Aryan',ignite:'Ignition',work:'Selected work',about:'About',experience:'Experience',contact:'Contact'
}
const reduce=matchMedia('(prefers-reduced-motion: reduce)')
let change=0,travel=0
let cancelTravel=()=>{}

function visit(id:string,push=true,animated=true){
 const section=document.getElementById(id)
 if(!section||!Object.hasOwn(names,id))return
 const epoch=++change
 const curtain=document.getElementById('cut')!
 curtain.getAnimations({subtree:true}).forEach(a=>a.cancel())
 cancelTravel()
 document.body.removeAttribute('data-cut')
 if(push&&location.hash!=='#'+id){
   try{history.pushState(null,'','#'+id)}catch{/* Some file viewers disable History. */}
 }
 const dest=section.getBoundingClientRect().top+scrollY
 const from=scrollY
 const focus=()=>{
   const target=id==='ignite'?document.getElementById('core'):id==='work'?document.querySelector<HTMLElement>('.work'):section
   requestAnimationFrame(()=>requestAnimationFrame(()=>{
     if(epoch!==change||!target)return
     if(target.tagName!=='BUTTON')target.tabIndex=-1
     target.focus({preventScroll:true})
   }))
 }
 const jump=()=>{
   section.scrollIntoView({behavior:'instant',block:'start'})
   focus()
 }
 if(reduce.matches||!animated||Math.abs(dest-from)<12){jump();return}
 // Use the actual scroll choreography to advance between the three sticky scenes.
 if((id==='ignite'&&from<dest*1.4)||(id==='work'&&from>dest*.32&&from<dest)){
   const start=performance.now()
   const interrupt=()=>{cancelAnimationFrame(travel);cleanup()}
   const cleanup=()=>{
    removeEventListener('wheel',interrupt)
    removeEventListener('touchstart',interrupt)
    removeEventListener('keydown',interrupt)
   }
   cancelTravel=interrupt
   addEventListener('wheel',interrupt,{passive:true})
   addEventListener('touchstart',interrupt,{passive:true})
   addEventListener('keydown',interrupt)
   const frame=(now:number)=>{
     if(epoch!==change){cleanup();return}
     const t=Math.min(1,(now-start)/(id==='ignite'?1270:870))
     scrollTo({top:from+(dest-from)*t*t*(3-2*t),behavior:'instant'})
     if(t<1)travel=requestAnimationFrame(frame)
     else{cleanup();focus()}
   }
   travel=requestAnimationFrame(frame);return
 }
 document.body.setAttribute('data-cut','')
 const title=curtain.querySelector('span')!
 title.textContent=names[id]
 const forward=dest>=from
 const top='inset(0 0 100% 0)',bottom='inset(100% 0 0 0)',full='inset(0 0 0 0)'
 const timing={duration:740,easing:'linear',fill:'both' as const}
 const wipe=curtain.animate([
   {clipPath:forward?bottom:top,easing:'cubic-bezier(.65,0,.32,1)'},
   {clipPath:full,offset:.385},{clipPath:full,offset:.55,easing:'cubic-bezier(.68,0,.25,1)'},
   {clipPath:forward?top:bottom}
 ],timing)
 title.animate([{transform:'translateY(85%)',opacity:0},{transform:'translateY(0)',opacity:1,offset:.37},{transform:'translateY(0)',opacity:1,offset:.54},{transform:'translateY(-85%)',opacity:0}],timing)
 let jumped=false
 const covered=()=>{if(!jumped&&epoch===change){jumped=true;jump()}}
 window.setTimeout(covered,304)
 wipe.onfinish=()=>{
   if(epoch!==change)return
   covered()
   document.body.removeAttribute('data-cut')
   curtain.getAnimations({subtree:true}).forEach(a=>a.cancel())
 }
}
export const navigate=(id:string,animated=true)=>visit(id,true,animated)
export function installNavigation(){
 document.addEventListener('click',e=>{
  if(e.defaultPrevented||e.button||e.ctrlKey||e.altKey||e.shiftKey||e.metaKey||!(e.target instanceof Element))return
  const a=e.target.closest<HTMLAnchorElement>('a[href^="#"]')
  if(!a||!Object.hasOwn(names,a.hash.slice(1)))return
  e.preventDefault()
  visit(a.hash.slice(1),true,!a.classList.contains('skip'))
 })
 window.addEventListener('popstate',()=>visit(location.hash.slice(1)||'home',false))
 if(!reduce.matches&&'IntersectionObserver' in window){
  const observer=new IntersectionObserver(entries=>{
   for(const entry of entries){
    if(!entry.isIntersecting)continue
    observer.unobserve(entry.target)
    if(reduce.matches)continue
    Array.from(entry.target.children).forEach((c,i)=>{
     c.animate([{opacity:0,transform:'translateY(34px)'},{opacity:1,transform:'translateY(0)'}],{
       duration:640,delay:i*75,easing:'cubic-bezier(.2,.75,.26,1)',fill:'backwards'
     })
    })
   }
  },{rootMargin:'0px 0px -8% 0px'})
  document.querySelectorAll('.chapter,footer').forEach(c=>observer.observe(c))
 }
}
