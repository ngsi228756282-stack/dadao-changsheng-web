'use strict';
// Slot 0/1/2 and the first four affixes are stable V8 ids. Display order is independent.
const Equipment=(()=>{
  const slots=[
    ['主武器','靈劍','飛劍','法杖','attack',3],['身體','法袍','龍甲','道衣','defense',2],['玉佩','玉佩','玉璧','魂玉','life',30],
    ['副武器','拂塵','法扇','短刃','attack',1],['頭部','道冠','鳳簪','靈盔','defense',1],['手部','護腕','拳套','指套','attack',1],
    ['腰部','束帶','腰封','金鏈','life',12],['腳部','雲靴','芒履','踏雪靴','defense',1],['項鍊','瓔珞','念珠','鎖魂鏈','life',12],
    ['左戒','玄戒','星戒','靈戒','attack',1],['右戒','月戒','龍戒','鳳戒','life',10],['本命法寶','銅鼎','鎮妖塔','陰陽鏡','life',18]
  ].map(([name,a,b,c,stat,base],id)=>({id,name,types:[a,b,c],stat,base}));
  const order=[0,3,4,1,5,6,7,8,9,10,2,11];
  const stats={attack:'攻擊',defense:'防禦',life:'氣血',healing:'恢復',spell:'神通',crit:'暴擊',guard:'減傷',rate:'修速',regen:'回靈',alchemy:'丹力'};
  const lines=[['鋒銳','attack'],['堅韌','defense'],['歸元','healing'],['凝神','spell'],['破軍','crit'],['御守','guard'],['吐納','rate'],['靈湧','regen'],['長生','life'],['丹心','alchemy']];
  const sockets=[['金晶','attack'],['木晶','life'],['水晶','regen'],['火晶','spell'],['土晶','defense']];
  const runes=[['破邪','crit'],['玄武','guard'],['長春','healing'],['太虛','rate'],['丹霞','alchemy']];
  const passives=['暴擊回靈','施法凝盾','低血吸納','雷劫抵禦','靈獸共擊'];
  const grades=Data.grades;
  const caps={attack:45,defense:45,life:35,healing:40,spell:45,crit:18,guard:12,rate:30,regen:6,alchemy:12};
  const initial=()=>({serial:0,plans:[null,null,null],auto:false,threshold:1,preference:0,dispose:0,seal:6});
  const six=['暴擊穿雲 · 追加攻擊 18%','半血護體 · 護盾至少 8%','施法返還 3 靈力','靈獸追擊回復 1% 氣血','施法消解 1 心魔'];
  // Stable innate phase also works on legacy items. Inlay changes resonance.
  const phase=x=>x.gem??(x.slot+x.zone+(x.kind||0))%5;
  function collect(s,x,out){
    const k=s.kit;
    if(x.grade>=k.seal){x.lock=true;out.locked++;}
    if(!s.cleanup.mode&&k.dispose&&s.kills>1&&plain(s,x)){
      const fee=Game.price(x);
      if(k.dispose===1&&s.stones<=Alchemy.limit-fee){s.stones+=fee;out.sold++;return;}
      if(k.dispose===2&&s.home.levels[5]&&Alchemy.grant(s,4*x.zone+2,1)){out.recycled++;return;}
    }
    if(s.bag.length<Data.capacity){s.bag.push(x);out.dropped.push(x);out.drops++;return;}
    if(x.lock||x.grade>=2||x.slot===11||s.cleanup.mode||BagRules.reserved(s,x)){if(hold(s,x))out.held=(out.held||0)+1;else out.lootFull=true;return;}
    s.stones=Math.min(Alchemy.limit,s.stones+Game.price(x));out.sold++;
  }
  // Overflow never overwrites an existing item. A full inbox suspends new gear rewards.
  function hold(s,x){if(s.inbox.length>=12)return false;s.inbox.push(x);return true;}
  function claim(s){const n=Math.min(s.inbox.length,Data.capacity-s.bag.length);if(n>0)s.bag.push(...s.inbox.splice(0,n));return n;}
  function salvage(s){
    const q=BagRules.quote(s,s.bag.filter(x=>plain(s,x)),'break');
    return BagRules.commit(s,q)?.list.length||0;
  }
  const ranks=[0,60,600,3600,14400,43200,100000];
  const bond=x=>x?.slot===11?ranks.filter(n=>n<=(x.bond||0)).length-1:0;
  const sets=s=>{
    const counts=[0,0,0,0,0];for(const x of s.gear)if(x?.set!==undefined)counts[x.set]++;return counts;
  };
  const amount=(x,k)=>k==='regen'?1:k==='guard'||k==='crit'?1+Math.floor(x.grade/2):2+x.grade;
  function bonus(s,b){
    const flat={attack:0,defense:0,life:0},sum={},effects=new Set(),suits=sets(s);
    const add=(k,v)=>sum[k]=(sum[k]||0)+v,phases=[0,0,0,0,0];
    for(const x of s.gear){
      if(!x)continue;
      phases[phase(x)]++;
      const spec=slots[x.slot];flat[spec.stat]+=value(x);
      for(const index of [x.affix,x.second])if(index!==undefined){const k=lines[index][1];add(k,amount(x,k));}
      if(x.gem!==undefined)add(sockets[x.gem][1],x.gem===2?1:4);
      if(x.rune!==undefined)add(runes[x.rune][1],x.rune<2?2:4);
      if(x.spirit)add(['attack','spell','life'][x.kind||0],x.spirit);
      if(x.special!==undefined)effects.add(x.special);
      if(x.slot===11)add(['alchemy','guard','rate'][x.kind||0],bond(x));
    }
    for(const [i,n] of suits.entries())if(n>=2)add(['crit','guard','regen','attack','rate'][i],[4,4,2,6,8][i]);
    const resonance=Math.min(3,Math.floor(phases[Dao.element(s.root)]/2));
    if(resonance)add('rate',resonance*2);
    for(const k in sum)b[k]+=Math.min(caps[k],sum[k]);
    return {flat,effects,suits,phases,resonance,bond:bond(s.gear[11])};
  }
  function pulse(s){
    const x=s.gear[11];if(!x||(x.bond||0)>=100000)return false;
    const old=bond(x);x.bond=Math.min(100000,(x.bond||0)+10);return bond(x)!==old;
  }
  const actions={plus:'強化',refine:'精煉',wash:'洗鍊',gem:'鑲嵌',rune:'銘刻',spirit:'育靈',awake:'覺醒',transfer:'傳承'};
  function cost(s,x,key){
    const n=(x[key]||0)+1,z=x.zone*4,h=s.home.levels[5];
    const spec={plus:[2,n,10*n],refine:[1,n,35*n],wash:[1,2,80],gem:[3,1,90],rune:[3,2,120],spirit:[2,3*n,100*n],awake:[3,5,600],transfer:[1,3,120]}[key];
    if(!spec)return null;
    const [m,count,base]=spec,mat=z+m,fee=base*3**x.zone;
    const reason=!h?'需煉器室':key==='plus'&&n>Math.min(5,h+1)?'已達爐限':
      ['refine','spirit'].includes(key)&&n>5?'已圓滿':key==='awake'?(x.awake?'已覺醒':(x.spirit||0)<3||(x.refine||0)<2?'需器靈三階、精煉二階':''):'';
    return {mat,count,fee,reason,available:!reason&&s.stones>=fee&&s.lab.mats[mat]>=count};
  }
  const inheritKeys=['plus','refine','spirit','awake','gem','rune','bond'];
  function improve(s,x,key,id=0,rng=Math.random){
    if(!x||!Object.hasOwn(actions,key)||!s.bag.includes(x)&&!s.gear.includes(x)||!Number.isInteger(id))return false;
    const c=cost(s,x,key);if(!c.available)return false;
    if(key==='transfer'){
      const from=s.bag[id];
      if(!from||!compatible(from,x.slot)||from===x||protectedItem(s,from)||!inheritKeys.some(k=>from[k]!==undefined))return false;
      if(inheritKeys.some(k=>!['gem','rune'].includes(k)&&(x[k]||0)>(from[k]||0)))return false;
      if(from.awake&&x.special===undefined)x.special=from.special;
      for(const k of inheritKeys)if(from[k]!==undefined)x[k]=from[k];
      s.bag.splice(id,1);
    }else if(key==='wash'){
      const pool=lines.map((_,i)=>i).filter(i=>i!==x.affix&&i!==x.second);x.affix=pool[Math.floor(rng()*pool.length)];
    }else if(key==='gem'||key==='rune'){
      if(id<0||id>4||x[key]===id)return false;x[key]=id;
    }else if(key==='awake'){x.awake=true;x.special??=Math.floor(rng()*passives.length);}
    else x[key]=(x[key]||0)+1;
    s.stones-=c.fee;s.lab.mats[c.mat]-=c.count;fit(s);return true;
  }
  const required=x=>x.req??0;
  const name=x=>x.auction?'星砂玉佩':x.celestial?'雲闕仙佩':x.relic!==undefined?Atlas.areas[x.relic].relic+'寶印':x.sect!==undefined?Sects.schools[x.sect].seal+'印玉佩':
    (x.set!==undefined?Relics.sets[x.set][0]:Data.prefixes[x.zone])+slots[x.slot].types[x.kind||0];
  const value=x=>x?Math.round(x.value*(1+(x.plus||0)*.08+(x.refine||0)*.05+(x.awake?.12:0))):0;
  const compatible=(x,id)=>x.slot===id||[9,10].includes(x.slot)&&[9,10].includes(id);
  function roll(s,slot,zone,grade,rng,source='field'){
    const kind=Math.floor(rng()*3),req=[0,1,4,7,10,13][zone];
    if(grade===3&&s.level>=13&&rng()<.15)grade=s.level>=19&&rng()<.18?5:4;
    const item={slot,zone,grade,kind,req:Math.max(req,grade===5?19:grade===4?13:0),
      value:Math.max(1,Math.round(slots[slot].base*2.25**zone*(1+grade*.55)*(source==='forge'?.92:source==='set'?.87:1)))};
    if(grade>=1||source!=='field')item.affix=Math.floor(rng()*lines.length);
    if(grade>=2)item.second=(item.affix+1+Math.floor(rng()*(lines.length-1)))%lines.length;
    if(grade>=3)item.special=Math.floor(rng()*passives.length);
    return item;
  }
  const protectedItem=(s,x)=>!!(x.lock||x.favorite||x.uid&&s.kit.plans.some(plan=>plan?.includes(x.uid)));
  const plain=(s,x)=>!protectedItem(s,x)&&!x.grade&&x.affix===undefined&&x.set===undefined&&!BagRules.permanent(x)&&!BagRules.rare(x)&&!BagRules.reserved(s,x);
  function fit(s){const life=Game.stats(s).life;s.hp=Math.min(s.hp,life);s.shield=Math.min(s.shield,life);}
  function plan(s,which,op){
    if(!Number.isInteger(which)||which<0||which>=3)return false;
    const k=s.kit;
    if(op==='clear'){k.plans[which]=null;return true;}
    if(op==='save'){
      if(!s.gear.some(Boolean)||k.serial>1e9-12)return false;
      k.plans[which]=s.gear.map(x=>x?(x.uid??=++k.serial):0);return true;
    }
    if(op!=='load'||!k.plans[which])return false;
    const pool=[...s.bag,...s.gear.filter(Boolean)],next=[];
    for(const [id,uid] of k.plans[which].entries()){
      if(!uid){next.push(null);continue;}
      const i=pool.findIndex(x=>x.uid===uid);if(i<0||!compatible(pool[i],id)||required(pool[i])>s.level)return false;
      next.push(pool.splice(i,1)[0]);
    }
    if(pool.length>Data.capacity)return false;
    s.bag=pool;s.gear=next;s.kit.auto=false;fit(s);return true;
  }
  function equip(s,i,target){
    const x=s.bag[i];if(!x||s.level<required(x))return false;
    const id=target??(x.slot===9&&s.gear[9]&&!s.gear[10]?10:x.slot===10&&s.gear[10]&&!s.gear[9]?9:x.slot);
    if(!Number.isInteger(id)||!compatible(x,id))return false;
    const old=s.gear[id];s.gear[id]=x;s.bag.splice(i,1);if(old)s.bag.push(old);fit(s);return true;
  }
  function score(x,style){
    if(!x)return 0;
    const wanted=[[],[0,4],[3,7],[1,5,8],[2,6,9],[0,8]][style];
    const count=[x.affix,x.second].filter(v=>wanted.includes(v)).length;
    return Math.round(100*value(x)/slots[x.slot].base*(1+.06*x.grade+.11*count+.12*Number(x.set===[-1,0,2,1,4,3][style])));
  }
  function optimize(s){
    const k=s.kit;let changed=0;
    for(const id of order){
      const old=s.gear[id];if(old&&(protectedItem(s,old)||old.bond||old.awake||old.set!==undefined))continue;
      let best=score(old,k.preference),index=-1;
      s.bag.forEach((x,i)=>{
        if(x.grade<k.threshold||!compatible(x,id)||required(x)>s.level||protectedItem(s,x))return;
        const n=score(x,k.preference);if(n>best){best=n;index=i;}
      });
      if(index>=0&&equip(s,index,id))changed++;
    }
    return changed;
  }
  function valid(s,int){
    if(!int(s.kit?.dispose,2)||!int(s.kit?.seal,6,1))return false;
    const k=s.kit;if(!k||!int(k.serial,1e9)||typeof k.auto!=='boolean'||!int(k.preference,5)||!int(k.threshold,5)||!Array.isArray(k.plans)||k.plans.length!==3)return false;
    const ids=new Map();
    function item(x){
      if(!x||!int(x.slot,11)||!int(x.grade,5)||!int(x.value,100000,1)||!int(x.zone,Data.zoneCap(s.level)))return false;
      for(const [field,max] of Object.entries({kind:2,req:28,plus:5,refine:5,affix:9,second:9,special:4,gem:4,rune:4,spirit:5,bond:100000,sect:7,set:4,relic:11}))if(x[field]!==undefined&&!int(x[field],max))return false;
      if(['lock','favorite','awake','celestial','auction'].some(f=>x[f]!==undefined&&typeof x[f]!=='boolean')||x.bond&&x.slot!==11)return false;
      if(x.auction&&x.slot!==2||x.second!==undefined&&(x.affix===undefined||x.second===x.affix))return false;
      if(x.relic!==undefined&&(x.slot!==2||x.set!==x.relic%5))return false;
      if(x.uid!==undefined){if(!int(x.uid,k.serial,1)||ids.has(x.uid))return false;ids.set(x.uid,x);}
      return true;
    }
    return Array.isArray(s.gear)&&s.gear.length===12&&s.gear.every((x,i)=>x===null||item(x)&&compatible(x,i)&&required(x)<=s.level)&&
      Array.isArray(s.bag)&&s.bag.length<=Data.capacity&&s.bag.every(item)&&Array.isArray(s.inbox)&&s.inbox.length<=12&&s.inbox.every(x=>item(x)&&x.uid===undefined)&&k.plans.every(plan=>plan===null||Array.isArray(plan)&&plan.length===12&&plan.every((uid,i)=>uid===0||ids.has(uid)&&compatible(ids.get(uid),i)&&plan.indexOf(uid)===i));
  }
  return {slots,order,grades,stats,lines,sockets,runes,passives,caps,initial,required,name,value,compatible,roll,protectedItem,plain,fit,plan,equip,score,optimize,valid,ranks,bond,sets,amount,bonus,pulse,actions,cost,improve,inheritKeys,phase,six,collect,hold,claim,salvage};
})();

