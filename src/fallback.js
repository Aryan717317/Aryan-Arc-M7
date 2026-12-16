// Compose the core from sprites rasterized once at the canvas resolution.
export function makeReactor(canvas) {
  const size=512,center=size/2,scale=size/400;
  canvas.width=canvas.height=size;
  const tau = Math.PI*2, c=canvas.getContext('2d');
  let g;
  function layer(draw){
    const surface=document.createElement('canvas');
    surface.width=surface.height=size;
    g=surface.getContext('2d');g.translate(center,center);g.scale(scale,scale);draw();
    return surface;
  }
  function circle(r,fill,stroke,width=1){
    g.beginPath();g.arc(0,0,r,0,tau);
    if(fill){g.fillStyle=fill;g.fill()}
    if(stroke){g.strokeStyle=stroke;g.lineWidth=width;g.stroke()}
  }
  function paint(gradient,colors){
    colors.forEach((color,i)=>gradient.addColorStop(i/(colors.length-1),color));return gradient;
  }
  function gradient(r,...colors){return paint(g.createRadialGradient(0,0,0,0,0,r),colors)}
  function metal(){
    const swatch=['#233246','#748c9c','#effaff','#4f687b','#192435','#637d91','#f1fbff','#36445a','#152436'];
    return paint(g.createLinearGradient(-120,-156,120,156),swatch);
  }
  function repeat(n,draw){
    g.save();
    for(let i=0;i<n;i++){g.save();draw(i);g.restore();g.rotate(tau/n)}
    g.restore();
  }
  function box(x,y,w,h,r,color){
    g.fillStyle=color;g.beginPath();g.roundRect(x,y,w,h,r);g.fill()
  }
  const body=layer(()=>{
    circle(195,'#070a10','#677889',2);
    circle(190,metal());circle(184,'#0e1520','#000',2);
    repeat(120,i=>box(-1,-182,2,i%10?5:12,0,i%10?'#7995a7':'#fff'));
    circle(174,metal());circle(164,'#030912','#162633',3);
    circle(155,gradient(155,'#015c83','#2595bb','#062640'));
    circle(111,metal(),'#083848',3);
    circle(97,'#132335','#03070f',5);
    circle(79,'#06121c','#88b1c2',2);
  });
  const lamps=layer(()=>{
    g.shadowColor='#14dbff';g.shadowBlur=15;
    circle(134,null,'#5beeff',43);circle(134,null,'#edffff',29);
    circle(163,null,'#8fffff',3);circle(116,null,'#09ecff',4);
    circle(95,null,'#cbffff',3);
  });
  const coil=layer(()=>{
    box(-21,-171,42,65,5,'#030914');
    box(-18,-165,36,57,3,metal());
    const copper=paint(g.createLinearGradient(-17,0,17,0),['#281312','#ae4922','#ffcb89','#c46330','#622315','#fcac6e','#32100d']);
    for(let j=0;j<10;j++)box(-16,-160+4.7*j,32,3.8,1,copper);
    for(const y of [-169,-114]){
      box(-20,y,40,9,2,metal());
      for(const x of [-13,13]){box(x-2,y+2,4,4,2,'#061327')}
    }
    g.translate(0,-170);circle(7,'#17232e','#a6c7d6',1.4);circle(4,metal());box(-2,-.8,4,1.6,0,'#131a20')
  });
  const rotor=layer(()=>{
    repeat(48,i=>{
      box(-2,-91,4,10,1,i%4?'#6f96a7':'#affaff');
      if(!(i%4)) box(-4,-77,8,12,2,'#608ca5');
    });
    circle(69,null,metal(),6);
    repeat(3,()=>{
      g.beginPath();g.arc(0,0,61,.07,2.02);g.lineWidth=6;g.strokeStyle='#8fffff';g.stroke();
      g.fillStyle='#cbfcff';g.fillRect(-2,-76,4,21);
    });
  });
  const plasma=layer(()=>{
    circle(74,gradient(74,'#fff','#fff','#86ffff','#0cbbff00'));
    circle(51,gradient(51,'#fff','#fff','#fff','#a3ffff'),'white',2);
  });
  const halo=layer(()=>{
    circle(199,gradient(199,'#c9ffffbb','#4df9ff55','#00cfff00'))
  });
  function stamp(surface,angle=0,scale=1,alpha=1){
    c.save();c.rotate(angle);c.scale(scale,scale);c.globalAlpha=alpha;
    c.drawImage(surface,-center,-center);c.restore()
  }
  let last=0,boost=0,progress=0,active=false,frame=0;
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  function tick(time){
    frame=0;
    if(!active)return;
    if(time-last>=32||reduce.matches){
      last=time;
      const t=reduce.matches?0:time*.001;
      const pulse=Math.max(0,1-(time-boost)/1050)*(boost?1:0);
      const light=Math.min(1,Math.max(0,progress*3-1.65));
      c.setTransform(1,0,0,1,center,center);c.clearRect(-center,-center,size,size);
      stamp(body,progress*1.1);stamp(lamps,0,1,light);
      for(let i=0;i<10;i++){
        const f=Math.min(1,Math.max(0,progress*2.5-.08*i));
        c.save();c.rotate(i*tau/10+(1-f)*1.1);c.translate(0,-50*scale*(1-f));stamp(coil,0,1,f);c.restore()
      }
      stamp(rotor,t*.38+progress*3-pulse*2);
      stamp(plasma,0,1+.025*Math.sin(3*t)+.22*pulse,light);
      c.globalCompositeOperation='screen';
      stamp(halo,0,1,Math.min(1,light*(.36+Math.sin(t*3)*.075)+pulse*.85));
      c.globalCompositeOperation='source-over';
    }
    if(!reduce.matches)frame=requestAnimationFrame(tick);
  }
  return {
    update(p,on){
      progress=p;active=on;
      if(on&&!frame)frame=requestAnimationFrame(tick);
    },
    pulse(){boost=performance.now();if(!frame)frame=requestAnimationFrame(tick)}
  };
}
