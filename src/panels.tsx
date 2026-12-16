import {useEffect,useLayoutEffect,useRef,useState,type CSSProperties,type ReactNode} from 'react'
import {ArrowUpRight,X,ArrowRight,Check,Search,Download,ChevronDown,Laptop,Smartphone,WifiOff,Wifi,RotateCcw} from 'lucide-react'
import {github,projects,email,experience} from './projects'
import './panels.css'

export type Panel = 'jarvis'|'menu'|'summary'|'commands'|'project'|null

export function Dialog({close,title,children}:{close:()=>void,title:string,children:ReactNode}){
  const modal=useRef<HTMLDialogElement>(null)
  useLayoutEffect(()=>{
    const box=modal.current!
    const prior=document.activeElement
    const overflow=document.body.style.overflow
    box.showModal()
    document.body.style.overflow='hidden'
    if(title==='Command palette')box.querySelector('input')?.focus()
    return ()=>{
      box.close()
      document.body.style.overflow=overflow
      if(prior instanceof HTMLElement && prior.isConnected)prior.focus({preventScroll:true})
    }
  },[title])
  return <dialog aria-labelledby="panel-title" ref={modal} className={title==="JARVIS"?"arcPanel jarvisPanel":"arcPanel"} onCancel={close}
    onClick={e=>{if(e.target===modal.current)close()}}>
    <div className="pane">
      <div className="bar">
        <div className="eyebrow" id="panel-title">{title}</div>
        <button className="close" aria-label="Close" onClick={close}><X size={22}/></button>
      </div>
      {children}
    </div>
  </dialog>
}

export function Summary({open}:{open:(i:number)=>void}){
  return <>
    <h2>Aryan Bharat Kumar</h2>
    <p>AI &amp; software engineer · Dehradun, India</p>
    <div className="links">
      <a className="btn" href="./assets/Aryan-Bharat-Kumar.pdf" download="Aryan-Bharat-Kumar.pdf">Download résumé <Download size={18}/></a>
      <a href={'mailto:'+email}>{email} <ArrowUpRight size={16}/></a>
    </div>
    <h3>Selected projects</h3>
    {projects.map((p,i)=><button key={p.name} className="line" onClick={()=>open(i)}>
      {p.name}<ArrowRight size={18}/>
    </button>)}
    <h3>Experience</h3>
    {experience.map(([name,role,time])=><div className="line job" key={name}>
      <div>{name}<small>{role}</small></div><small>{time}</small>
    </div>)}
    <h3>Education</h3>
    <div className="line job"><div>Chandigarh University<small>Computer Science &amp; Engineering, AI/ML Honours</small></div><small>2026</small></div>
  </>
}

const normalize=(s:string)=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim().toLowerCase()
export function Commands({items}:{items:[string,()=>void][]}){
  const [q,setQ]=useState('')
  const [active,select]=useState(0)
  const matches=items.filter(([name])=>normalize(name).includes(normalize(q)))
  const selected=Math.min(active,matches.length-1)
  const optionId=(i:number)=>'arc-command-'+i
  const list=useRef<HTMLDivElement>(null)
  function move(delta:number){
    if(!matches.length)return
    const next=(selected+delta+matches.length)%matches.length
    select(next)
    list.current?.children[next]?.scrollIntoView({block:'nearest',behavior:'instant'})
  }
  return <>
    <label className="search"><Search size={20}/>
      <input role="combobox" aria-label="Search commands" aria-autocomplete="list" aria-controls="arc-commands" aria-expanded="true"
        aria-activedescendant={selected>=0?optionId(selected):undefined} autoComplete="off"
        placeholder="Find a section or project" value={q} onChange={e=>{
          setQ(e.target.value);select(0);if(list.current)list.current.scrollTop=0
        }} onKeyDown={e=>{
          if(e.nativeEvent.isComposing)return
          if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();move(e.key==='ArrowDown'?1:-1)}
          if(e.key==='Enter'&&selected>=0){e.preventDefault();matches[selected][1]()}
        }}/>
    </label>
    <div className="commandList" id="arc-commands" ref={list} role="listbox" aria-label="Commands">
      {matches.map(([name,go],i)=><button className="line" key={name} role="option" tabIndex={-1}
        aria-selected={selected===i} id={optionId(i)} onMouseDown={e=>e.preventDefault()} onClick={go}>
        {name}<ArrowRight size={18}/>
      </button>)}
    </div>
    {!matches.length&&<p role="status">No match. Try “Atlas” or “contact”.</p>}
    <small className="shortcut">&#8593; &#8595; to choose &middot; Enter to open &middot; Esc to close</small>
  </>
}