// Pure inventory operations. Selection and confirmation tokens never enter saves.
const BagRules=(()=>{
  const E=Equipment,levels=[50,70,80,90,100];
  const defaults=()=>({mode:0,capacity:90,grade:0,low:false,score:0,weaker:false,best:true,sets:0,elements:0,high:false,rare:false,claim:false});
  function valid(p){
    const limits={mode:2,grade:5,sets:31,elements:31,score:100000000};
    return !!p&&typeof p==='object'&&!Array.isArray(p)&&Object.keys(p).length===Object.keys(defaults()).length&&levels.includes(p.capacity)&&
      Object.entries(limits).every(([k,m])=>Number.isSafeInteger(p[k])&&p[k]>=0&&p[k]<=m)&&
      ['low','weaker','best','high','rare','claim'].every(k=>typeof p[k]==='boolean');
  }
  const rare=x=>x.second!==undefined||x.special!==undefined;
  const permanent=x=>!!(x.slot===11||x.auction||x.celestial||x.sect!==undefined||x.relic!==undefined||x.quest||x.plus||x.refine||x.gem!==undefined||x.rune!==undefined||x.spirit||x.awake||x.bond);
  const reserved=(s,x)=>!!((s.cleanup.elements&(1<<E.phase(x)))||(x.set!==undefined&&(s.cleanup.sets&(1<<x.set))));
  function context(s){
    const counts=E.sets(s),root=Dao.element(s.root),best=new Map(),scores=new Map();
    function score(x){
      if(!x)return 0;
      if(!scores.has(x)){
        const n=x.set===undefined?0:counts[x.set]+Number(!s.gear.includes(x));
        const weight=100+(x.affix!==undefined?3:0)+(x.second!==undefined?6:0)+(x.special!==undefined?12:0)+(E.phase(x)===root?6:0)+(x.set!==undefined?5+Math.min(3,n>>1)*8:0);
        scores.set(x,Math.round(E.score(x,s.kit.preference)*weight/100));
      }
      return scores.get(x);
    }
    const weaker=x=>E.required(x)<=s.level&&s.gear.every((v,i)=>!E.compatible(x,i)||v&&score(v)>score(x));
    if(s.cleanup.mode&&s.cleanup.best)for(const x of s.bag)if(score(x)>score(best.get(x.slot)))best.set(x.slot,x);
    return {score,weaker,best:new Set(best.values())};
  }
  function matches(s,x,f,c){
    const v=c.score(x);
    return (f.grade==null||x.grade===f.grade)&&(f.realm==null||E.required(x)===f.realm)&&(f.element==null||E.phase(x)===f.element)&&
      (f.set==null||(x.set??-1)===f.set)&&(f.lock==null||!!x.lock===f.lock)&&(f.favorite==null||!!x.favorite===f.favorite)&&
      (f.rare==null||rare(x)===f.rare)&&(!f.low||E.required(x)<s.level)&&(!f.weaker||c.weaker(x))&&v>=(f.min||0)&&(f.max==null||v<=f.max);
  }
  function quick(s,items,kind,n=0){
    const c=context(s),seen=new Set();
    if(kind==='duplicates')return [...items].sort((a,b)=>c.score(b)-c.score(a)).filter(x=>{
      const k=x.slot+':'+E.name(x);if(seen.has(k))return true;seen.add(k);return false;
    });
    return items.filter(x=>kind==='low'?E.required(x)<s.level:kind==='weaker'?c.weaker(x):kind==='unlocked'?!x.lock:kind==='score'?c.score(x)<=n:kind==='grade'?x.grade<=n:true);
  }
  function quote(s,items,op,allow={}){
    if(!['sell','break'].includes(op))throw Error('unknown bag operation');
    const pool=new Set(s.bag),selected=[...new Set(items)],list=[],grades=Data.grades.map(()=>0),mats={},c=context(s);
    let stones=0,danger=false;
    for(const x of selected){
      if(!pool.has(x)||s.gear.includes(x)||E.protectedItem(s,x)||permanent(x)||reserved(s,x)||c.best.has(x)||
         (x.grade>=2&&!allow.high)||(rare(x)&&!allow.rare))continue;
      list.push(x);grades[x.grade]++;danger||=x.grade>=2||rare(x);
      if(op==='sell')stones+=Game.price(x);
      else {const id=Workshop.scrap(x);mats[id]=(mats[id]||0)+1;}
    }
    const reason=!list.length?'沒有可處理的裝備':op==='break'&&!s.home.levels[5]?'需要煉器室':stones+s.stones>Alchemy.limit?'靈石空間不足':
      Object.entries(mats).some(([id,n])=>n+s.lab.mats[id]>Alchemy.cap)?'材料空間不足':'';
    return {op,selected,list,grades,mats,stones,danger,reason,excluded:selected.length-list.length,stamp:JSON.stringify(list)};
  }
  function commit(s,plan,allow={},confirmed=false){
    if(!plan||plan.used||plan.reason)return false;
    const q=quote(s,plan.selected,plan.op,allow);
    if(q.reason||q.danger&&!confirmed||q.stamp!==plan.stamp||q.list.some((x,i)=>x!==plan.list[i]))return false;
    plan.used=true;
    const removed=new Set(q.list);s.bag=s.bag.filter(x=>!removed.has(x));
    s.stones+=q.stones;for(const [id,n] of Object.entries(q.mats))Alchemy.grant(s,+id,n);
    q.claimed=0;
    if(s.cleanup.claim){
      q.claimed=E.claim(s);
      if(q.claimed)for(const item of s.bag.slice(-q.claimed))item.lock=true;
    }
    return q;
  }
  function autoQuote(s){
    const p=s.cleanup;
    const c=context(s),items=s.bag.filter(x=>x.grade<=p.grade&&(!p.low||E.required(x)<s.level)&&(!p.score||c.score(x)<=p.score)&&(!p.weaker||c.weaker(x)));
    return quote(s,items,p.mode===1?'sell':'break',p);
  }
  function tick(s,out){
    const p=s.cleanup;if(!p.mode||100*s.bag.length<Data.capacity*p.capacity)return;
    const plan=autoQuote(s);
    if(plan.reason){out.cleanReason=plan.reason;return;}
    const q=commit(s,plan,p,true);if(!q)return;
    out[q.op==='sell'?'sold':'recycled']+=q.list.length;
    out.cleaned=(out.cleaned||0)+q.list.length;out.taken=(out.taken||0)+q.claimed;
  }
  return {levels,defaults,valid,rare,permanent,reserved,context,matches,quick,quote,commit,tick,autoQuote};
})();