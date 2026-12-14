'use strict';
// Only consumes reports. No state mutation, random rolls, gameplay timers or awards.
const Cinema=(()=>{
  const q=s=>document.querySelector(s),scene=q('#scene'),reduce=matchMedia('(prefers-reduced-motion: reduce)');
  let serial=0,last,previousSet='',previousView='';
  const still=()=>document.hidden||reduce.matches||document.body.classList.contains('quiet')||scene.classList.contains('offstage');
  function mount(host,pose){
    if(!host||host.querySelector('.rig'))return;
    const prefix=`pose${++serial}-`,key=pose==='wolf'?'wolf':'hero';
    let xml=actorSource[key].replace(/id="([\w-]+)"/g,`data-part="$1" id="${prefix}$1"`).replace(/(url\(#|href="#)([\w-]+)/g,`$1${prefix}$2`);
    host.insertAdjacentHTML('beforeend',xml);const svg=host.lastElementChild;svg.classList.add('rig',pose);svg.setAttribute('aria-hidden','true');
    if(key==='wolf')return;
    const blade=`<g class="held"><path d="M-8 70L-5 -40L7 -40L8 70Z" fill="#193636" stroke="#ffdb82" stroke-width="5"/><path d="M-48 -44Q0 -24 48 -44L21 -18H-21Z" fill="url(#${prefix}gold)"/><path d="M-15 -42L-10 -350L0 -401L10 -350L15 -42Z" fill="url(#${prefix}silk)" stroke="#d2ffff" stroke-width="4"/><path d="M0 -398V-42L13 -42Z" fill="#328893"/></g>`;
    if(pose==='duel'){
      svg.setAttribute('viewBox','0 0 940 1080');
      svg.querySelector('[data-part=sleeves]').insertAdjacentHTML('beforeend',`<g transform="translate(465 550)">${blade}</g>`);
      const face=svg.querySelector('.faceRig');face.innerHTML=`<g transform="translate(600 0) scale(-1 1)">${face.innerHTML}</g>`;
    }else if(pose==='flight'){
      svg.setAttribute('viewBox','-180 0 980 1160');svg.insertAdjacentHTML('beforeend',`<g transform="translate(15 1090) rotate(87) scale(2)">${blade}</g>`);
    }
  }
  function motion(el,frames,ms,delay=0){
    if(!el||still())return;
    const speed=Number(document.body.dataset.speed)||1;
    el.animate(frames,{duration:ms/speed,delay:delay/speed,easing:'ease-out'});
  }
  function badge(host,text,kind=''){
    if(!host||still())return;
    const el=document.createElement('span');el.className='cineNote '+kind;el.textContent=text;host.append(el);
    const anim=el.animate([{opacity:0,translate:'-50% 10px'},{opacity:1,offset:.15},{opacity:1,offset:.76},{opacity:0,translate:'-50% -32px'}],1040);
    anim.onfinish=anim.oncancel=()=>el.remove();
  }
  function sync(view,s){
    JadeArt.show(view,s);
    const date=Chronicle.date(Chronicle.time(s));
    scene.classList.toggle('moonlit',date.night);if(+scene.dataset.season!==date.season)scene.dataset.season=date.season;
    if(previousView!==view){
      for(const el of scene.querySelectorAll('.cineNote'))el.remove();
      previousView=view;
    }
    if(view==='battle'){
      mount(q('#duelist'),'duel');if(!s.zone)mount(q('#beast'),'wolf');
    }else if(view==='items'){
      mount(q('#outfitLayer'),'stand');
      const sets=Equipment.sets(s).map(n=>Math.min(3,n>>1)).join('');
      if(previousSet&&sets!==previousSet){const id=[...sets].findIndex((v,i)=>v>previousSet[i]);if(id>=0)badge(q('#dressing'),Relics.sets[id][0]+' · '+sets[id]*2+' 件共鳴');}
      previousSet=sets;
    }else if(view==='tao')mount(q('#summit .immortal'),'flight');
    else if(view==='trip'){
      mount(q('.tr-hero'),'duel');const e=s.path.run?.enemy,foe=q('.tr-foe');
      if(e&&foe){
        if(foe.dataset.phase&&+foe.dataset.phase!==e.phase)motion(foe,[{scale:1},{scale:1.12},{scale:1}],620);
        foe.dataset.phase=e.phase;foe.classList.toggle('charging',!!e.charge);foe.classList.toggle('raging',!!e.rage);
      }
    }
  }
  function craft(kind){
    const host=['temper','awaken'].includes(kind)?q('#inspection'):kind==='forge'?q('#valley'):q('.ha-hero');
    if(!host||!host.getClientRects().length||document.hidden)return;
    Score.cue(({temper:'forge',awaken:'rise',failed:'thunder',rare:'rise',herbs:'tap'})[kind]||kind);
    if(still())return;
    if(kind==='herbs'||kind==='forge'||kind==='temper'||kind==='awaken'){
      const herb=kind==='herbs';
      for(let i=0;i<7;i++){
        const el=document.createElement('i');el.className=herb?'herbToss':'ember';host.append(el);
        const dir=(i-3)*28;
        const anim=el.animate([{transform:`translate(${herb?dir:0}px,${herb?-72:0}px) rotate(0deg)`},{transform:`translate(${herb?0:dir}px,${herb?16:-45-i%3*24}px) rotate(240deg)`,opacity:0}],{duration:640,delay:i*36,fill:'backwards'});
        anim.onfinish=anim.oncancel=()=>el.remove();
      }
    }
    if(kind==='forge')badge(host,'煉器 · 成形');
    if(kind==='awaken')badge(host,'器靈 · 覺醒');
    if(kind==='failed')motion(host,[{translate:'0'},{translate:'-4px'},{translate:'4px'},{translate:'0'}],470);
  }
  function events(view,s,t){
    if(last===t||t.seconds!==1||document.hidden)return;last=t;
    if(view==='home'&&t.home.forge)craft('forge');
    if(view==='hall'&&(t.made||t.failed))craft(t.rare?'rare':t.failed?'failed':'brew');
    if(t.dropped.some(x=>x.grade>=2)||t.trip.drops)Score.cue('loot');
    const trip=view==='trip',sky=view==='tao',hit=trip?t.trip.motion:sky?t.skyMotion:view==='battle'&&t.damage?t:null;
    if(!hit)return;
    const k=Dao.skills[hit.cast],type=k?.effect||'hit',target=q(trip?'.tr-foe':sky?'#skyBeast':'#beast'),actor=q(trip?'.tr-hero':sky?'#summit .immortal':'#duelist');
    if(!actor||!target||trip&&(hit.win||hit.loss))return;
    Score.cue(['burn','poison','thunder','heal','shield','blade','hit'].includes(type)?type:'cast');
    if(still())return;
    const cast=k&&type!=='blade',dead=trip?hit.win:sky?t.skyWins:t.kills;
    if(cast||hit.block)JadeArt.perform(actor,hit.block||type==='shield'?'guard':'cast',s.look.sex,560/(+document.body.dataset.speed||1));
    motion(actor,[{translate:'0'},{translate:cast?'3% -9%':'47% -6%',offset:.35},{translate:'0'}],530);
    motion(actor.querySelector('.held'),[{rotate:'35deg'},{rotate:'-16deg'},{rotate:cast?'5deg':'115deg'},{rotate:'35deg'}],480);
    motion(actor.querySelector('[data-layer=blade]'),[{rotate:'0deg'},{rotate:cast?'-54deg':'-34deg'},{rotate:cast?'-22deg':'19deg'},{rotate:'0deg'}],480);
    motion(target.querySelector('[data-layer=head]'),[{rotate:'0deg'},{rotate:'8deg'},{rotate:'0deg'}],290,185);
    motion(actor.querySelector('[data-part=sleeves]'),[{rotate:'0deg'},{rotate:'-17deg'},{rotate:'0deg'}],470);
    const force=hit.crit?10:5;
    motion(target,[{translate:'0'},{translate:force+'% -3%',filter:'brightness(1.8)'},{translate:'0'}],285,185);
    if(dead)motion(target,[{opacity:1},{opacity:0,scale:'.77',translate:'7% 12%',offset:.58},{opacity:1}],490,360);
    if(hit.received||hit.block){
      motion(target,[{translate:'0'},{translate:'-22% -6%'},{translate:'0'}],315,465);
      motion(actor,[{translate:'0'},{translate:'-8% 1%'},{translate:'0'}],245,620);
    }
    if(hit.crit&&document.body.dataset.quality>=2)motion(scene,[{translate:'0'},{translate:'3px -2px'},{translate:'-3px 1px'},{translate:'0'}],155,195);
    if(trip&&s.path.run?.enemy?.warning?.includes('爆發'))Score.cue('thunder');
    const host=trip?q('#horizon'):sky?q('#summit'):q('#effects');
    const note=[hit.healed&&`治療 +${hit.healed}`,hit.drained&&`吸血 +${hit.drained}`,hit.warded&&`凝盾 ${hit.warded}`,hit.block&&`抵禦 ${hit.block}`,hit.assist&&'靈獸協擊',hit.bondHit&&'本命共鳴'].filter(Boolean).join(' · ');
    if(note)badge(host,note,'aid');
    const el=document.createElement('div');el.className='impact '+type;el.style.setProperty('--element',Data.roots[hit.element]?.[2]||'#ffe2ac');host.append(el);
    for(let i=0;i<9;i++){const p=document.createElement('i');p.style.rotate=i*40+'deg';el.append(p);}
    const anim=el.animate([{scale:'.06',opacity:0},{scale:'.35',opacity:1,offset:.22},{scale:'1',opacity:0}],{duration:480,delay:185,fill:'backwards',playbackRate:Number(document.body.dataset.speed)||1});
    anim.onfinish=anim.oncancel=()=>el.remove();
  }
  function rise(s){Score.cue('rise');if(s&&[7,10,13].includes(s.level))badge(scene,({7:'金丹凝聚',10:'元嬰顯化',13:'化神歸一'})[s.level]);}
  function vision(d,kind){let host=d.querySelector('.visionRig');if(!host){host=document.createElement('div');host.className='visionRig';d.append(host);}JadeArt.pose(host,(kind==='storm'?'trial':kind==='shadow'?'guard':'fly')+Collection.sex());if(kind==='ascend')motion(host,[{translate:'0 50%'},{translate:'0 -10%'},{translate:'0'}],1480);}
  return {sync,events,rise,vision,craft};
})();