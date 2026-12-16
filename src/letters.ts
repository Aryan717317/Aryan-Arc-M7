import {signature} from './signature'

const clamp=(v:number)=>Math.max(0,Math.min(1,v))
function smooth(a:number,b:number,v:number){
  const t=clamp((v-a)/(b-a))
  return t*t*(3-2*t)
}
type Trace={x:number,y:number,at:number}
type Grain={x:number,y:number,a:number,r:number,slot:number,delay:number,u:number,v:number,size:number,cos:number,sin:number}

const opacityLevels=8
const ringLines=[[1,.8,1,6],[.935,1.2,36,9],[.59,.75,18,3],[.42,2,4,2],[.26,.9,24,2]]

// Paint the paths and headline once at display resolution. Sample the same alpha
// mask into a stable point cloud so reversing the scroll restores every stroke.
export function startLetters(scene:HTMLElement){
  const layer=scene.querySelector<HTMLCanvasElement>('.lettering')!
  const ink=layer.getContext('2d')!
  const plate=document.createElement('canvas')
  const type=plate.getContext('2d',{willReadFrequently:true})!
  const wash=document.createElement('canvas')
  wash.className='wash'
  wash.setAttribute('aria-hidden','true')
  layer.before(wash)
  const violet=wash.getContext('2d')!
  const heading=scene.querySelector('h1')!
  const points:Grain[]=[],trace:Trace[]=[]
  let hoverActive=false
  const tau=2*Math.PI
  let w=0,h=0,s=1,brush=70,painted=false,redraw=true,disabled=false
  let mouse:Trace|undefined,inside=false,last=0,key='',seed=92
  const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
  function measure(width:number,height:number,mobile:boolean,off:boolean){
    const id=[width,height,devicePixelRatio,off,document.fonts.status,document.fonts.check('800 72px Barlow')].join('/')
    if(id===key)return
    key=id;w=width;h=height;disabled=off
    mouse=undefined;trace.length=points.length=0
    heading.classList.remove('inkReady')
    layer.hidden=wash.hidden=disabled
    if(off)return
    seed=92
    // The animated layer doesn't need a full high DPI framebuffer.
    s=Math.min(devicePixelRatio,1.25,Math.sqrt(1450000/(w*h)))
    plate.width=layer.width=Math.round(w*s)
    plate.height=layer.height=Math.round(h*s)
    wash.width=Math.ceil(w/3);wash.height=Math.ceil(h/3)
    violet.setTransform(1/3,0,0,1/3,0,0)
    brush=Math.min(60,Math.max(26,Math.min(w,h)*.052))
    for(const c of [ink,type])c.setTransform(s,0,0,s,0,0)
    type.strokeStyle='#fffdf5'
    type.lineJoin='round';type.lineCap='round'
    // Keep both the lettering and its hit area outside the face.
    const unit=mobile?Math.min(w*.101,h*.059):Math.min(h*.091,w*.071)
    const top=mobile?h*.155:h*.217
    const left=(mobile?w*.091:w*.184)-unit/2
    type.save()
    type.translate(left,top)
    type.scale(unit/100,unit/100)
    type.lineWidth=mobile?3:2.45
    type.fillStyle='rgba(255,210,160,.115)'
    for(const [i,path] of [signature[0],signature[1],signature[2],signature[0],signature[3]].entries()){
      type.save()
      if(i===2){type.translate(0,208);type.rotate(.038)}
      if(i===3){type.translate(0,318);type.rotate(-.062)}
      const glyph=new Path2D(path)
      type.fill(glyph);type.stroke(glyph);type.restore()
    }
    type.restore()
    const bounds=scene.getBoundingClientRect()
    const ranges=[[left,top,unit*1.05,unit*5.2]]
    for(const line of heading.querySelectorAll('span')){
      const box=line.getBoundingClientRect(),style=getComputedStyle(line)
      const x=box.left-bounds.left,y=box.top-bounds.top
      const size=parseFloat(style.fontSize)
      type.font=style.fontWeight+' '+size+'px '+style.fontFamily
      type.letterSpacing=style.letterSpacing
      const str=line.textContent!,m=type.measureText(str)
      const baseline=y+box.height*.5+(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2
      const weight=Math.max(1.35,size*.027)
      const stretch=mobile?1.15:Math.min(1.17,(w*.963-x)/m.width)
      type.save();type.translate(x,0);type.scale(stretch,1);type.translate(-x,0)
      const glass=type.createLinearGradient(x,y,x,y+box.height)
      const outline=line===heading.lastElementChild
      glass.addColorStop(0,outline?'#ffefe254':'#fffef9')
      glass.addColorStop(.5,outline?'#ffefe21a':'#fff9ec')
      glass.addColorStop(1,outline?'#ffefe209':'#e4d1c4')
      type.fillStyle=glass
      type.lineJoin='round'
      type.lineWidth=weight
      type.fillText(str,x,baseline)
      if(outline)type.strokeText(str,x,baseline)
      type.restore()
      ranges.push([x-4,y-1,box.width*stretch+9,box.height+2])
    }
    for(const [x,y,width,height] of ranges){
      const l=Math.max(0,Math.floor(x*s)),t=Math.max(0,Math.floor(y*s))
      const cols=Math.min(Math.ceil(width*s),plate.width-l),rows=Math.min(Math.ceil(height*s),plate.height-t)
      if(cols<=0||rows<=0)continue
      const pixels=type.getImageData(l,t,cols,rows).data
      // Jittered sampling removes visible lattices when the letters separate.
      const step=(mobile?2.35:Math.max(2.65,Math.min(w,h)/345))*s
      for(let j=0;j<rows;j+=step)for(let k=0;k<cols;k+=step){
        const px=Math.floor(k+random()*step),py=Math.floor(j+random()*step)
        if(px>=cols||py>=rows)continue
        const alpha=pixels[(py*cols+px)*4+3]
        if(alpha<55||alpha<random()*250)continue
        const a=random()*tau,r=random(),ring=random()
        // Ten copper segments, concentric rails, an inner lens.
        let slot=ring<.3?.93:ring<.49?.57:ring<.63?.33:ring<.86?.64+random()*.24:random()*.2
        const angle=ring>=.63&&ring<.86?Math.round(a*10/tau)*tau/10+(random()-.5)*.25:a
        slot+=(random()-.5)*.023
        points.push({x:(l+px)/s,y:(t+py)/s,a:angle,r,slot,delay:random()*.48+.52*(1-y/h),u:random()-.5,v:random()-.5,size:.65+random()*.95,cos:Math.cos(angle),sin:Math.sin(angle)})
      }
    }
    const limit=mobile?1400:2600
    if(points.length>limit){
      const stride=points.length/limit
      for(let i=0;i<limit;i++)points[i]=points[Math.floor(i*stride)]
      points.length=limit
    }
    if(points.length)heading.classList.add('inkReady')
    redraw=true
  }
  function pointer(e:PointerEvent){
    if(disabled||!inside||document.querySelector('dialog[open]')||e.target instanceof Element&&e.target.closest('#pixel'))return
    const x=e.clientX,y=e.clientY,at=performance.now()
    if(mouse&&Math.hypot(x-mouse.x,y-mouse.y)<1)return
    const from=mouse||{x,y,at},n=Math.min(12,Math.ceil(Math.hypot(x-from.x,y-from.y)/(brush*.42)))
    for(let i=1;i<n;i++)trace.push({x:from.x+(x-from.x)*i/n,y:from.y+(y-from.y)*i/n,at})
    mouse={x,y,at};trace.push(mouse)
    if(trace.length>18)trace.splice(0,trace.length-18)
    if(e.pointerType==='touch')mouse=undefined
    redraw=true
  }
  function leave(){mouse=undefined;redraw=true}
  addEventListener('pointermove',pointer,{passive:true})
  addEventListener('pointerdown',pointer,{passive:true})
  addEventListener('pointerout',e=>{if(!e.relatedTarget)leave()})
  addEventListener('blur',leave)
  addEventListener('arcchange',()=>{if(document.querySelector('dialog[open]'))leave()})
  function draw(now:number,progress:number,cx:number,cy:number,diam:number,dirty:boolean){
    inside=progress<.07
    if(disabled||!points.length)return
    if(progress>=.8){
      if(painted){layer.hidden=wash.hidden=true;painted=false;leave();trace.length=0}
      return
    }
    if(!dirty&&!redraw&&painted){
      if(!trace.length&&progress<=.24&&(!mouse||!hoverActive))return
    }
    if(!dirty&&painted&&!redraw&&now-last<30)return
    layer.hidden=false
    last=now;redraw=false;painted=true;hoverActive=false
    ink.clearRect(0,0,w,h)
    if(!inside)mouse=undefined
    while(trace.length&&now-trace[0].at>610)trace.shift()
    const field=trace.map(p=>({x:p.x,y:p.y,k:1-smooth(45,610,now-p.at)}))
    if(mouse)field.push({x:mouse.x,y:mouse.y,k:1})
    const glow=field.length>0&&inside&&document.documentElement.classList.contains('arc-mouse')
    wash.hidden=!glow
    if(glow)violet.clearRect(0,0,w,h)
    const lift=smooth(.013,.115,progress),dye=smooth(.095,.4,progress)
    const forge=smooth(.36,.625,progress)
    const radius=diam*.49*(1.24-.24*forge)
    if(lift<1){
      ink.globalAlpha=1-lift
      ink.drawImage(plate,0,0,w,h)
      ink.globalAlpha=1
      ink.globalCompositeOperation='destination-out'
      for(const q of field){
        const b=brush*q.k
        if(b<1)continue
        const cut=ink.createRadialGradient(q.x,q.y,0,q.x,q.y,b)
        cut.addColorStop(0,'black');cut.addColorStop(.58,'black');cut.addColorStop(1,'transparent')
        ink.fillStyle=cut;ink.fillRect(q.x-b,q.y-b,b*2,b*2)
        if(glow&&q===field[field.length-1]){
          const grad=violet.createRadialGradient(q.x,q.y,0,q.x,q.y,b*1.08)
          grad.addColorStop(0,'#60faff5a');grad.addColorStop(.43,'#6b73ff2a');grad.addColorStop(1,'#2e00bb00')
          violet.fillStyle=grad;violet.fillRect(q.x-b*1.1,q.y-b*1.1,b*2.2,b*2.2)
        }
      }
      ink.globalCompositeOperation='source-over'
      if(!lift&&!field.length)return
    }
    const alpha=1-smooth(.57,.8,progress)
    if(progress>.24){
      const aura=ink.createRadialGradient(cx,cy,0,cx,cy,radius*1.41)
      aura.addColorStop(0,'#92ffff12');aura.addColorStop(.6,'#0feaff47');aura.addColorStop(1,'#007dff00')
      ink.globalAlpha=alpha*smooth(.24,.36,progress)
      ink.fillStyle=aura;ink.fillRect(cx-radius*1.5,cy-radius*1.5,radius*3,radius*3)
    }
    if(progress>.295){
      ink.save()
      ink.translate(cx,cy)
      ink.globalAlpha=alpha*smooth(.295,.47,progress)
      ink.rotate(now*.00031)
      ink.strokeStyle='#7afaff'
      for(const [factor,line,mark,space] of ringLines){
        ink.rotate(-now*.00018)
        ink.lineWidth=line
        ink.setLineDash([mark,space])
        ink.beginPath();ink.arc(0,0,radius*factor,0,tau);ink.stroke()
      }
      ink.restore()
    }
    const beam=ink.createLinearGradient(0,cy-radius*1.33,0,cy+radius*1.33)
    beam.addColorStop(0,'#f8fdff');beam.addColorStop(.28,'#61ebff');beam.addColorStop(.67,'#b8ffff');beam.addColorStop(1,'#159eff')
    ink.fillStyle=dye>.58?beam:'#fff6de'
    const base=Math.max(.77,Math.min(1.72,h/666))
    const swirl=now*.00039
    // Group the grains by opacity so the canvas rasterizes a few paths
    // instead of compositing a separate draw call for every spark.
    const paths=Array.from({length:opacityLevels},()=>new Path2D())
    for(const p of points){
      let x=p.x,y=p.y,bump=0
      if(field.length&&lift<1){
        for(let j=field.length-1;j>=0;j--){
          const q=field[j],dx=x-q.x,dy=y-q.y,rr=brush*q.k
          if(rr<.01||Math.abs(dx)>rr||Math.abs(dy)>rr)continue
          bump=Math.max(bump,q.k*(1-smooth(.23,1,Math.sqrt(dx*dx+dy*dy)/rr)))
          if(bump>.98)break
        }
      }
      if(!lift&&bump<.005)continue
      if(bump){
        hoverActive=true
        const spin=p.a+now*.0034+p.r*2
        const kick=bump*brush*(.12+.91*p.r)
        x+=Math.sin(spin)*kick
        y+=Math.cos(spin)*kick*.77-kick*.43
      }
      let jet=0
      if(lift){
        // Peel from the baseline upwards. Each particle follows one of three
        // curved paths before locking into the exact radius of its own ring.
        const fly=smooth(.012+.155*p.delay,.34+.146*p.delay,progress)
        jet=4*fly*(1-fly)
        const hand=p.x<w*.5?-1:1
        const settled=fly===1&&forge===1
        const angle=settled?p.a:p.a+(1-fly)*hand*2.4+(1-forge)*.35*Math.sin(swirl+p.r*2)
        const band=p.slot>.8?1:p.slot>.4?.64:.3
        const radiusAtTime=radius*(band+(p.slot-band)*forge+p.u*.17*(1-forge))
        const tx=cx+(settled?p.cos:Math.cos(angle))*radiusAtTime
        const ty=cy+(settled?p.sin:Math.sin(angle))*radiusAtTime
        const dx=tx-x,dy=ty-y
        const bend=(Math.floor(p.r*3)-1)*.18+.18
        x+=fly*dx+jet*(hand*dy*bend+p.u*h*.067)
        y+=fly*dy+jet*(-hand*dx*bend+p.v*h*.071)
        x+=lift*(1-fly)*p.u*12;y+=lift*(1-fly)*p.v*12
      }
      const brightness=Math.max(lift,bump)*(.75+p.v*.47)*(1-.32*jet)
      const d=p.size*base*(1+.12*dye+.14*bump)
      paths[Math.min(opacityLevels-1,Math.floor(brightness*opacityLevels))].rect(x,y,d,d)
      if((jet>.04||bump>.08)&&p.r>.93){
        const halo=paths[Math.floor(brightness*.31*opacityLevels)]
        halo.rect(x-d,y-d,d*3,d*3)
        halo.rect(x-2*d,y,d*5,.72)
      }
    }
    paths.forEach((path,i)=>{
      ink.globalAlpha=alpha*(i+.5)/opacityLevels
      ink.fill(path)
    })
    ink.globalAlpha=1
  }
  return {measure,draw}
}
