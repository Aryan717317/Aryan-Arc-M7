import {useEffect,useRef,useState,type CSSProperties} from 'react'
import {ArrowUpRight,ScanFace,Orbit,CodeXml,Activity,Radio,ChevronRight,Mail,GraduationCap} from 'lucide-react'
import {AnimatePresence,motion} from 'motion/react'
import {email,github,projects,experience} from './projects'
import {CopyEmail} from './panels'
import './lab.css'

const tracks=['Retrieval','Agents','Monitoring','Networking']
const icons=[Orbit,CodeXml,Activity,Radio]


function Dial(){
 return <svg viewBox="-200 -200 400 400" className="dial" aria-hidden="true" stroke="currentColor" fill="none">
   <circle r="173" opacity=".22"/><circle r="163" strokeWidth="9" strokeDasharray=".8 5.6" opacity=".44"/>
   <circle r="151" strokeWidth="1.5" strokeDasharray="35 7 1 7 14 15" className="spinA"/>
   <circle r="144" strokeWidth="4" strokeDasharray="55 398" className="spinB"/>
   <circle r="121" opacity=".36" strokeDasharray="2 7" strokeWidth="3"/>
   <circle r="114" opacity=".23"/>
   {[0,90,180,270].map(a=><g key={a} transform={'rotate('+a+')'}><path d="M-4 -188h8L0 -181Z" fill="currentColor"/>
      <path d="M0 -178v36M0 -131v36M-65 -125l-16 10" opacity=".42"/></g>)}
 </svg>
}

export function Visor({active}:{active:boolean}){
 const [scan,setScan]=useState(false)
 useEffect(()=>{if(!active)setScan(false)},[active])
 return <>
 <div className="visor" aria-hidden="true"><Dial/></div>
 <button className="scanSwitch" aria-label="Portrait scan" aria-pressed={scan} disabled={!active}
 onClick={()=>setScan(v=>!v)}><ScanFace size={17}/><span>{scan?'End scan':'Scan'}</span></button>
 <div className="scanMask" aria-hidden="true"><div/><span>ABK &nbsp; / &nbsp; ID verified</span></div>
 <div className="liveHUD" aria-hidden="true"><Dial/>
   <svg viewBox="0 0 900 480" fill="none" stroke="currentColor">
    <path d="M282 135l-56-56H46l-21 21m594 244 56 56h182l17-17" opacity=".65"/>
    <path d="M83 330h120l29-29m437-126 26-26h121" strokeDasharray="3 5"/>
    <circle cx="282" cy="135" r="4"/><circle cx="619" cy="344" r="4"/>
   </svg>
   <span className="coil">Coil array</span><span className="plasma">Core output</span>
 </div>
 </>
}

function Stack({select}:{select:(i:number)=>void}){
 const [i,set]=useState(0)
 const p=projects[i],Icon=icons[i]
 return <div className="stack" style={{'--signal':p.theme} as CSSProperties}>
   <div className="scope">
     <Dial/>
     <div className="readout" key={i} aria-live="polite">
       <Icon size={35} strokeWidth={1.4}/>
       <strong>{tracks[i]}</strong>
       <span>{p.tech.join('  /  ')}</span>
     </div>
     {icons.map((Glyph,n)=><button key={n} className={'orbitButton orbit'+n}
        aria-pressed={i===n} aria-label={'Inspect '+tracks[n]} title={tracks[n]} onClick={()=>set(n)}>
       <Glyph size={23}/></button>)}
   </div>
   <div className="switches">{tracks.map((name,n)=><button key={name} aria-pressed={i===n} onClick={()=>set(n)}>{name}</button>)}</div>
   <button key={p.slug} className="jumpProject" onClick={()=>select(i)}><span>View {p.name}</span><ArrowUpRight size={17}/></button>
 </div>
}

