'use strict';
// Locally composed pentatonic scores and short, bounded procedural voices.
const Score=(()=>{
  const themes={cult:[147,1640,'04267524'],battle:[165,680,'02427542'],sect:[131,1240,'47025764'],home:[147,1490,'02464720'],trip:[123,950,'40627520'],boss:[110,520,'00426542'],storm:[98,480,'04272460'],sky:[196,1280,'76424752'],hall:[165,1020,'02542460'],realm:[131,1160,'04675420']};
  themes.menu=[131,1920,'04765420'];
  const steps=[0,2,4,7,9,12,14,16];
  const effects={tap:[700,960,.09],hit:[145,50,.16],blade:[980,185,.28],cast:[360,820,.44],thunder:[93,31,.72],burn:[185,62,.43],poison:[252,144,.5],loot:[880,1320,.28],brew:[590,1180,.5],forge:[1200,780,.28],rise:[330,1320,.92],ascend:[440,1760,1.4],cycle:[660,110,.85],shadow:[145,100,.7],shield:[280,560,.3],heal:[510,750,.45]};
  let ctx,fx,bus,noise,loop,wind,windFilter,prefs={},scene='menu',track='',override='',muted=false,voices=0,beat=0,paused=false;
  const available=()=>!document.hidden&&!paused&&!muted;
  function unlock(){
    if(!window.AudioContext||!available()||(!prefs.sound&&!prefs.music&&!prefs.ambient))return;
    try{
      if(!ctx){
        ctx=new AudioContext();fx=ctx.createGain();fx.connect(ctx.destination);fx.gain.value=prefs.sound/100;
        noise=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate);const data=noise.getChannelData(0);
        let seed=119;for(let i=0;i<data.length;i++){seed=Math.imul(seed,16807)>>>0;data[i]=seed/2147483648-1;}
        wind=ctx.createGain();wind.gain.value=0;windFilter=ctx.createBiquadFilter();windFilter.type='lowpass';
        const air=ctx.createBufferSource();air.buffer=noise;air.loop=true;air.connect(windFilter);windFilter.connect(wind);wind.connect(ctx.destination);air.start();
      }
      if(ctx.state!=='running')ctx.resume().catch(()=>{});
      sync();
    }catch{stop();}
  }
  function voice(target,a,b,d,volume,type='sine',offset=0){
    if(voices>=20||!target)return;
    const g=ctx.createGain(),t=ctx.currentTime+offset,air=type==='air',v=air?ctx.createBufferSource():ctx.createOscillator();
    const tone=air?ctx.createBiquadFilter():v;
    if(air){v.buffer=noise;v.loop=true;tone.type='bandpass';tone.Q.value=.58;v.connect(tone);}else v.type=type;
    tone.frequency.setValueAtTime(a,t);tone.frequency.exponentialRampToValueAtTime(b,t+d);
    g.gain.setValueAtTime(.00001,t);g.gain.linearRampToValueAtTime(volume,t+Math.min(d*.22,.16));g.gain.exponentialRampToValueAtTime(.00001,t+d);
    tone.connect(g);g.connect(target);voices++;v.onended=()=>{voices--;v.disconnect();if(air)tone.disconnect();g.disconnect();};v.start(t);v.stop(t+d+.015);
  }
  function stop(){
    clearInterval(loop);loop=null;track='';if(!bus)return;
    const previous=bus;bus=null;previous.gain.setTargetAtTime(0,ctx.currentTime,.1);setTimeout(()=>previous.disconnect(),650);
  }
  function sync(){
    if(!ctx)return;
    fx.gain.setTargetAtTime(available()?prefs.sound/100:0,ctx.currentTime,.015);
    const next=override||scene;
    windFilter.frequency.setTargetAtTime(next==='home'?1650:next==='storm'?240:580,ctx.currentTime,.4);
    wind.gain.setTargetAtTime(available()?(prefs.ambient||0)*.00075:0,ctx.currentTime,.06);
    if(!available()||!prefs.music){stop();return;}
    if(next===track){bus.gain.setTargetAtTime(prefs.music/100,ctx.currentTime,.05);return;}
    stop();track=next;beat=0;bus=ctx.createGain();bus.gain.value=0;bus.gain.setTargetAtTime(prefs.music/100,ctx.currentTime,.18);bus.connect(ctx.destination);
    const [root,ms,pattern]=themes[track];
    function play(){
      const i=beat++%16,n=root*2**(steps[pattern[i%8]]/12);
      voice(bus,n*2,n*1.998,1.78,.082,'triangle');voice(bus,n*4,n*4,.59,.023,'sine',.035);
      if(i%2===0)voice(bus,root,root,2.55,.055);
      if(i>=8)voice(bus,n*3,n*3,1,.034,'sine',ms*.00043);
      if(['boss','storm','battle'].includes(track))voice(bus,120,39,.36,.11);
    }
    play();loop=setInterval(play,ms);
  }
  const recent=new Map();
  function cue(id){
    if(!ctx||!available()||!prefs.sound||!effects[id])return;
    const now=ctx.currentTime;if(now-(recent.get(id)??-1)<.065)return;recent.set(id,now);
    const [a,b,d]=effects[id];voice(fx,a,b,d,.115,'triangle');
    if(['hit','blade','thunder','burn','forge'].includes(id))voice(fx,a*6,b*2,d,.22,'air');
    if(['ascend','rise','brew','loot'].includes(id))voice(fx,a*1.5,b*1.5,d,.07,'sine',.11);
  }
  function route(v,s){
    const next=v==='trip'&&s?.path.run?.node>=5?'boss':v==='tao'&&s?.tao.sky?'sky':v==='tao'?'storm':themes[v]?v:'cult';
    if(next!==scene){scene=next;sync();}
  }
  function lifecycle(){if(!available()){stop();if(ctx){fx.gain.value=0;ctx.suspend().catch(()=>{});}}else if(ctx)unlock();}
  document.addEventListener('visibilitychange',lifecycle);
  window.addEventListener('pagehide',()=>{paused=true;lifecycle();});window.addEventListener('pageshow',()=>{paused=false;lifecycle();});
  return {route,cue,unlock,configure(p){prefs=p;muted=!!p.muted;sync();},vision(k){override=k==='storm'?'storm':k==='ascend'?'sky':'';sync();},status:()=>({track,voices,active:!!loop,state:ctx?.state,ambient:wind?.gain.value||0})};
})();