const source='Backups run nightly. Each snapshot is retained for 30 days.'
function Atlas(){
  const [quote,edit]=useState('Backups run weekly.')
  const text=quote.trim()
  const i=text?source.indexOf(text):-1
  return <>
    <div className="exampleHeading"><span>Handbook.pdf · p. 8</span></div>
    <blockquote>{i<0?source:<>{source.slice(0,i)}<mark>{text}</mark>{source.slice(i+text.length)}</>}</blockquote>
    <label className="field">Edit the proposed quote
      <input value={quote} onChange={e=>edit(e.target.value)} placeholder="Type a phrase from the source" spellCheck={false}/>
    </label>
    <div className="controls">
      <output className={i<0?'caution':''}>{!text?'Enter a quote':i>=0?'Exact match':'No exact match'}</output>
      <button className="try" onClick={()=>edit(i<0?'Backups run nightly.':'Backups run weekly.')}>{i<0?'Use source quote':'Try a mismatch'}</button>
    </div>
  </>
}

const tests=[[2,3],[5,8],[-4,2]]
function Agent(){
  const [stage,set]=useState(0)
  const fixed=stage===2
  const results=tests.map(([a,b])=>({a,b,expected:a+b,result:fixed?a+b:a-b}))
  const passed=results.filter(t=>t.result===t.expected).length
  return <>
    <p>Run three addition tests, then repair the operator if a test fails.</p>
    <code className="code">def add(a, b){':'}<br/>{'    '}return a <mark>{fixed?'+':'−'}</mark> b</code>
    {stage>0&&<div className="checks">{results.map(t=><div key={t.a}>
      <span>add({t.a}, {t.b})</span><span>Expected {t.expected}</span><strong className={fixed?'':'caution'}>Got {t.result}</strong>
    </div>)}</div>}
    <div className="controls">
      <output>{stage===0?'Awaiting approval':passed+' / 3 passed'}</output>
      <button className="try" onClick={()=>set((stage+1)%3)}>{['Approve and run','Repair and rerun','Restart'][stage]}</button>
    </div>
  </>
}

const values=[29,42,34,38,41,28,40,62,45,54,151,43,41,78,124,180,230,164,58,40,36,43,34,35]
function Foresight(){
  const [limit,set]=useState(160)
  const x=(i:number)=>8+i*16
  const y=(v:number)=>98-.37*v
  const alertIndex=values.findIndex((v,i)=>i>0&&v>limit&&values[i-1]>limit)
  return <>
    <p>This simplified rule flags two consecutive latency readings above the threshold. Drag to change it.</p>
    <svg className="telemetryChart" role="img" aria-label={`Latency readings in milliseconds, up to 230. Threshold ${limit}.`} viewBox="0 0 384 110" fill="none">
      {[25,50,75,100].map(v=><path key={v} d={'M0 '+v+'h384'} stroke="#ffffff21"/>)}
      <path d={'M0 '+y(limit)+'h384'} stroke="#ffc57e" strokeDasharray="4 4"/>
      <polyline stroke="currentColor" strokeWidth="2" points={values.map((v,i)=>x(i)+','+y(v)).join(' ')}/>
      {values.map((v,i)=><circle key={i} cx={x(i)} cy={y(v)} r={v>limit?3.8:1.8} fill={v>limit?'#ffc57e':'currentColor'}/>)}
      {alertIndex>=0&&<circle cx={x(alertIndex)} cy={y(values[alertIndex])} r="7" stroke="#fffbec"/>}
    </svg>
    <label className="field">Alert threshold · {limit} ms
      <input type="range" min="50" max="250" step="5" value={limit} aria-label="Alert threshold" aria-valuetext={limit+' milliseconds'} onChange={e=>set(e.target.valueAsNumber)}/>
    </label>
    <output>{alertIndex<0?'No alert':`Alert at sample ${alertIndex+1} · ${values[alertIndex-1]} and ${values[alertIndex]} ms`}</output>
  </>
}

