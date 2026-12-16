import {useEffect,useState} from 'react'
import {createRoot} from 'react-dom/client'
import {ArrowUpRight,ArrowUp,ArrowDown,Menu,Command,BriefcaseBusiness} from 'lucide-react'
import {Deck} from './Deck'
import {navigate,installNavigation} from './navigation'
import {MotionConfig} from 'motion/react'
import {startStage} from './stage'
import {mountPet} from './avatar'
import {installCursor} from './cursor'
import {projects} from './projects'
import {Commands,Dialog,ProjectPanel,Summary,type Panel} from './panels'
import './style.css'
import './avatar.css'
import './responsive.css'
import {Jarvis} from './Jarvis'
import './cinema.css'
import {Lab,Visor} from './Lab'

const pad=(n:number)=>String(n).padStart(2,'0')
const nav=['About','Work','Experience','Contact']
const jumps=['ignite','work','about','experience','contact','home']
const hints=['Scroll to ignite','Explore work','Scroll to explore','Experience','Contact','Back to top']
function Emblem(){
 return <svg aria-hidden="true" viewBox="0 0 116 39" fill="none" stroke="currentColor" strokeWidth="4.6" strokeLinejoin="miter">
 <path d="M3 37 36 4h27q7 0 7 7t-7 7H48h16q8 0 8 7t-8 7H44V10M36 4v31M16 25h16M78 2v33m0-16L106 3H96L78 15m7 0 23 18H98L81 19"/></svg>
}
function Wave({sound}:{sound:boolean}){
 return <span aria-hidden="true" className={'wave '+(sound?'playing':'')}>{[7,15,21,11,28,17,8,16,11,5].map((size,i)=><i key={i} style={{height:size,animationDelay:(i*-.126)+'s'}}/>)}</span>
}
let audio:AudioContext|undefined,bus:GainNode
function audioToggle(on:boolean){
 if(!audio){
  const ctx=audio=new AudioContext()
  bus=ctx.createGain();bus.gain.value=0;bus.connect(ctx.destination)
  for(const [i,hz] of [65.41,98,130.83,164.81,196.04,261.63].entries()){
   const osc=ctx.createOscillator(),volume=ctx.createGain(),lfo=ctx.createOscillator(),mod=ctx.createGain()
   osc.frequency.value=hz;volume.gain.value=.033;mod.gain.value=.03;lfo.frequency.value=.048+i*.015
   lfo.connect(mod).connect(volume.gain);osc.connect(volume).connect(bus);osc.start();lfo.start()
  }
  addEventListener('arcpulse',()=>{
   const t=ctx.currentTime,osc=ctx.createOscillator(),gain=ctx.createGain()
   osc.frequency.setValueAtTime(96,t);osc.frequency.exponentialRampToValueAtTime(522,t+.46)
   gain.gain.setValueAtTime(.09,t);gain.gain.exponentialRampToValueAtTime(.001,t+.72)
   osc.connect(gain).connect(bus);osc.start();osc.stop(t+.75)
  })
 }
 if(on)void audio.resume()
 bus.gain.setTargetAtTime(on ? .58 : 0,audio.currentTime,.09)
}
function ParticleField(){
 return <div className="sparks" aria-hidden="true">{Array.from({length:43},(_,i)=><i key={i} style={{left:(i*29.7%96)+'%',top:(i*47.31%99)+'%',animationDelay:-i*.61+'s',animationDuration:5+i%8+'s'}}/>)}</div>
}
function Grid(){
 return <svg className="halo" viewBox="-310 -310 620 620" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth=".65">
 {[254,260,281].map((r,i)=><circle key={r} r={r} strokeDasharray={['2 10','60 6 8 2','none'][i]}/>)}
 {Array.from({length:12},(_,i)=><path d={i%3?'M0 -273v-16':'M0 -300v72M-18 -281h36'} transform={'rotate('+i*30+')'} key={i}/>)}
 <path strokeWidth="14" opacity=".25" strokeDasharray="1 4" d="M -264 0 a264 264 0 0 1 528 0"/></svg>
}
function FeaturedProof({open}:{open:(index:number)=>void}){
 return <aside className="featuredProof" aria-label="Featured projects">
  <button onClick={()=>open(0)}><span>ATLAS</span><strong>Cited answers from papers, PDFs and videos</strong></button>
  <button onClick={()=>open(2)}><span>FORESIGHT</span><strong>Detects anomalies and triggers recovery</strong></button>
 </aside>
}
function Portfolio(){
 const [panel,setPanel]=useState<Panel>(null),[section,setSection]=useState(0),[index,setIndex]=useState(0)
 const [sound,setSound]=useState(false),[pet,setPet]=useState(true),[pulse,setPulse]=useState(false)
 const [arcCursor,setArcCursor]=useState(()=>{
  try{return localStorage.getItem('arc-cursor')!=='off'}catch{return true}
 })
 useEffect(()=>{
  try{localStorage.setItem('arc-cursor',arcCursor?'on':'off')}catch{/* Storage may be disabled in a local preview. */}
  if(arcCursor)return installCursor()
 },[arcCursor])

 function toggle(){audioToggle(!sound);setSound(!sound)}
 function go(id:string){
  setPanel(null)
  requestAnimationFrame(()=>navigate(id))
 }
 const actions:[string,()=>void][]=[...nav.map((a):[string,()=>void]=>[a,()=>go(a.toLowerCase())]),
  ['Ask JARVIS',()=>setPanel('jarvis')],['Quick résumé',()=>setPanel('summary')],['Ignite reactor',()=>go('ignite')],
  [sound?'Mute sound':'Enable sound',toggle],[pet?'Hide Pixel Aryan':'Show Pixel Aryan',()=>setPet(!pet)],
  [arcCursor?'Use standard cursor':'Use animated cursor',()=>{setArcCursor(!arcCursor);setPanel(null)}],
  ...projects.map((project,i):[string,()=>void]=>[project.name,()=>{setIndex(i);setPanel('project')}])]
 useEffect(()=>{
   startStage(setSection);mountPet();installNavigation()
   let timer=0
   const hit=()=>{setPulse(true);clearTimeout(timer);timer=window.setTimeout(()=>setPulse(false),1100)}
   addEventListener('arcpulse',hit)
   const onKey=(e:KeyboardEvent)=>{
    if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){e.preventDefault();setPanel(v=>v==='commands'?null:'commands')}
    else if(e.key==='/'&&!(e.target instanceof HTMLInputElement)){e.preventDefault();setPanel('commands')}
   }
   addEventListener('keydown',onKey)
   if(location.hash){const id=location.hash.slice(1);requestAnimationFrame(()=>document.getElementById(id)?.scrollIntoView({behavior:'instant'}))}
   return ()=>{removeEventListener('keydown',onKey);removeEventListener('arcpulse',hit)}
 },[])
 useEffect(()=>{window.dispatchEvent(new Event('arcchange'))},[panel,section,pet,index])
 const change=(i:number)=>setIndex((i+projects.length)%projects.length)

 return <MotionConfig reducedMotion="user"><div className="app" data-section={section}>
 <a className="skip" href="#about">Skip animation</a>
 <header>
 <a className="brand" href="#home" aria-label="Aryan Bharat Kumar home"><Emblem/><span>Aryan Bharat Kumar<small>AI &amp; Software Engineer</small></span></a>
 <nav>{nav.map((n,i)=><a key={n} href={'#'+n.toLowerCase()} aria-current={section===[3,2,4,5][i]?'location':undefined}>{n}</a>)}</nav>
 <div className="tools"><button onClick={toggle} aria-label="Ambient audio" aria-pressed={sound}><Wave sound={sound}/></button>
 <button className="resume" onClick={()=>setPanel('summary')}>Résumé <ArrowUpRight/></button>
 <button className="hamburger" aria-label="Menu" onClick={()=>setPanel('menu')}><Menu/></button></div>
 </header>
 <main>
 <div className="stage" id="home">
 <div id="ignite"/><div id="work"/>
 <div className="scene">
 <div className="crimson"/><div className="photo"><img className="portrait" src="./assets/portrait.webp" alt="Aryan in a dark jacket against crimson light"/></div>
 <div className="blueprint"/><div className="grain"/><ParticleField/>
 <Visor active={section===0}/>
 <div className="intro">
 
 <h1 aria-label="I build what I imagine."><span>I BUILD</span> <span>WHAT I</span> <span>IMAGINE.</span></h1>
 <div className="heroActions"><a className="btn" href="#work">View work <BriefcaseBusiness/></a><a className="under" href="#contact">Contact <ArrowUpRight/></a></div>
 </div>
 <FeaturedProof open={i=>{change(i);navigate('work',false)}}/>
 <canvas className="lettering" aria-hidden="true"/>
 <div className="gridCore"><Grid/><svg className="leaders" viewBox="0 0 600 600" fill="none" stroke="currentColor" strokeWidth=".8"><path d="M185 132l92-89h180l25 23h30M144 420l108 103h224l34-34h32M67 246l-38-42H0"/><circle cx="512" cy="66" r="3"/><circle cx="542" cy="489" r="3"/></svg></div>
 <button className="reactor" id="core" aria-label="Pulse reactor. Drag to rotate." title="Tap to pulse · Drag to rotate"><canvas/></button>
 <div className="charge"><div aria-live="polite">{pulse?'Pulse sent':'Reactor online'}</div><i/><button onClick={()=>document.getElementById('core')?.click()}>Tap to pulse</button></div>
 <Deck index={index} change={change} open={()=>setPanel("project")} active={!panel&&section===2}/>
 </div></div>
 <Lab select={i=>{change(i);go('work')}} summary={()=>setPanel('summary')} ask={()=>setPanel('jarvis')}/></main>
 <div className="bottom"><div className="count" aria-hidden="true"><span>DIR</span><i id="dir"/><span>PX</span><i id="px"/><span>PCT</span><i id="pct"/></div>
 <a className="hint" href={'#'+jumps[section]}>{section===5?<ArrowUp/>:<ArrowDown/>}{hints[section]}</a>
 <button className="cmd" title="Commands (Ctrl or Command + K)" aria-label="Command palette" onClick={()=>setPanel('commands')}><Command size={16}/> K</button>
 <button className="ask" onClick={()=>setPanel("jarvis")} aria-label="Ask JARVIS"><span className="assistantOrb"><i/></span><span>Ask <strong>JARVIS</strong></span></button></div>
 <div id="cut" aria-hidden="true"><span/><em/></div>
 <div inert={!pet} style={{visibility:pet?'visible':'hidden'}}><img id="poses" hidden src="./assets/sprite.webp" alt=""/>
 <button id="pixel" hidden aria-label="Play with Pixel Aryan" aria-describedby="help"><canvas width="144" height="180" aria-hidden="true"/><span id="help" className="sr">Tap, drag, throw, or drop on the reactor. Arrows move and jump. Press P to pause or resume.</span></button></div>
 {panel&&<Dialog key={panel} close={()=>setPanel(null)} title={{jarvis:'JARVIS',project:'Project walkthrough',menu:'Navigation',summary:'Quick résumé',commands:'Command palette'}[panel]}>
 {panel==='jarvis'?<Jarvis go={go} summary={()=>setPanel('summary')} openProject={i=>{change(i);setPanel('project')}}/>:panel==='summary'?<Summary open={i=>{change(i);setPanel('project')}}/>:panel==='project'?<ProjectPanel key={index} index={index}/>:<Commands items={actions}/>}
 </Dialog>}
 </div></MotionConfig>
}
createRoot(document.getElementById('root')!).render(<Portfolio/>)

