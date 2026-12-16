import {useEffect, useRef, type CSSProperties, type PointerEvent} from 'react'
import {ArrowLeft, ArrowRight, ArrowUpRight} from 'lucide-react'
import {AnimatePresence, motion, useIsPresent, useReducedMotion} from 'motion/react'
import {github, projects} from './projects'
import './deck.css'

const count = projects.length
const number = (n:number) => String(n).padStart(2, '0')

// Each project has its own technical illustration, drawn in its glass.
function Diagram({id}:{id:number}) {
  return <svg className="deck-diagram" aria-hidden="true" viewBox="-90 -90 180 180"
    stroke="currentColor" fill="none" strokeWidth="1" strokeLinecap="round">
    <circle r="76" strokeDasharray="1 7" opacity=".68" />
    <path d="M0-72v-9M0 72v9M-72 0h-9M72 0h9" />
    {id===0 && <g transform="rotate(24)">
      <circle r="61"/>
      <g opacity=".65">
        {[16,37,54].map(r=><ellipse key={r} rx={r} ry="61"/>)}
        {[-48,-27,0,27,48].map(y=><ellipse key={y} cy={y} rx={Math.sqrt(3721-y*y)} ry="7"/>)}
      </g>
      <ellipse rx="84" ry="22" transform="rotate(-54)" strokeWidth="1.7"/>
      <circle cx="49" cy="-68" r="4" fill="currentColor"/>
      <circle cx="-17" cy="-6" r="3" fill="currentColor"/>
    </g>}
    {id===1 && <g>
      {[-12,-6,0,6,12].map(d=><g key={d} transform={'translate('+d+' '+d+')'} opacity={d ? .3 : 1}>
        <path d="M-34-24l-24 24 24 24M34-24 58 0 34 24M13-44l-26 88" strokeWidth={d ? .95 : 3}/>
      </g>)}
      <path d="M-56-31V-51h22M56 31V51H34" strokeWidth="2"/>
      <circle cx="13" cy="-44" r="4" fill="currentColor"/>
    </g>}
    {id===2 && <g>
      <circle r="62" opacity=".55"/><circle r="36" strokeDasharray="2 5"/>
      {Array.from({length:13},(_,i)=>
        <path key={i} d="M-72 0h18Q-43 0-33-16T-15 1T3 4T21-14T39 1Q45 0 72 0"
          transform={'scale(1 '+(i/3.6-.84)+')'} opacity={i===12?1:.5} strokeWidth={i===12?1.8:.85}/>)}
      <circle cx="-27" cy="-54" r="3" fill="currentColor"/>
    </g>}
    {id===3 && <g transform="rotate(-32)">
      {[-23,23].map(x=><g key={x}>
        {Array.from({length:8},(_,i)=><ellipse key={i} cx={x} rx={28+i*2.2} ry={45-i*1.3}
          transform={'rotate('+(i*6*Math.sign(x))+' '+x+' 0)'} opacity={i===7?1:.5} />)}
      </g>)}
      <circle cx="23" cy="-45" r="4" fill="currentColor"/>
    </g>}
  </svg>
}

const slide = {
  enter: (D:number)=>({opacity:0, x:D*32+'%', z:-140, rotateY:-24*D, rotateZ:2*D}),
  center: {opacity:1, x:'0%', z:0, rotateY:0, rotateZ:0},
  exit: (D:number)=>({opacity:0, x:-D*32+'%', z:-225, rotateY:24*D, rotateZ:-3*D})
}

function Slide({index, direction, open}:{index:number, direction:number, open:()=>void}) {
  const project = projects[index]
  const visible = useIsPresent()
  const reduced = useReducedMotion()
  return <motion.article className="deck-face" data-slide={index} inert={!visible} aria-hidden={!visible}
    aria-roledescription="slide" aria-label={number(index+1)+' of '+number(count)}
    custom={direction} variants={slide} initial="enter" animate="center" exit="exit"
    transition={{duration:reduced?0:visible?.55:.38, ease:[.22,.72,.13,1]}}
    style={{'--accent':project.theme} as CSSProperties}>
    <div className="deck-head">
      <span>Selected work</span><span>{number(index+1)}<i/> {number(count)}</span>
    </div>
    <div className="deck-title">
      <Diagram id={index}/>
      <h2 data-project={index}>{index===1?<>Agentic <br/>Coding System</>:project.name}<b>.</b></h2>
    </div>
    <p>{project.summary}</p>
    <div className="deck-tech">{project.tech.map(t=><span key={t}>{t}</span>)}</div>
    <div className="links">
      <button className="btn" onClick={open}>Explore project <ArrowUpRight/></button>
      <a className="under" href={github+'/'+project.slug} target="_blank" rel="noreferrer">GitHub <ArrowUpRight/></a>
    </div>
  </motion.article>
}

type Props = {index:number,change:(i:number)=>void,open:()=>void,active:boolean}

export function Deck({index,change,open,active}:Props) {
  const direction = useRef(1)
  const start = useRef<{id:number,x:number,y:number}|null>(null)
  function step(delta:number){
    if(!delta || !active || document.querySelector('dialog[open]'))return
    direction.current=Math.sign(delta)
    change((index+count+delta)%count)
  }
  useEffect(()=>{
    if(!active)return
    function key(e:KeyboardEvent){
      if(e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey ||
         (e.target instanceof Element && e.target.closest('#core,#pixel,input,textarea,select,[contenteditable],dialog')))return
      if(e.key==='ArrowLeft' || e.key==='ArrowRight'){
        e.preventDefault()
        if(!e.repeat)step(e.key==='ArrowLeft'?-1:1)
      }
    }
    window.addEventListener('keydown',key)
    return ()=>window.removeEventListener('keydown',key)
  })
  function down(e:PointerEvent<HTMLElement>){
    if(!active || !e.isPrimary || e.button!==0 || (e.target as Element).closest('button,a'))return
    start.current={id:e.pointerId,x:e.clientX,y:e.clientY}
    e.currentTarget.setPointerCapture(e.pointerId)
  }
  function up(e:PointerEvent<HTMLElement>){
    const origin = start.current
    if(!origin || e.pointerId!==origin.id)return
    start.current=null
    const dx=e.clientX-origin.x
    if(Math.abs(dx)>38 && Math.abs(dx)>1.45*Math.abs(e.clientY-origin.y))step(-Math.sign(dx))
  }
  return <section className="work arc-deck" aria-label="Selected work" aria-roledescription="carousel"
    style={{'--accent':projects[index].theme} as CSSProperties}>
    <span className="sr" aria-live="polite" aria-atomic="true">{projects[index].name}, {index+1} of {count}</span>
    <div className="deck-track" onPointerDown={down} onPointerUp={up} onLostPointerCapture={()=>start.current=null}>
      <AnimatePresence mode="sync" initial={false} custom={direction.current}>
        <Slide key={index} index={index} direction={direction.current} open={open}/>
      </AnimatePresence>
    </div>
    <div className="pager">
      <div className="deck-steps">{projects.map((p,i)=>
        <button key={p.slug} aria-label={'Show '+p.name} aria-current={index===i?'true':undefined}
          onClick={()=>step(i-index)}><span/></button>)}</div>
      <button aria-label="Previous project" onClick={()=>step(-1)}><ArrowLeft/></button>
      <button aria-label="Next project" onClick={()=>step(1)}><ArrowRight/></button>
    </div>
  </section>
}