function Halo(){
  const [sent,set]=useState(0)
  const [sending,send]=useState(false)
  const paused=sent>0&&sent<100&&!sending
  const saved=useRef(0)
  useEffect(()=>{
    if(!sending)return
    const timer=window.setInterval(()=>set(n=>Math.min(n+2,100)),90)
    return ()=>window.clearInterval(timer)
  },[sending])
  useEffect(()=>{if(sent===100)send(false)},[sent])
  function toggle(){
    if(sent===100){send(false);set(0);saved.current=0;return}
    if(!sending)saved.current=sent
    send(!sending)
  }
  return <>
    <p>Interrupt a 100 MB transfer, then reconnect to send only the missing data.</p>
    <div className="devices" aria-hidden="true"><Laptop/><i/>{paused?<WifiOff/>:<Wifi/>}<i/><Smartphone/></div>
    <progress value={sent} max="100" aria-label="Transfer progress"/>
    <div className="controls">
      <span className="transfer">{sent} / 100 MB</span>
      <button className="try" onClick={toggle}>{sent===100?'Reset':sending?'Disconnect':paused?'Resume transfer':'Send file'}</button>
    </div>
    <output>{sent===100?'Transfer complete':paused?`Saved ${sent} MB · ${100-sent} MB left`:sending?(saved.current?`Resumed from ${saved.current} MB`:'Transferring…'):'Devices paired'}</output>
  </>
}

const examples=[Atlas,Agent,Foresight,Halo]
export function ProjectPanel({index}:{index:number}){
  const p=projects[index], Example=examples[index]
  const [run,restart]=useState(0)
  return <div className="projectDemo" style={{'--accent':p.theme} as CSSProperties}>
    <h2>{p.name}<b>.</b></h2><p>{p.premise}</p>
    <div className="tech">{p.tech.join('  /  ')}</div>
    <div className="demo">
      <div className="demoTitle">
        <small>Interactive simulation</small>
        <button aria-label="Reset simulation" title="Reset simulation" onClick={()=>restart(run+1)}><RotateCcw size={17}/></button>
      </div>
      <Example key={run}/>
    </div>
    <details><summary>How it works <ChevronDown size={18}/></summary>
      <ol>{p.steps.map(([step,body])=><li key={step}><strong>{step}</strong> {body}</li>)}</ol>
    </details>
    <div className="links"><a className="btn" href={github+'/'+p.slug} target="_blank" rel="noreferrer">View source <ArrowUpRight/></a></div>
  </div>
}

export function CopyEmail(){
  const [status,setStatus]=useState('')
  return <button onClick={async()=>{
    try{await navigator.clipboard.writeText(email);setStatus('Copied')}
    catch{const range=document.createRange();range.selectNodeContents(document.querySelector('.email')!);const sel=getSelection();sel?.removeAllRanges();sel?.addRange(range);setStatus('Email selected')}
    setTimeout(()=>setStatus(''),2200)
  }} aria-live="polite">{status&&<Check size={16}/>}{status||'Copy email'}</button>
}
