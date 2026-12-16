import { email, experience, github, projects } from './projects'

type Action = number | 'about' | 'work' | 'experience' | 'summary' | 'contact' | 'mail' | 'github' | 'linkedin' | 'ignite'
export type Answer = { text:string, actions?:Action[], topic?:string }
export const links = {
  mail: 'mailto:' + email,
  github,
  linkedin:'https://www.linkedin.com/in/aryan-bharat-kumar/'
}

const facts:Answer[] = [
  { text:"Aryan's sidekick has 12 poses. Drag Pixel Aryan onto the glowing reactor and watch what happens.",actions:['ignite'] },
  { text:"Atlas checks a quote against the original passage. Swap one word in the demo and see if it catches you.",actions:[0] },
  { text:"Foresight lets you change the alert threshold. The same readings can look routine or set off an alarm, depending on where you draw the line.",actions:[2] },
  { text:"The coding demo has a bug on purpose. Its add function subtracts. Approve the plan to see the failed tests and repair it.",actions:[1] },
  { text:"You can disconnect Halo Link halfway through the transfer demo. Reconnect and it picks up at the last saved position.",actions:[3] },
  { text:"At Konect U, Aryan turned roughly 100,000 documents into a graph you could search, with links back to the source.",actions:['experience'] }
]
const roasts:Answer[] = [
  { text:"Aryan built a whole reactor to power a page that would have worked as a PDF. The PDF is here too.",actions:['summary'] },
  { text:"Aryan gave his tiny digital twin 12 poses. The full-size version has been holding the same pose since you opened this tab." },
  { text:"Atlas checks every quote against its source. Imagine trying to tell Aryan a story that starts with \u201cI heard somewhere\u2026\u201d",actions:[0] },
  { text:"Aryan built an agent to fix failing tests. In the demo, the bug is subtraction. A truly heroic use of Docker.",actions:[1] },
  { text:"Aryan built an entire monitoring system called Foresight. Yet here I am, explaining what happens when you click a glowing circle.",actions:[2] },
  { text:"Aryan made his headline disintegrate when you try to point at it. Finally, a developer who found a way to dodge feedback." }
]
const answers:Record<string,Answer> = {
  bio:{text:"Aryan Bharat Kumar is an AI and software engineer from Dehradun, India. He likes tools you can check for yourself, from answers with citations to coding agents that show their failed tests.",actions:['about','summary']},
  hometown:{text:"Aryan is from Dehradun, India. He studied computer science at Chandigarh University.",actions:['about']},
  education:{text:"Aryan studied Computer Science and Engineering at Chandigarh University, graduating in 2026 with honours in AI and machine learning.",actions:['summary']},
  skills:{text:"Aryan works with Python, FastAPI and SQLite for retrieval, LangGraph and Docker for coding agents, and PyTorch, Kafka and Kubernetes for monitoring. He also built a file transfer app in Go.",actions:['about','work']},
  work:{text:"Try Atlas for source-checked answers, Agentic Coding System for test-driven repairs, Foresight for anomaly detection, or Halo Link for device-to-device file transfers. Each has an interactive demo.",actions:[0,1,2,3]},
  pitch:{text:"I'd start with Atlas. Ask for an answer, then check the quote against the source. Aryan brought that same focus on traceability to a knowledge graph of about 100,000 documents at Konect U.",actions:[0,'experience']},
  experience:{text:experience.map(([org,role,date])=>org+' \u00b7 '+role+' ('+date+')').join('\n'),actions:['experience']},
  summary:{text:"Here's the short version of Aryan's experience and projects. You can download his full PDF from there.",actions:['summary']},
  contact:{text:"Reach Aryan at "+email+". For a role or collaboration, send a short note about the team and what you're building.",actions:['mail','linkedin']},
  availability:{text:"I can't confirm his current availability. The quickest way to check is to email Aryan at "+email+'.',actions:['mail']},
  github:{text:"Aryan's GitHub handle is @Aryan717317. Each project demo also links to its source.",actions:['github','work']},
  linkedin:{text:"Here's Aryan's LinkedIn profile. You can also reach him by email.",actions:['linkedin','mail']},
  core:{text:"Scroll down until the letters gather on Aryan's chest. Tap the reactor to send a pulse, or drag it to change the angle. You can even drop Pixel Aryan onto it.",actions:['ignite']},
  jarvis:{text:"I'm JARVIS, a local guide to Aryan's portfolio. I look up answers in his projects, experience and education. This chat stays in memory until you reload or clear it.",actions:['work','summary']},
  greeting:{text:"Hey! Would you like a tour of Aryan's projects, the short version of his work history, or a roast?",actions:['work','experience']}
}
const questions:Record<string,string[]> = {
  bio:['about aryan','introduce yourself who is aryan bharat kumar','who is he','what does he do','name profile bio background overview tell me about him'],
  hometown:['where is he from','hometown location city based live india dehradun'],
  education:['where did he study','studies studying studied','education college degree university course graduation graduated school honours academic qualification'],
  skills:['technical skills tech stack','languages tools frameworks technologies strengths expertise programming skills','what does he know'],
  work:['projects','show work portfolio project list demos','what did he build','creations made developed built apps'],
  pitch:['why hire aryan','best strongest flagship top project','recommend highlight highlights impressive standout'],
  experience:['experience','where did he work','past jobs companies career internship intern positions roles employers professional timeline'],
  summary:['resume cv download pdf','see his resume'],
  contact:['hire','contact reach him email address mail get in touch connect collaborate book interview message'],
  availability:['available availability looking hiring open to work joining current job employed working now'],
  github:['github repo repositories git source code'],
  linkedin:['linkedin linked profile'],
  core:['arc reactor core animation how interact','pixel avatar companion pet drag play character'],
  jarvis:['who are you','what can you do','jarvis assistant ai privacy memory chat offline how do you work'],
  greeting:['hello hi hey greetings namaste howdy']
}
projects.forEach((p,i)=>{
  const id='p'+i
  questions[id]=[p.name,p.tech.join(' '),p.summary,
    ['rag atlas retrieval augmented generation pdf papers citations videos quote source multi modal multimodal',
     'agent agentic coding bugs tests repair automation langgraph',
     'foresight anomaly detection metrics monitoring time series lstm kafka alerts telemetry',
     'halo link file transfer qr wifi devices sharing go wails'][i]]
  answers[id]={text:p.name+' \u2014 '+p.summary+' Built with '+p.tech.join(', ')+'.',actions:[i]}
})
experience.forEach(([org,role,date,story],i)=>{
  const id='e'+i
  questions[id]=[org,story,['parsewave razorpay webhooks checkout payments','konect connect u knowledge graph documents vector','riyadh furniture factory rff nextjs storefront'][i]]
  answers[id]={text:org+' \u00b7 '+role+' ('+date+')\n'+story.replace(/^I /,'Aryan ').replace(/\. I /g,'. He '),actions:['experience']}
})

