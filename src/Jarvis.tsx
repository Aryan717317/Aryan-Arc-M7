import { useState,useRef,useEffect,useLayoutEffect } from 'react'
import { ArrowUp,ArrowUpRight,RotateCcw } from 'lucide-react'
import { motion,useReducedMotion } from 'motion/react'
import { projects } from './projects'
import { links,reply,type Answer } from './knowledge'
import { findLocalAnswer } from './localModel'
import './jarvis.css'

type Props={openProject:(i:number)=>void,go:(id:string)=>void,summary:()=>void}
type Turn={q:string,answer:Answer,id:number}
let memory:Turn[]=[]
let serial=0
const labels={mail:'Email Aryan',github:'GitHub',linkedin:'LinkedIn',about:'About Aryan',work:'Projects',experience:'Experience',summary:'R\u00e9sum\u00e9',contact:'Contact',ignite:'Ignite reactor'}

function Signal(){
  return <span className="jarSignal" aria-hidden="true">{[4,9,17,8,22,31,19,10,14,24,16,6,10,4].map((n,i)=>
    <i key={i} style={{height:n,animationDelay:-(i*.32)+'s'}}/>)}</span>
}
export function Jarvis({openProject,go,summary}:Props){
  const [turns,setTurns]=useState(memory)
  const task=useRef<AbortController|null>(null)
  const [waiting,pending]=useState('')
  useEffect(()=>()=>task.current?.abort(),[])
  const [draft,setDraft]=useState('')
  const log=useRef<HTMLDivElement>(null), field=useRef<HTMLInputElement>(null)
  const reduced=useReducedMotion()
  const end=()=>{if(log.current)log.current.scrollTop=log.current.scrollHeight}
  useLayoutEffect(end,[turns,waiting])
  useEffect(()=>{
    if(matchMedia('(pointer:fine)').matches)field.current?.focus({preventScroll:true})
    // A mobile keyboard can be shorter than the main layout viewport.
    const panel=field.current?.closest('dialog')
    const viewport=window.visualViewport
    function fit(){
      if(panel&&viewport){
        panel.style.setProperty('--chatHeight',viewport.height+'px')
        panel.style.setProperty('--chatBase',Math.max(0,innerHeight-viewport.offsetTop-viewport.height)+'px')
      }
      end()
    }
    fit()
    viewport?.addEventListener('resize',fit)
    return ()=>viewport?.removeEventListener('resize',fit)
  },[])
  async function send(message:string){
    const q=message.trim()
    if(!q||task.current)return
    let answer=reply(q,memory.map(turn=>turn.answer))
    setDraft('')
    if(answer.topic==='unknown'&&'LanguageModel' in window){
      const operation=new AbortController()
      task.current=operation
      pending(q)
      let timer=0
      const limit=new Promise<undefined>(resolve=>{timer=window.setTimeout(()=>resolve(undefined),4400)})
      const result=await Promise.race([limit,findLocalAnswer(q,memory.at(-1)?.answer.topic||'',operation.signal).catch(()=>undefined)])
      window.clearTimeout(timer)
      if(operation.signal.aborted)return
      operation.abort()
      task.current=null
      pending('')
      if(result)answer=result
    }
    memory=[...memory.slice(-23),{q,answer,id:++serial}]
    setTurns(memory)
    if(matchMedia('(pointer:fine)').matches)field.current?.focus({preventScroll:true})
  }
  return <div className="jarChat">
    <div className="jarMeta">
      <Signal/><span>Local guide <i/> Private to this tab</span>
      {turns.length>0&&<button aria-label="Clear chat" title="Clear chat" onClick={()=>{
        task.current?.abort();task.current=null;pending('');memory=[];setTurns(memory);setDraft('');field.current?.focus({preventScroll:true})
      }}><RotateCcw size={16}/></button>}
    </div>
    <div ref={log} className="jarLog" role="log" aria-label="Conversation with JARVIS" aria-live="polite">
      <p className="jarHello">I keep the reactor running and Aryan humble. Ask about his work, or put that second part to the test.</p>
      {turns.map(({q,answer,id})=><div key={id} className="jarPair">
        <p className="jarQuery"><span className="sr">You asked </span>{q}</p>
        <motion.div initial={reduced?false:{opacity:0,y:7}} animate={{opacity:1,y:0}} transition={{duration:.23}}>
          <p><span className="sr">JARVIS replied </span>{answer.text}</p>
          {answer.actions&&<div className="jarActions">{answer.actions.map(action=>{
            const arrow=<ArrowUpRight size={15} aria-hidden="true"/>
            if(typeof action==='number')return <button key={action} onClick={()=>openProject(action)}>{projects[action].name}{arrow}</button>
            if(action==='github'||action==='mail'||action==='linkedin')
              return <a key={action} href={links[action]} target="_blank" rel="noreferrer">{labels[action]}{arrow}</a>
            return <button key={action} onClick={action==='summary'?summary:()=>go(action)}>{labels[action]}{arrow}</button>
          })}</div>}
        </motion.div>
      </div>)}
      {waiting&&<><p className="jarQuery">{waiting}</p><p role="status">Checking the portfolio…</p></>}
    </div>
    <div className="jarPrompts">{['About Aryan','Fun fact','Roast him'].map(q=>
      <button disabled={!!waiting} key={q} onClick={()=>send(q)}>{q}</button>)}</div>
    <form onSubmit={e=>{e.preventDefault();send(draft)}}>
      <input ref={field} type="text" autoComplete="off" maxLength={360} enterKeyHint="send"
        aria-label="Ask JARVIS about Aryan" placeholder="Ask about Aryan..." value={draft} onChange={e=>setDraft(e.target.value)}/>
      <button type="submit" disabled={!draft.trim()||!!waiting} aria-label="Send question"><ArrowUp size={20}/></button>
    </form>
  </div>
}
