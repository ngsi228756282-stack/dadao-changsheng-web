'use strict';
// Presentation clock only. Rendering never consumes simulation RNG.
const Atmosphere=(()=>{
  const canvas=document.getElementById('weather'),ctx=canvas.getContext('2d');
  const media=matchMedia('(prefers-reduced-motion: reduce)');
  const palette={cult:'#fff1b4',battle:'#f8c273',items:'#83ffdf',home:'#c5ffc0',hall:'#ffa35c',sect:'#fff3c1',trip:'#aec6ff',tao:'#ccc1ff',realm:'#ffe0a3'};
  let current='',count=0,scale=1,step=33,frame=0,last=0,quality=0,moving=false,inView=true;
  function resize(){
    const r=canvas.parentElement.getBoundingClientRect();
    canvas.width=Math.min(2048,Math.round(r.width*scale));canvas.height=Math.min(1440,Math.round(r.height*scale));
  }
  function draw(t){
    frame=requestAnimationFrame(draw);if(t-last<step-.6)return;
    last=t-(t-last)%step;
    const w=canvas.width,h=canvas.height;ctx.clearRect(0,0,w,h);ctx.fillStyle=palette[current];
    const scene=canvas.parentElement.dataset;
    if(current==='battle'||current==='cult'||current==='realm'){
      const rain=current==='battle'&&['3','5'].includes(scene.zone),snow=current==='battle'&&scene.zone==='1'||scene.season==='3';
      ctx.fillStyle=rain?'#c8e8ff':snow?'#fff':scene.season==='2'?'#ffb472':'#a2cf9e';
      for(let i=0;i<count;i++){
        const f=(i*.712+t*(rain?.001:.000085))%1,dx=rain?-110*f:48*Math.sin(f*7+i);
        ctx.globalAlpha=.56;ctx.beginPath();ctx.ellipse((w*(i*.414%1)+dx+w)%w,h*f,(rain?12:snow?2:5)*scale,(rain?.52:1.7)*scale,rain?1.73:i+f*9,0,Math.PI*2);ctx.fill();
      }
      ctx.fillStyle=palette[current];
    }
    for(let i=0;i<count;i++){
      const f=(t*.00004*(1+i%4*.45)+i*.618)%1;
      const x=w*((i*.382+.04*Math.sin(t*.00034+i)+1)%1),y=h*(1-f);
      ctx.globalAlpha=.72*Math.sin(f*Math.PI);const a=scale*(i%3+1)*.52;
      ctx.fillRect(x,y,a,a*(current==='tao'?5:1));
      if(quality===3&&i%5===0){ctx.globalAlpha*=.32;ctx.fillRect(x-3*a,y,7*a,.6*a);ctx.fillRect(x,y-3*a,.6*a,7*a);}
    }
  }
  function run(){
    cancelAnimationFrame(frame);frame=0;
    const on=!!(ctx&&moving&&count&&palette[current]&&inView&&!media.matches&&!document.hidden);
    canvas.hidden=!on;if(on){resize();last=performance.now();frame=requestAnimationFrame(draw);}
  }
  function configure(p){quality=p.quality;moving=p.animation;count=[0,9,23,42][quality]||0;scale=Math.min(devicePixelRatio,quality===3?2:1.25);step=1000/(p.fps===60?60:30);document.body.dataset.quality=quality;run();}
  function view(v){current=v;run();}
  new ResizeObserver(()=>{if(frame)resize();}).observe(canvas.parentElement);
  new IntersectionObserver(([entry])=>{inView=entry.isIntersecting;canvas.parentElement.classList.toggle('offstage',!inView);run();}).observe(canvas.parentElement);
  document.addEventListener('visibilitychange',run);media.addEventListener('change',run);
  window.addEventListener('load',()=>document.getElementById('opening').remove(),{once:true});
  return {configure,view};
})();