// Tiny local retrieval index. Multiple phrasings share an answer, so short
// questions aren't penalized for matching just one part of a longer passage.
const normalize=(input:string)=>input.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')
  .replace(/['\u2019]s\b/g,'').replace(/[^a-z0-9]+/g,' ').trim()
const fillers=new Set('i a an the him his he she me my is did can does are was do you your in at on for and of please tell give show explain this that with what to how any about has from aryan more where'.split(' '))
function tokens(line:string){
  return normalize(line).split(' ').filter(word=>word&&!fillers.has(word))
    .map(word=>word.replace(/(project|internship|skill|role|fact|job|demo|language|tool)s$/,'$1'))
}
const docs=Object.entries(questions).flatMap(([topic,samples])=>samples.map(sample=>({topic,terms:tokens(sample)})))
const df=new Map<string,number>()
for(const {terms} of docs) for(const t of new Set(terms))df.set(t,(df.get(t)||0)+1)
function vector(terms:string[]){
  const v=new Map<string,number>()
  let length=0
  for(const term of terms) v.set(term,(v.get(term)||0)+1)
  for(const [term,n] of v){
    const weight=(1+Math.log(n))*Math.log(1+docs.length/(df.get(term)||1))
    v.set(term,weight)
    length+=weight*weight
  }
  for(const [term,n] of v)v.set(term,n/Math.sqrt(length))
  return v
}
const index=docs.map(d=>({topic:d.topic,v:vector(d.terms)}))
function closest(q:string){
  const query=vector(tokens(q))
  let best=.254,result=''
  const known=Array.from(query.keys()).filter(t=>df.has(t)).length
  if(known<query.size/3)return ''
  for(const {topic,v} of index){
    let score=0
    for(const [term,value] of query)score+=value*(v.get(term)||0)
    if(score>best){best=score;result=topic}
  }
  return result
}
const named=[/\b(atlas|rag|multimodal)\b/,/\b(agentic coding|coding (system|agent)|langgraph)\b/,/\bfore ?sight\b/,/\bhalo( ?link)?\b/,/\b(parse ?wave|razorpay)\b/,/\b(konect|connect u|knowledge graph)\b/,/\b(riyadh|furniture|rff)\b/]
function rotation(deck:Answer[],history:Answer[]){
  const seen=history.slice(1-deck.length)
  const pool=deck.filter(card=>!seen.some(a=>a.text===card.text))
  return pool[Math.floor(Math.random()*pool.length)]
}
export function reply(input:string,history:Answer[]=[]):Answer {
  const q=normalize(input)
  const prior=history.at(-1)?.topic||''
  const another=/^(again|next|another|one more|more|another one|tell me more|go on|more please)$/.test(q)
  const namedIndex=named.findIndex(re=>re.test(q))
  const entity=namedIndex<0?'':namedIndex<4?'p'+namedIndex:'e'+(namedIndex-4)
  if(/\b(roasts?|jokes?|burn|tease|make fun)\b/.test(q)||(another&&prior==='roast'))
    return {...rotation(roasts,history),topic:'roast'}
  if(/\b(fun ?facts?|fact|surprise|trivia|interesting|something cool)\b/.test(q)||(another&&prior==='fact'))
    return {...rotation(facts,history),topic:'fact'}
  if(/\b(thanks?|thank you|cheers)\b/.test(q)&&q.length<20)return {text:"Anytime. I'll be here keeping the lights on."}
  if(/\b(age|birthday|phone|mobile number|salary|address of|private|password|cgpa|marks|favorite|favourite|hobbies)\b/.test(q))
    return {text:"I don't have that in Aryan's public portfolio. You can ask him directly.",actions:['contact']}
  let topic=entity
  if(!topic){
    if(/\b(who are you|what can you do|what do you do|how are you built|how do you work|help)\b/.test(q)||/^(hello |hi |hey )?jarvis$/.test(q))topic='jarvis'
    else if(/^how are you/.test(q))topic='greeting'
    else if(/^(ai|ml|ai ml|machine learning)$/.test(q))topic='skills'
    else if(/^(aryan|who is (he|aryan.*)|what does (he|aryan) do|.*about (him|aryan|yourself)|introduce (him|yourself|aryan))$/.test(q))topic='bio'
    else if(/\b(where (is )?(he|aryan) from|where (does )?(he|aryan) live)\b/.test(q))topic='hometown'
    else if(/\b(what is (his|aryan )?name|tell me about aryan bharat kumar)\b/.test(q))topic='bio'
    else if(/\b(e ?mail|contact|reach him|reach aryan|touch with)\b/.test(q))topic='contact'
    else if(/\b(education|university|college|alma mater|degree|studied|graduat(ed|ion|e))\b/.test(q))topic='education'
    else if(/\b(resume|cv)\b/.test(q))topic='summary'
    else if(/\b(available|availability|open to|joining)\b/.test(q))topic='availability'
    else if(/\b(why (should (we|i) )?hire|recommend|best|standout|flagship)\b/.test(q)&&/\b(hire|projects?|work|one)\b/.test(q))topic='pitch'
    else if(/\b(who (has he|did he) work for|employers|career|work history|places he worked)\b/.test(q))topic='experience'
    else if(/\b(intern(ed|ships?)?|experience|companies|where .*work(ed)?)\b/.test(q))topic='experience'
    else if(/\b(projects|what has he built|his work|what has aryan built)\b/.test(q))topic='work'
    else if(/^p\d$/.test(prior)&&(another||/\b(that project|how does (that|it) work|built with|tech stack|steps|how it works|demo|tools used|its code|explain it)\b/.test(q)))topic=prior
    else if(another&&/^e\d$/.test(prior))topic='e'+((Number(prior[1])+1)%experience.length)
    else if(another&&prior==='work')topic='p0'
    else if(another&&prior==='experience')topic='e0'
    else if(another&&prior==='bio')topic='pitch'
    else if(another&&prior==='skills')topic='work'
    else if(/\bcan (he|aryan) (build|make|create)\b/.test(q))
      return {text:"I can show you what he's built so far. For a new project, ask Aryan directly.",actions:['work','contact']}
    else topic=closest(q.replace(/\bjarvis\b/g,''))
  }
  if(/^p\d$/.test(topic)){
    const i=Number(topic.slice(1)), project=projects[i]
    if(/\b(source code|repo|github)\b/.test(q))
      return {topic,text:"Open the "+project.name+" walkthrough and choose View source for its GitHub repository.",actions:[i]}
    if(/\b(stack|technologies|tech|tools|built with|languages?)\b/.test(q))
      return {topic,text:project.name+' uses '+project.tech.slice(0,-1).join(', ')+' and '+project.tech.at(-1)+'.',actions:[i]}
    if(another||/\b(how|steps|details|explain|works|more)\b/.test(q))
      return {topic,text:project.name+'\n'+project.steps.map(([step,line])=>step+' \u00b7 '+line).join('\n'),actions:[i]}
  }
  return answers[topic]?{...answers[topic],topic}:{topic:'unknown',text:"I couldn't match that to Aryan's portfolio. Try asking about an internship, a specific project or how to contact him.",actions:['work','experience']}
}

export const answerCards:Readonly<Record<string,Answer>>=answers
