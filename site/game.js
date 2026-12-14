'use strict';
const Game = (() => {
  const D = Data, tuning=D.balance;
  // Existing balances never decay. Only newly generated combat silver is scaled.
  function income(stones,raw){return Math.max(1,Math.round(raw*(stones>=tuning.wealthy?.1:stones>=tuning.rich?.4:1)));}
  const create = (name,root,at=Date.now()) => ({...Dao.initial(),version:12,cleanup:BagRules.defaults(),look:Data.look(),inbox:[],kit:Equipment.initial(),realm:Chronicle.initial(),tao:Heaven.initial(),path:Atlas.initial(),guild:Sects.initial(),home:Estate.initial(),lab:Alchemy.initial(),name,root,at,level:0,xp:0,stones:0,
    zone:0,kills:0,hp:root===1?140:100,enemy:30,rest:0,fighting:true,gear:Array(12).fill(null),bag:[]});
  function stats(s){
    const n=s.level,low=Math.min(tuning.split,n),high=n-low,base=tuning.baseGrowth**low*tuning.skyGrowth**high;
    const b=Dao.bonuses(s);
    Legacy.modify(s,b);
    Alchemy.modify(s,b);
    Estate.modify(s,b);
    const equipment=Workshop.traits(s,b),bonus=i=>equipment.flat[Equipment.slots[i].stat];
    Heaven.modify(s,b);
    if(Chronicle.active(s,0))b.rate+=12;
    b.alchemy+=Heaven.power(s,4)*2;
    return {
      attack:Math.round((7*base+bonus(0))*(s.root===0?1.25:1)*(1+Math.min(b.attack,tuning.attackBonusCap)/100)),
      defense:Math.round((Math.floor(2*base)+bonus(1))*(1+b.defense/100)),
      life:Math.round((100*base+bonus(2))*(s.root===1?1.4:1)*(1+b.life/100)),
      rate:Math.round(4*tuning.rateGrowth**n*(s.root===2?1.25:1)*(1+b.rate/100)*(s.tao.quiet?1.2:1)),
      crit:Math.min(tuning.critCap,b.crit/100),spell:Math.min(tuning.spellCap,1+b.spell/100),healing:Math.min(tuning.healCap,1+b.healing/100),regen:Math.round(b.regen),
      guard:Math.min(tuning.guardCap,b.guard/100),alchemy:Math.round(b.alchemy),
      goal:Math.round(120*tuning.goalGrowth**low*tuning.skyGoal**high),cost:Math.round(8*tuning.costGrowth**low*tuning.skyCost**high),
      maxZone:D.zoneCap(n),final:n===D.realms.length-1,equipment
    };
  }
  const foe=z=>({life:Math.round(30*2.38**z),attack:Math.round(6*2.29**z),reward:3*3**z});
  function travel(s,z){
    if(!Number.isInteger(z)||z<0||z>stats(s).maxZone||z===s.zone)return;
    s.zone=z; s.enemy=foe(z).life;s.burn=s.poison=0;
  }
  function gate(s,{pill=0,demon=0,trial=0}={}){
    const a=stats(s);
    const major=!a.final&&s.level%3===0,need=major&&s.level?10*s.level:0;
    const fee=Math.ceil(a.cost*.2),loss=Math.ceil(a.cost*.1);
    const chance=!major||!s.level?100:Math.max(0,Math.min(100,80-s.level*2+s.pity+(s.prepared?25+a.alchemy:0)+pill+s.lab.gate-demon-trial));
    const ordeal=major&&s.level?Heaven.trial(s,a,chance):null;
    const reason=Heaven.ascent(s)||(ordeal&&s.rest?'調息後再渡劫':'');
    return {major,need,fee,loss,chance:ordeal?.chance??chance,trial:ordeal,reason,ready:!reason&&!a.final&&!s.tao.sleep&&s.xp>=a.goal&&s.stones>=a.cost&&s.focus>=need};
  }
  function prepare(s){
    const g=gate(s);
    if(!g.need||!g.ready||g.chance>=100||s.prepared||s.stones<g.fee+stats(s).cost)return false;
    s.prepared=true;s.stones-=g.fee;return true;
  }
  function breakthrough(s,rng=Math.random,modifiers,result){
    const g=gate(s,modifiers);
    if(!g.ready)return false;
    s.lab.gate=0;
    if(g.trial&&!Heaven.face(s,g,rng,result)){
      s.stones-=g.loss;s.pity=Math.min(60,s.pity+20);return false;
    }
    const a=stats(s);
    s.xp-=a.goal; s.stones-=a.cost; s.level++; s.rest=0; s.hp=stats(s).life;
    s.focus=s.pity=0;s.prepared=false;s.mp=100;
    Duties.add(s,9);
    if(g.major)Chronicle.note(s.realm,Chronicle.time(s),1,`${s.name} 踏入${D.realms[s.level]}`,true);
    Heaven.milestones(s);
    return true;
  }
  const price=item=>(item.grade+1)*3**item.zone;
  function inventory(s,action,i){
    if(!Number.isInteger(i)||i<0)return false;
    if(action==='remove'){
      if(!s.gear[i]||s.bag.length>=D.capacity)return;
      s.bag.push(s.gear[i]);s.gear[i]=null;
    }else{
      const item=s.bag[i]; if(!item)return;
      if(action==='sell'){if(Equipment.protectedItem(s,item)||s.stones+price(item)>Alchemy.limit)return false;s.stones+=price(item);}
      else if(action==='equip')return Equipment.equip(s,i);
      else return false;
      s.bag.splice(i,1);
    }
    const life=stats(s).life;s.hp=Math.min(s.hp,life);s.shield=Math.min(s.shield,life);
    return true;
  }
  function drop(s,rng){
    const slot=Math.floor(rng()*(s.kills===1?3:12)),roll=rng(),grade=roll<.03?3:roll<.15?2:roll<.5?1:0;
    return Equipment.roll(s,slot,s.zone,grade,rng);
  }
  function practice(values,id,limits,out,label){
    if(id<0||values[id]>=limits.at(-1))return false;
    values[id]++;
    if(!limits.includes(values[id]))return false;
    out.levels.push(`${label} · ${Dao.steps[Dao.rank(values[id],limits)]}`);return true;
  }
  function strike(s,a,rng,out,skillBonus,element=Dao.enemies[s.zone]){
    const hpBefore=s.hp,wardBefore=s.shield;
    const heal=f=>{s.hp=Math.min(a.life,s.hp+Math.ceil(a.life*f*a.healing));};
    if(Dao.skills[s.passive]?.effect==='renew')heal(.02*Dao.factor(s,s.passive));
    const id=s.auto?s.order.find(i=>{
      const k=Dao.skills[i];return !s.cool[i]&&s.mp>=k.cost&&(k.effect!=='heal'||s.hp<a.life*.8);
    }):undefined;
    const k=Dao.skills[id];out.cast=id;out.effect='';
    let power=1,crit=a.crit,el=Dao.element(s.root);
    let dot=0;
    for(const d of ['burn','poison'])if(s[d]){
      const index=Dao.skills.findIndex(v=>v.effect===d);
      dot+=Math.ceil(a.attack*a.spell*Dao.factor(s,index)*(d==='burn'?.45:.36));s[d]--;
    }
    if(k){
      const scale=Dao.factor(s,id);el=k.element;power=k.mult*a.spell*scale;
      s.mp-=k.cost;s.cool[id]=k.cd;out.casts++;
      if(Dao.element(s.root)===el)s.mp=Math.min(100,s.mp+Heaven.power(s,1));
      if(s.tao.body===0&&Dao.element(s.root)===el)s.mp=Math.min(100,s.mp+3+s.tao.temper+Heaven.power(s,1));
      switch(k.effect){
        case 'legacy':{
          const school=k.sect;
          if(school===0&&s.enemy<(s.duelLife||foe(s.zone).life)/2)power*=2;
          if(school===1)el=[3,0,4,2,1][element];
          if(school===2){heal(.25*scale);dot+=Math.ceil(s.burn*a.attack*.45*a.spell*Dao.factor(s,1));s.burn=0;}
          if(school===3&&Workshop.active(s.home))power+=1.2*scale;
          if(school===4){dot+=Math.round(a.defense*scale);s.shield=Math.max(s.shield,Math.min(a.life,2*a.defense));}
          if(school===5)dot+=Math.round(a.life*.07*scale);
          if(school===6){s.hp=Math.max(1,Math.floor(s.hp*.88));power+=.9;}
          if(school===7){s.mp=Math.min(100,s.mp+12);s.cool.forEach((v,i)=>{if(i!==id&&v)s.cool[i]--;});}
          out.effect=k.name;break;
        }
        case 'blade':crit+=.15*scale;break;
        case 'void':s.shield=Math.max(s.shield,Math.ceil(a.life*.18));break;
        case 'light':heal(.18*scale);break;
        case 'burn':s.burn=3;out.effect='灼燒';break;
        case 'poison':s.poison=4;out.effect='中毒';break;
        case 'shield':s.shield=Math.ceil(a.life*.22*scale);out.effect=`護盾 ${s.shield}`;break;
        case 'heal':{const before=s.hp;heal(.24*scale);out.effect=`治療 +${s.hp-before}`;break;}
      }
      for(let j=0;j<=skillBonus;j++)practice(s.skills,id,Dao.skillXp,out,k.name);
    }
    out.crit=crit>0&&rng()<Math.min(1,crit);out.dot=dot;
    out.element=el;
    out.damage=Math.max(1,Math.round(a.attack*power*Dao.match(el,s.zone,element)*(out.crit?tuning.critPower:1)))+dot;
    out.assist=Workshop.assist(s,a);if(Legacy.has(s,3))out.assist*=2;
    if(Legacy.has(s,0)&&s.enemy<(s.duelLife||foe(s.zone).life)/2)out.damage+=Math.ceil(a.attack*.3);
    out.assist+=Math.round(out.assist*Heaven.power(s,5)*.1);
    const {effects,suits,bond}=a.equipment;
    if(Dao.match(el,s.zone,element)>1)out.damage+=Math.floor(a.attack*Math.min(4,a.equipment.phases[el]||0)*.02);
    if(suits[0]>=6&&out.crit)out.damage+=Math.ceil(a.attack*.18);
    if(suits[1]>=6&&s.hp<a.life*.5)s.shield=Math.max(s.shield,Math.ceil(a.life*.08));
    if(suits[2]>=6&&k)s.mp=Math.min(100,s.mp+3);
    if(suits[3]>=6&&out.assist)heal(.01);
    if(suits[4]>=6&&k)s.tao.demon=Math.max(0,s.tao.demon-1);
    if(effects.has(0)&&out.crit)s.mp=Math.min(100,s.mp+4);
    if(effects.has(1)&&k)s.shield=Math.max(s.shield,Math.ceil(a.life*.04));
    if(effects.has(2)&&s.hp<a.life*.35)heal(.025);
    if(effects.has(4)&&out.assist)out.assist+=Math.ceil(a.attack*.25);
    if(suits[0]>=4&&out.crit)out.damage+=Math.ceil(a.attack*.3);
    if(suits[1]>=4&&s.hp<a.life*.5)s.shield=Math.max(s.shield,a.defense);
    if(suits[2]>=4&&k)out.damage+=Math.ceil(a.attack*.25);
    if(suits[3]>=4&&out.assist)out.assist+=Math.ceil(a.attack*.45);
    if(suits[4]>=4&&k)heal(.015);
    if(bond&&k)out.damage+=Math.ceil(a.attack*bond*.035);
    if(out.crit&&s.gear[0])out.damage+=Math.round(a.attack*Heaven.power(s,0)*.05);
    if(Heaven.power(s,3)&&!s.shield)s.shield=Math.ceil(a.life*Heaven.power(s,3)*.001);
    out.damage+=out.assist;s.enemy-=out.damage;
    const drain=(s.guild.id===6?.06:0)+(Legacy.has(s,6)?.08:0);
    const beforeDrain=s.hp;
    if(drain)s.hp=Math.min(a.life,s.hp+Math.ceil(out.damage*drain));
    out.healed=Math.max(0,beforeDrain-hpBefore);out.drained=s.hp-beforeDrain;
    out.warded=Math.max(0,s.shield-wardBefore);out.bondHit=!!(bond&&k);out.received=0;out.block=0;
  }
  // Advance whole seconds only. Preserve fractional time across saves.
  function advance(s,now=Date.now(),rng=Math.random){
    const elapsed=Number.isSafeInteger(now)?Math.max(0,Math.floor((now-s.at)/1000)):0, seconds=Math.min(D.maxAway,elapsed);
    let a=stats(s);
    const f=foe(s.zone),before=s.stones;
    const beforeLaw=s.tao.laws.reduce((n,v)=>n+v,0),beforeSpirit=s.tao.spirit;
    const out={seconds,elapsed,effective:seconds,equipped:0,worldEvents:0,auctions:0,skyWins:0,promoted:0,trip:{...s.path.totals},kills:0,drops:0,sold:0,deaths:0,damage:0,stones:0,xp:0,found:[],levels:[],casts:0,
      herbs:{},formulas:[],made:0,rare:0,failed:0,used:0,home:Estate.report(),dropped:[],locked:0,recycled:0,guild:{tasks:0,expired:0,points:0,salary:0,event:-1}};
    if(!seconds){out.trip={};return out;}
    s.at+=elapsed*1000;
    let expired=false;
    for(let i=0;i<seconds;i++){
      if(s.tao.sleep){out.effective=i;break;}
      Heaven.milestones(s);
      // Jump over quiet intervals, stopping before production, completion or refresh.
      // Random combat rolls and changing buffs retain their exact order.
      const h=s.home,l=s.lab;
      if(seconds-i>1&&!s.fighting&&!s.rest&&!s.tao.sky&&!s.path.run&&s.guild.id===-1&&s.hp===a.life&&s.mp===100&&Heaven.remaining(s)>1&&!Heaven.settings.some(k=>s.tao[k])&&
          (a.final||s.xp===a.goal)&&s.manuals.every(id=>id<0||s.books[id]===Dao.bookXp.at(-1))&&
          !s.cool.some(Boolean)&&!l.tox&&!l.cd&&!l.buffs.some(Boolean)&&!l.auto.some(Boolean)){
        const jump=Math.min(seconds-i,59-Chronicle.time(s)%60,9-s.tao.seconds%10,9-h.clock,(h.work?.left??Infinity)-1,l.refresh-1,(l.remaining||Infinity)-1);
        if(jump>0){
          h.clock+=jump;if(h.work)h.work.left-=jump;
          l.refresh-=jump;if(l.remaining)l.remaining-=jump;
          if(!a.final&&s.level%3===0)s.focus=Math.min(10*s.level,s.focus+jump);
          Heaven.clock(s,jump);i+=jump-1;expired=false;continue;
        }
      }
      Heaven.clock(s,1);
      const nowWorld=Chronicle.time(s);
      if(nowWorld%60===0)Chronicle.tick(s,nowWorld,out);
      const guildChanged=Society.tick(s,rng,out.guild,s.at-(seconds-1-i)*1000);
      const cycle=Estate.tick(s,rng,out.home);
      if(h.clock===0){
        const count=s.kit.auto?Equipment.optimize(s):0;out.equipped+=count;
        if(Equipment.pulse(s)||count)a=stats(s);
        if(s.cleanup.mode)BagRules.tick(s,out);
      }
      if(expired||cycle||guildChanged||s.tao.seconds%60===0||nowWorld%60===0)a=stats(s);
      let changed=Alchemy.tick(s,a,rng,out);
      for(const id of s.manuals)if(id>=0){
        const library=(cycle&&s.home.power[0]?s.home.levels[6]:0)+Number(Legacy.has(s,1))+Number(Chronicle.active(s,14));
        for(let j=0;j<=Alchemy.bonus(s,'study')+library;j++)if(practice(s.books,id,Dao.bookXp,out,Dao.books[id].name)){changed=true;Heaven.gain(s,8);}
      }
      if((s.path.run?s.path.run.enemy:s.tao.sky||s.fighting&&!s.tao.quiet)&&!s.rest&&s.passive>=0&&practice(s.skills,s.passive,Dao.skillXp,out,Dao.skills[s.passive].name))changed=true;
      if(changed)a=stats(s);
      // Stats remain valid through the last second of a timed dose.
      const skillBonus=Alchemy.bonus(s,'skill');
      expired=Alchemy.expire(s);
      const xp=a.final?0:Math.min(a.goal-s.xp,a.rate);s.xp+=xp;out.xp+=xp;
      if(s.xp===a.goal&&s.level%3===0&&!a.final)s.focus=Math.min(s.level*10,s.focus+1);
      if(Heaven.automate(s,a,out))a=stats(s);
      s.mp=Math.min(100,s.mp+a.regen);
      for(let j=0;j<s.cool.length;j++)if(s.cool[j])s.cool[j]--;
      if(s.rest){if(!--s.rest)s.hp=a.life;continue;}
      out.lootFull=s.inbox.length>=12&&s.bag.length>=D.capacity;
      if(s.tao.sky){Heaven.raid(s,a,rng,out,skillBonus);continue;}
      if(s.path.run){if(Journey.tick(s,a,rng,out,skillBonus))expired=true;continue;}
      if(!s.fighting||s.tao.quiet){s.hp=Math.min(a.life,s.hp+Math.ceil(a.life*(.1+Heaven.power(s,7)*.01)*a.healing));continue;}
      if(s.kit.seal<6&&s.bag.length>=D.capacity){if(!s.cleanup.mode)s.fighting=false;out.blocked=true;continue;}
      strike(s,a,rng,out,skillBonus);
      if(s.enemy<=0){
        s.kills=Math.min(Alchemy.limit,s.kills+1);out.kills++;s.stones=Math.min(Alchemy.limit,s.stones+income(s.stones,f.reward));s.enemy=f.life;
        s.burn=s.poison=0;
        s.hp=Math.min(a.life,s.hp+Math.ceil(a.life*.15*a.healing));
        Dao.findBook(s,rng,out);
        Alchemy.gather(s,rng,out);
        Duties.add(s,0);Duties.add(s,5);
        if(s.home.levels[0]&&s.zone===a.maxZone)Duties.add(s,6);
        if((s.guild.id===7||Legacy.has(s,7))&&rng()<.18)Alchemy.grant(s,s.zone*4+1,1);
        if(s.kills===1||rng()<tuning.dropRate){
          const item=drop(s,rng);
          if(!out.lootFull||s.bag.length<D.capacity)Equipment.collect(s,item,out);
        }
      }else{
        const riot=Chronicle.active(s,3)&&Atlas.areas[s.realm.region].zone===s.zone;
        const incoming=Math.max(1,Math.round((f.attack*(riot?1.1:1)-a.defense)*(1-a.guard)));
        const blocked=Math.min(s.shield,incoming);s.shield-=blocked;s.hp-=incoming-blocked;
        out.received=incoming-blocked;out.block=blocked;
        if(Legacy.has(s,5))s.mp=Math.min(100,s.mp+3);
        if(s.hp<=0){s.hp=s.poison=s.burn=0;s.rest=5;s.enemy=f.life;out.deaths++;}
      }
    }
    Heaven.milestones(s);out.stones=s.stones-before;
    out.laws=s.tao.laws.reduce((n,v)=>n+v,0)-beforeLaw;out.spirit=s.tao.spirit-beforeSpirit;
    for(const k of Object.keys(Atlas.initial().totals))out.trip[k]=s.path.totals[k]-out.trip[k];
    return out;
  }
  return {create,stats,foe,travel,gate,prepare,breakthrough,inventory,price,advance,strike,income};
})();