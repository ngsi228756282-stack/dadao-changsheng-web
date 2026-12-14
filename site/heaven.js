'use strict';
const Heaven=(()=>{
  const caps=[90,150,250,500,900,1500,2400,3600,5400,8100,15000];
  const initial=()=>({seconds:0,extra:0,sleep:false,quiet:false,remedy:0,ward:false,seal:false,scars:0,won:0,mind:60,demon:0,stance:0,
    insight:10,will:10,grip:0,main:0,sub:1,laws:Array(9).fill(0),mirror:0,zen:false,
    spirit:0,body:-1,temper:0,sky:0,victories:0,incense:0,
    lives:0,points:0,talents:[0,0,0],history:[],title:0,badges:0,vow:false,earned:false,style:0,
    small:false,retreat:false,calm:false,stock:false,recover:false,reserve:0,risk:0});
  const settings=['small','retreat','calm','stock','recover'];
  function policy(s,key,v){
    const t=s.tao;
    if(settings.includes(key)){
      t[key]=!t[key];
      if(key==='retreat'&&!t.retreat)t.quiet=false;
    }
    else if(key==='reserve'&&Number.isSafeInteger(v)&&v>=0&&v<=1e8)t.reserve=v;
    else if(key==='risk'&&Number.isInteger(v)&&v>=0&&v<=100)t.risk=v;
    else return false;return true;
  }
  function automate(s,a,out){
    const t=s.tao;if(t.sleep)return false;
    const safe=!s.path.run&&!t.sky;
    if(safe&&t.recover&&t.seconds%10===0&&!s.rest){s.hp=Math.min(a.life,s.hp+Math.ceil(a.life*.03));s.mp=Math.min(100,s.mp+3);}
    if(t.seconds%60===0){
      if(t.calm&&t.demon)t.demon=Math.max(0,t.demon-2);
      if(safe&&t.stock&&s.level>=3&&s.level<=12&&s.level%3===0&&!s.lab.gate&&s.xp===a.goal){
        const id=3+s.level/3*4,q=s.lab.pills[id].findIndex((n,i)=>i<3&&n>t.reserve);
        if(q>=0&&s.lab.tox<50&&Alchemy.action(s,'use',id,1,q))out.used++;
      }
    }
    if(!safe||a.final)return false;
    if(t.small&&!s.rest&&s.level%3!==0&&s.xp===a.goal&&s.stones>=a.cost+Math.max(t.reserve,s.home.bank)){
      if(Game.breakthrough(s)){out.promoted++;return true;}
    }
    if(t.retreat&&!t.quiet&&s.xp<a.goal){t.quiet=true;return true;}
    if(t.retreat&&t.quiet&&s.xp>=a.goal){t.quiet=false;return true;}
    return false;
  }
  const titles=['初入仙途','百日築基','金丹真人','元嬰老祖','化神尊者','九劫不滅','一劍破天','丹道宗師','萬獸之主','飛升成仙','百世輪迴','大道初成'];
  const talents=['宿慧 · 修速 +4%','金骨 · 防禦 +3%','定魂 · 抗劫 +1'];
  function milestones(s){
    const t=s.tao,prev=t.badges;
    [true,s.level===4&&t.seconds<=986,s.level>=7,s.level>=10,s.level>=13,t.won>=9,
      s.gear[0]&&s.path.clears[11]>0,s.lab.xp>=3400,s.home.animals.every(p=>p.stage===2),s.level===28,t.lives>=100,t.laws.some(n=>n>=200)].forEach((v,i)=>{if(v)t.badges|=1<<i;});
    if(prev!==t.badges)t.insight=Math.min(100,t.insight+((prev^t.badges).toString(2).match(/1/g)||[]).length);
  }
  const reward=s=>Math.min(20,Math.floor(s.level/3)+Math.floor(power(s,8)/2)+(s.level===28?5:0));
  function rebirth(s,root,vow,now=Date.now()){
    if(s.realm.mail.length||s.realm.lots.some(l=>l.seller===-1||l.leader===-1))return null;
    if(!Number.isInteger(root)||!Data.roots[root]||typeof vow!=='boolean'||s.level<4||s.tao.lives>=1000000)return null;
    const next=Game.create(s.name,root,now),p=s.tao,t=next.tao;
    next.look={...s.look,robe:0};
    t.lives=p.lives+1;t.points=Math.min(9999,p.points+reward(s));t.talents=p.talents.slice();t.title=p.title;t.badges=p.badges;t.vow=vow;
    t.history=[{level:s.level,root:s.root,age:age(s),gain:reward(s)},...p.history].slice(0,20);
    t.laws=p.laws.map(n=>Math.floor(n/4));t.main=p.main;t.sub=p.sub;
    for(const k of ['events','sets','relics','treasures','seen'])next.path[k]=structuredClone(s.path[k]);
    next.realm=structuredClone(s.realm);next.realm.origin=Chronicle.time(s);next.realm.market=0;
    next.guild.payDay=s.guild.payDay;milestones(next);return next;
  }
  function inherit(s,key,i){
    const t=s.tao;if(!Number.isInteger(i)||i<0)return false;
    if(key==='talent'&&i<3&&t.points>0&&t.talents[i]<10){t.points--;t.talents[i]++;return true;}
    if(key==='title'&&titles[i]&&(t.badges&(1<<i))){t.title=i;return true;}
    if(key==='style'&&t.lives&&i<3){t.style=i;return true;}
    return false;
  }
  const bodies=[['五行仙體',1,'同屬神通回靈'],['雷霆仙體',2,'暴擊率提升'],['不滅仙體',3,'受擊減傷'],['劍道仙體',0,'持劍提升攻擊'],['玄陰仙體',7,'增強療傷'],['混元仙體',8,'強化神通']];
  const skies=[['虛空古道',16,9],['合道星海',19,17],['大乘天關',22,25],['問仙劫臺',25,36],['真仙雲闕',28,52]];
  const cost=s=>100*(1+s.tao.temper)**2;
  function sky(s,key,id){
    const t=s.tao;if(!Number.isInteger(id)||t.sleep)return false;
    if(key==='body'&&s.level===28&&bodies[id]){
      t.body=id;const life=Game.stats(s).life;s.hp=Math.min(s.hp,life);s.shield=Math.min(s.shield,life);return true;
    }
    if(key==='temper'&&t.body>=0&&t.temper<9&&t.spirit>=cost(s)){t.spirit-=cost(s);t.temper++;return true;}
    if(key==='sky'&&id>=0&&id<=skies.length&&(!id||s.level>=skies[id-1][1])&&!s.path.run&&id!==t.sky){t.sky=id;t.quiet=false;t.target=t.flame=t.venom=0;return true;}
    if(key==='pill'&&s.level>=15&&s.level<28&&!t.incense&&s.lab.xp>=30&&s.lab.mats[23]>Math.max(t.reserve,s.home.reserve,s.guild.reserve)&&s.lab.tox<=85&&!s.lab.cd){
      s.lab.mats[23]--;s.lab.tox+=15;s.lab.cd=5;t.incense=12;return true;
    }
    return false;
  }
  function modify(s,b){
    const t=s.tao;b.rate+=4*t.talents[0];b.defense+=3*t.talents[1];
    if(t.vow&&!t.earned)b.rate-=15;
    if(t.style===1){b.crit+=12;b.spell-=15;}
    if(t.style===2){b.spell+=25;b.attack-=10;}
    if(s.level>=16)b.rate+=15;if(s.level>=22)b.guard+=5;
    if(s.level===28){b.attack+=12;b.spell+=12;}
    if(t.body<0)return;
    const n=1+t.temper+power(s,bodies[t.body][1])/2;
    if(t.body===1)b.crit+=n*2;
    if(t.body===2)b.guard+=n*1.5;
    if(t.body===3&&s.gear[0])b.attack+=n*3;
    if(t.body===4)b.healing+=n*5;
    if(t.body===5)b.spell+=n*3;
  }
  function ascent(s){
    if(s.level!==27)return '';
    if(s.tao.mind<75||s.tao.demon>40)return '道心需 75、心魔不高於 40';
    if(s.tao.laws[s.tao.main]<200)return '主修大道感悟需 200';
    if(!s.path.clears[11]||s.path.shards[11]<3)return '通關通天仙山，備雷璽碎片 ×3';
    return '';
  }
  function raid(s,a,rng,out,skillBonus){
    const t=s.tao,[name,n,loot]=skies[t.sky-1];
    const hp=Math.round(32*1.32**15*1.16**(n-15));
    const p={...s,enemy:t.target||hp,duelLife:hp,burn:t.flame||0,poison:t.venom||0};
    const hit={casts:0,levels:[]};Game.strike(p,a,rng,hit,skillBonus,(t.sky+1)%5);
    out.casts+=hit.casts;out.levels.push(...hit.levels);out.skyHit=hit.damage;
    if(out.seconds===1)out.skyMotion=hit;
    s.hp=p.hp;s.mp=p.mp;s.shield=p.shield;t.target=Math.max(0,p.enemy);t.flame=p.burn;t.venom=p.poison;
    if(!t.target){
      t.flame=t.venom=0;t.victories=Math.min(1e9,t.victories+1);out.skyWins++;
      s.stones=Math.min(Alchemy.limit,s.stones+Game.income(s.stones,loot*75));gain(s,1);
      if(s.level===28)t.spirit=Math.min(1e9,t.spirit+loot);
      s.hp=Math.min(a.life,s.hp+Math.ceil(a.life*.12));
      if(rng()<.04)Alchemy.grant(s,23,1);
      if(rng()<.02){const item={slot:2,grade:3,zone:5,value:Math.round(4200*(1+.1*t.sky)),affix:t.sky%4,celestial:true};if(s.bag.length<Data.capacity)s.bag.push(item);else Equipment.hold(s,item);}
    }else{
      const dmg=Math.max(1,Math.round((hp*.2-a.defense)*(1-a.guard))),block=Math.min(dmg,s.shield);
        s.shield-=block;s.hp-=dmg-block;hit.block=block;hit.received=dmg-block;
      if(s.hp<=0){s.hp=t.sky=t.target=t.flame=t.venom=0;s.rest=5;out.deaths++;}
    }
  }
  const paths=[['劍道','持劍時暴擊追加劍氣'],['五行','神通順生，施法回靈'],['雷霆','抵消落雷威壓'],['肉身','戰鬥凝盾，增強淬骨'],['丹道','煉丹時提升丹力'],['御獸','增強霜牙追擊'],['空間','每十秒縮短神通冷卻'],['生死','延長壽元，靜修療傷'],['輪迴','重修時額外輪迴點']];
  const stage=v=>[10,50,200,800,2400].filter(n=>v>=n).length;
  const power=(s,i)=>stage(s.tao.laws[i])*(s.tao.main===i?2:s.tao.sub===i?1:0);
  const gain=(s,n,i=s.tao.main)=>{s.tao.laws[i]=Math.min(2400,s.tao.laws[i]+n);};
  const mood=s=>s.tao.demon>=70?'魔念纏身':s.tao.mind>=85?'澄明':s.tao.mind>=50?'平和':'浮躁';
  function mind(s,key,i){
    const t=s.tao;
    if(['main','sub'].includes(key)&&Number.isInteger(i)&&paths[i]){
      const other=key==='main'?'sub':'main';if(t[other]===i)t[other]=t[key];t[key]=i;return true;
    }
    if(key==='zen'&&s.home.levels[2]){t.zen=!t.zen;return true;}
    if(key!=='mirror'||t.mirror||![0,1,2].includes(i))return false;
    t.mirror=300;
    if(i===0){t.mind=Math.min(100,t.mind+5);t.will=Math.min(100,t.will+2);t.demon=Math.max(0,t.demon-12);}
    if(i===1){t.insight=Math.min(100,t.insight+3);t.grip=Math.min(100,t.grip+5);t.demon=Math.min(100,t.demon+6);gain(s,15);}
    if(i===2){t.grip=Math.max(0,t.grip-20);t.demon=Math.max(0,t.demon-20);t.mind=Math.max(0,t.mind-2);}
    return true;
  }
  const storms=['築基考驗','金丹雷劫','元嬰天劫','化神心劫','五行天劫','九重雷劫','紫霄神雷','天道大劫','飛升仙劫'];
  const stances=['守元','禦雷','澄心'];
  function equip(s,key){
    const t=s.tao;
    if(key==='seal'&&!t.seal&&s.home.levels[5]&&s.lab.mats[6]>=3+Math.max(t.reserve,s.home.reserve,s.guild.reserve)&&s.stones>=500+Math.max(t.reserve,s.home.bank)){
      s.lab.mats[6]-=3;s.stones-=500;t.seal=true;return true;
    }
    if(key==='ward'&&!t.ward&&s.home.levels[2]&&s.home.qi>=15){s.home.qi-=15;t.ward=true;return true;}
    if(Number.isInteger(key)&&stances[key]){t.stance=key;return true;}
    return false;
  }
  // Split the original failure probability among waves. Each wave rolls against
  // its conditional survival chance; the product is the displayed success rate.
  function trial(s,a,baseChance){
    const t=s.tao,idx=s.level/3-1;
    if(!storms[idx])return null;
    const count=[3,4,5,5,5,9,7,8,9][idx],waves=[];
    const base=1.32**Math.min(s.level,15)*1.16**Math.max(0,s.level-15);
    const body=Math.min(12,Math.floor((a.life/base-100)/12+a.defense/base-2));
    const protection=t.talents[2]+Number(!!s.gear[2])*3+Number(s.order.includes(2)||s.order.includes(12)||s.order.includes(16))*4+
      Number(Workshop.active(s.home))*3+Number(t.seal)*4+Number(t.ward)*(4+s.home.levels[2])+Number(Sects.active(s)?.legacy>0)*3+
      Number(s.level>=22&&Sects.active(s)?.legacy===2)*4+a.equipment.bond+Number(a.equipment.effects.has(3))*4;
    const stability=Math.floor((t.mind-60+t.will-10-t.grip)/10)-Math.floor(t.demon/10)+Math.min(5,s.manuals.filter(n=>n>=0).length*2);
    const kinds=['淬骨','落雷','問心'];
    for(let i=0;i<count;i++){
      const kind=i===count-1?idx===3?2:1:(i+idx)%3,el=(i+idx)%5;
      const resist=Dao.element(s.root)===el?4:Dao.match(Dao.element(s.root),0,el)>1.1?2:0;
      const defense=protection+resist+(kind===0?body+power(s,3):kind===1?Math.floor(a.guard*20)+power(s,2):stability)+(kind===t.stance?5:0)+Math.floor(Math.max(0,s.shield)/a.life*10);
      const force=25+idx*2+i*3;
      waves.push({el,kind:kinds[kind],force,defense,damage:Math.max(1,force-defense)});
    }
    const total=waves.reduce((n,w)=>n+w.damage,0),bonus=Math.floor(waves.reduce((n,w)=>n+w.defense,0)/count);
    const chance=s.pity>=60?100:Math.max(5,Math.min(100,baseChance+bonus+t.incense-Math.floor((1-s.hp/a.life)*20)-Math.floor(t.demon/8)));
    for(const w of waves)w.chance=(chance/100)**(w.damage/total);
    return {name:storms[idx],waves,chance};
  }
  function face(s,g,rng,result){
    const t=s.tao;t.ward=false;t.incense=0;
    for(const w of g.trial.waves){
      const pass=w.chance>=1||rng()<w.chance;
      result?.push({...w,pass});if(!pass){t.scars=Math.min(1000,t.scars+1);t.demon=Math.min(100,t.demon+8);return false;}
      if(w.kind==='淬骨')s.hp=Math.max(1,s.hp-Math.min(Math.floor(s.hp*.12),Math.ceil(Game.stats(s).life*w.damage/500)));
      if(w.kind==='落雷')s.mp=Math.max(0,s.mp-Math.ceil(w.damage/2));
      if(w.kind==='問心')t.grip=Math.max(0,t.grip-1);
    }
    t.won=Math.min(9,t.won+1);t.mind=Math.min(100,t.mind+3);t.demon=Math.max(0,t.demon-8);gain(s,30);
    if(s.level===27){s.path.shards[11]-=3;t.spirit=300;t.body=0;t.quiet=false;}
    if(t.vow&&!t.earned&&s.level===6){t.earned=true;t.points=Math.min(9999,t.points+3);}
    if(s.level===15)s.books[24]=0;
    if(s.level===21)s.books[25]=0;
    return true;
  }
  const age=s=>16+Math.floor(s.tao.seconds/3600);
  const span=s=>caps[Math.ceil(s.level/3)]+s.tao.extra+(s.manuals.includes(7)?100:0)+(s.manuals.includes(24)?200:0)+power(s,7)*20;
  const remaining=s=>Math.max(0,span(s)-age(s));
  function extend(s,years){
    const t=s.tao;if(t.extra>=5000)return false;
    t.extra=Math.min(5000,t.extra+years);t.sleep=!remaining(s);return true;
  }
  function life(s,key){
    const t=s.tao;
    if(key==='wake'&&t.sleep){const now=Chronicle.time(s);t.seconds=Math.min(t.seconds,(span(s)-21)*3600);s.realm.origin=now-t.seconds;t.sleep=false;return true;}
    if(key==='quiet'&&!t.sleep&&!t.sky&&!s.path.run){t.quiet=!t.quiet;if(!t.quiet)t.retreat=false;return true;}
    if(key==='fruit'&&s.lab.mats[23]>Math.max(t.reserve,s.home.reserve,s.guild.reserve)&&extend(s,50)){s.lab.mats[23]--;return true;}
    if(key==='elixir'&&t.remedy&&t.extra<5000&&extend(s,30)){t.remedy--;return true;}
    if(key==='make'&&s.lab.xp>=10&&t.remedy<99&&s.lab.mats[1]>=3+Math.max(t.reserve,s.home.reserve,s.guild.reserve)&&s.stones>=100+Math.max(t.reserve,s.home.bank)){
      s.lab.mats[1]-=3;s.stones-=100;t.remedy++;return true;
    }
    return false;
  }
  function clock(s,n){
    const t=s.tao;t.seconds=Math.min(t.seconds+n,1e8);if(!remaining(s))t.sleep=true;
    if(s.level===28)t.spirit=Math.min(1e9,t.spirit+n*(t.quiet?2:1));
    t.mirror=Math.max(0,t.mirror-n);
    if(t.seconds%60===0){
      gain(s,1+Math.floor(t.insight/25)+Number(t.quiet)+Number(s.path.legacy>=0));
      if(t.seconds%180===0)gain(s,1,t.sub);
      if(t.quiet){t.demon=Math.max(0,t.demon-2);t.mind=Math.min(100,t.mind+1);}
      if(t.zen&&s.home.levels[2]&&s.home.qi&&t.demon){s.home.qi--;t.demon=Math.max(0,t.demon-3);}
      if(s.manuals.includes(22)&&!t.quiet)t.demon=Math.min(100,t.demon+1);
      if(s.manuals.includes(3))t.demon=Math.max(0,t.demon-1);
    }
    if(t.seconds%10===0&&power(s,6))s.cool=s.cool.map(v=>Math.max(0,v-Math.ceil(power(s,6)/3)));
  }
  function valid(s,int){
    const p=s.tao;
    if(!p||!int(p.lives,1e6)||!int(p.points,9999)||!int(p.title,11)||!int(p.badges,4095)||!int(p.style,p.lives?2:0)||typeof p.vow!=='boolean'||typeof p.earned!=='boolean')return false;
    if(!settings.every(k=>typeof p[k]==='boolean')||!int(p.reserve,1e8)||!int(p.risk,100)||p.sky&&p.quiet)return false;
    if(!Array.isArray(p.talents)||p.talents.length!==3||!p.talents.every(v=>int(v,10)))return false;
    if(!Array.isArray(p.history)||p.history.length>20||!p.history.every(x=>x&&int(x.level,28)&&int(x.root,7)&&int(x.age,1e5)&&int(x.gain,20)))return false;
    const t=s.tao;return !!t&&int(t.seconds,1e8)&&int(t.extra,5000)&&int(t.remedy,99)&&typeof t.sleep==='boolean'&&typeof t.quiet==='boolean'&&
      int(t.spirit,1e9)&&int(t.body,5,-1)&&(s.level===28)===(t.body>=0)&&int(t.temper,9)&&int(t.victories,1e9)&&[0,12].includes(t.incense)&&int(t.sky,5)&&(!t.sky||s.level>=skies[t.sky-1][1]&&!s.path.run)&&
      int(t.target??0,1e7)&&int(t.flame??0,3)&&int(t.venom??0,4)&&
      ['ward','seal','zen'].every(k=>typeof t[k]==='boolean')&&int(t.stance,2)&&int(t.mind,100)&&int(t.demon,100)&&int(t.won,9)&&int(t.scars,1000)&&
      int(t.main,8)&&int(t.sub,8)&&t.main!==t.sub&&int(t.insight,100)&&int(t.will,100)&&int(t.grip,100)&&int(t.mirror,300)&&Array.isArray(t.laws)&&t.laws.length===9&&t.laws.every(v=>int(v,2400));
  }
  return {initial,age,span,remaining,extend,life,clock,valid,trial,face,equip,storms,stances,paths,power,gain,mood,mind,stage,bodies,skies,sky,modify,raid,ascent,cost,titles,talents,milestones,reward,rebirth,inherit,policy,settings,automate};
})();