const jobTags=['Payments','Knowledge graphs','E-commerce']
const flows=[['Checkout','Webhook','Order status'],['Documents','Graph','Answer'],['Catalog','Cart','Checkout']]
function Circuit({job}:{job:number}){
 return <div className="circuit" aria-hidden="true">
   <svg viewBox="0 0 480 94" fill="none" stroke="currentColor">
    {[0,1,2].map(i=><g key={i} transform={'translate('+(i*180+60)+' 47)'}>
      <circle r="31" opacity=".28" strokeDasharray="2 4" strokeWidth="3"/>
      <circle r="24" strokeWidth="1.3"/><circle r="18" opacity=".4"/>
      <path d={['M-10-4h20M-10 1h13M-10 6h16','M-9-7l18 7-18 7Z','M-10 0l7 7L10-6'][i]} strokeWidth="2"/>
    </g>)}
    {[0,180].map(x=><g transform={'translate('+x+' 0)'} key={x}>
      {[0,1,-1].map((side,i)=><g key={side} transform={'translate(0 47) scale(1 '+(side||1)+')'}>
       <path d={i?'M94 8h26l15 15h30l15-15h26':'M94 0h112'} opacity=".3"/>
       <path className="drift" style={{animationDelay:i*-.62+'s'}} strokeDasharray="14 150" strokeWidth="2" d={i?'M94 8h26l15 15h30l15-15h26':'M94 0h112'}/>
      </g>)}
    </g>)}
   </svg>
   <div>{flows[job].map(n=><span key={n}>{n}</span>)}</div>
 </div>
}
function RecordBook(){
 const [job,setJob]=useState(0)
 const [name,role,date,story]=experience[job]
 return <section className="chapter ledger" id="experience">
  <div><div className="eyebrow">Experience / 04</div><h2>Work log<b>.</b></h2>
   <div className="jobs">{experience.map(([org,,time],i)=><button aria-pressed={i===job} aria-controls="entry" key={org} onClick={()=>setJob(i)}>
      <span><small>{time}</small><strong>{org}</strong></span><ChevronRight/>
   </button>)}</div>
  </div>
  <div id="entry" aria-live="polite">
   <AnimatePresence mode="wait" initial={false}>
    <motion.div key={job} initial={{opacity:0,x:12}} animate={{opacity:1,x:0}} exit={{opacity:0,x:-12}} transition={{duration:.16}}>
     <div className="fileTop"><span>{jobTags[job]}</span><span>{date}</span></div>
     <h3>{role}</h3><div className="employer">{name}</div>
     <p>{story}</p><Circuit job={job}/>
    </motion.div>
   </AnimatePresence>
  </div>
 </section>
}

function Waveform(){
 const ref=useRef<SVGSVGElement>(null)
 useEffect(()=>{
  const el=ref.current!,footer=el.closest('footer')!,paths=el.querySelectorAll('path')
  const reduced=matchMedia('(prefers-reduced-motion: reduce)')
  let raf=0,last=0,visible=false,x=720,target=x,strength=1,level=1
  function update(t:number){
    raf=0
    if(t-last>33||!last||reduced.matches){
      last=t;x+=(target-x)*.14;strength+=(level-strength)*.12
      const f=reduced.matches?0:t/1600
      paths.forEach((path,j)=>{
        let d=''
        for(let a=-12;a<=1212;a+=7){
          const fall=Math.exp(-Math.pow((a-x)/243,2))
          const y=138+Math.sin(a*.012+f*2+j*.116)*(16+fall*91*strength)*Math.cos(a*.0041-f*.52+j*.07)+j*.91
          d+=(a<0?'M':'L')+a+' '+y.toFixed(1)
        }
        path.setAttribute('d',d)
      })
    }
    if(visible&&!reduced.matches)raf=requestAnimationFrame(update)
  }
  function move(e:PointerEvent){target=e.clientX/innerWidth*1200;level=1.33}
  function leave(){target=720;level=1}
  function restart(){cancelAnimationFrame(raf);update(performance.now())}
  const io=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;restart()})
  io.observe(footer)
  reduced.addEventListener('change',restart)
  footer.addEventListener('pointermove',move);footer.addEventListener('pointerleave',leave)
  return ()=>{io.disconnect();cancelAnimationFrame(raf);reduced.removeEventListener('change',restart);footer.removeEventListener('pointermove',move);footer.removeEventListener('pointerleave',leave)}
 },[])
 return <svg ref={ref} className="frequency" viewBox="0 0 1200 300" preserveAspectRatio="none" aria-hidden="true" fill="none">
   {Array.from({length:28},(_,i)=><path key={i} stroke={i<6?'#ffbb73':'#ff3947'} opacity={.74-i*.021}/>)}
 </svg>
}

export function Lab({select,summary,ask}:{select:(i:number)=>void,summary:()=>void,ask:()=>void}){
 return <>
  <section id="about" className="chapter lab">
    <div><div className="eyebrow">About / 03</div><h2>I'm Aryan<b>.</b></h2>
     <p className="lead">I build AI tools that show their work.</p>
     <p>I'm a software engineer from Dehradun. I like being able to trace an answer back to a paragraph, or a code change back to the test that broke.</p>
     <div className="education"><GraduationCap/><span>Chandigarh University &middot; 2026<small>Computer Science &amp; Engineering, AI/ML Honours</small></span></div>
     <button className="askMore" onClick={ask}>Ask JARVIS about me <Radio size={19}/></button>
    </div>
    <Stack select={select}/>
  </section>
  <RecordBook/>
  <footer id="contact"><Waveform/><div className="transmission">
   <div className="eyebrow">Contact / 05</div><h2>Let's talk<b>.</b></h2>
   <div className="contactLinks"><a className="email" href={'mailto:'+email}><Mail/> {email}</a><CopyEmail/></div>
   <div className="contactLinks"><a href={github}>GitHub <ArrowUpRight/></a><a href="https://www.linkedin.com/in/aryan-bharat-kumar/">LinkedIn <ArrowUpRight/></a><button onClick={summary}>R&eacute;sum&eacute; <ArrowUpRight/></button></div>
  </div></footer>
 </>
}
