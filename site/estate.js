'use strict';
const Estate=(()=>{
  const tiers=['凡俗居所','山野洞府','靈氣洞府','靈脈福地','洞天福地','小千世界','大千世界','無上仙境'];
  const buildings=[
    ['修煉室',0,'供氣提升修速，聚靈陣可放大效果'],['靈田',0,'每級開墾兩畦，靈泉灌溉增產'],
    ['聚靈陣',1,'提升濃度，切換吐納、催生或百工陣'],['靈泉',1,'產水灌田，滋養氣血與靈力'],
    ['煉丹房',2,'縮短每爐時間，開放按庫存補丹'],['煉器室',3,'打造、強化、分解裝備，供氣加速'],
    ['藏經閣',4,'供氣時增進主輔功法熟練度'],['靈獸園',4,'孵化與餵養靈獸，提升靈獸成長'],
    ['靈石礦脈',1,'供氣開採靈石，強化靈脈產氣'],['天材地寶園',7,'供氣凝聚天材地寶，提高靈草變異率'],
    ['護府大陣',10,'供氣減少戰鬥傷害並強化礦脈']
  ].map(([name,level,desc],id)=>({name,level,desc,zone:Math.ceil(level/3),id}));
  const gates=[0,1,4,7,10,13,19,28,99],targets=[0,3,10,20,34,50,68,88];
  const herbs=Alchemy.materials.flatMap((m,i)=>i%4<2?[i]:[]);
  const ages=['當季','千年','萬年'],arrays=['吐納陣','催生陣','百工陣'],uses=['修行','田園','百工'];
  const initial=()=>({...Workshop.initial(),tier:0,levels:buildings.map(()=>0),work:null,clock:0,
    seeds:herbs.map((_,i)=>i===0?6:i===1?2:0),plots:Array(14).fill(null),water:3,qi:0,priority:[0,1,2],mode:0,
    power:[false,false,false],spent:0,gem:0,chosen:0,age:0,
    auto:{sow:false,water:false,harvest:false,brew:false,forge:false,feed:false},recipe:0,target:10,reserve:0,bank:0,order:[0,1,2],
    totals:{mine:0,water:0,gems:0,harvest:0,mutant:0,brew:0,forge:0,feed:0,collect:0}});
  const sum=h=>h.levels.reduce((a,b)=>a+b,0);
  const max=h=>2+h.tier;
  const capacity=h=>Math.min(14,2*h.levels[1],3+h.tier*3);
  const vein=h=>1+h.levels[8]+h.tier;
  const concentration=h=>100+10*h.tier+6*h.levels[2];
  const income=h=>vein(h)+h.levels[2];
  const storage=h=>20+vein(h)*10;
  const array=(h,i)=>h.levels[2]&&h.mode===i?1:0;
  function supply(h){
    const b=h.levels;
    h.qi=Math.min(storage(h),h.qi+income(h));h.spent=0;
    const cost=[(b[0]?2:0)+(b[6]?1:0),h.plots.some(p=>p&&p.growth<duration(p))?2:0,
      (b[8]?2:0)+(b[9]?2:0)+(b[10]?1:0)+(h.forge?1:0)];
    for(const i of h.priority){const c=cost[i];h.power[i]=c>0&&h.qi>=c;if(h.power[i]){h.qi-=c;h.spent+=c;}}
  }
  const duration=p=>(60+Math.floor(p.seed/2)*30+(p.seed%2)*60)*[1,10,60][p.age]*100;
  const price=seed=>Alchemy.materials[herbs[seed]].price*2;
  function sow(s,i,seed,age){
    const h=s.home,m=Alchemy.materials[herbs[seed]];
    if(!Number.isInteger(i)||i<0||i>=capacity(h)||h.plots[i]||!Number.isInteger(seed)||!m||!h.seeds[seed]||s.level<m.level||!Number.isInteger(age)||age<0||age>Math.min(h.tier,2))return false;
    h.seeds[seed]--;h.plots[i]={seed,age,growth:0,wet:false};return true;
  }
  function harvest(s,i,rng){
    const h=s.home,p=h.plots[i];if(!p||p.growth<duration(p))return 0;
    const mat=herbs[p.seed],mutant=rng()<.04+.02*h.levels[9];
    const amount=(3+h.tier+Number(p.wet)+Number(s.guild.id===2)+Number(Legacy.has(s,2)))*[1,12,85][p.age];
    if(!Alchemy.grant(s,mat,amount))return 0;
    Bazaar.flow(s,mat,-1);
    if(mutant)Alchemy.grant(s,mat+(mat%4?2:1),1+p.age);
    if(p.age)Alchemy.grant(s,mat-mat%4+3,p.age**2);
    h.seeds[p.seed]=Math.min(Alchemy.cap,h.seeds[p.seed]+1);h.plots[i]=null;Duties.add(s,1);
    return mutant?2:1;
  }
  function tend(s,action,i,rng=Math.random){
    const h=s.home;
    if(!Number.isInteger(i)||i<0)return false;
    if(action==='seed'&&i<herbs.length&&s.level>=Alchemy.materials[herbs[i]].level&&h.seeds[i]<Alchemy.cap&&s.stones>=price(i)){
      s.stones-=price(i);h.seeds[i]++;return true;
    }
    if(action==='mode'&&i<3&&h.levels[2]){h.mode=i;return true;}
    if(action==='priority'&&i<3){h.priority=[i,...h.priority.filter(v=>v!==i)];return true;}
    if(action==='chosen'&&i<herbs.length&&s.level>=Alchemy.materials[herbs[i]].level){h.chosen=i;return true;}
    if(action==='age'&&i<=Math.min(h.tier,2)){h.age=i;return true;}
    if(i===99){let count=0;for(let j=0;j<capacity(h);j++)if(tend(s,action,j,rng))count++;return count;}
    if(i>=capacity(h))return false;
    if(action==='sow')return sow(s,i,h.chosen,h.age);
    if(action==='harvest')return harvest(s,i,rng);
    const p=h.plots[i];
    if(action==='water'&&p&&!p.wet&&h.water&&p.growth<duration(p)){p.wet=true;h.water--;return true;}
    return false;
  }
  function produce(s,out){
    const h=s.home,b=h.levels;
    if(s.guild.id===4)h.qi=Math.min(storage(h),h.qi+2);
    if(Chronicle.active(s,4))h.qi=Math.min(storage(h),h.qi+2);
    supply(h);
    if(b[3]){
      const water=Math.min(50+50*b[3]-h.water,b[3]+h.tier);h.water+=water;out.water+=water;
      s.mp=Math.min(100,s.mp+b[3]);
      if(!s.rest)s.hp=Math.min(Game.stats(s).life,s.hp+2*b[3]);
    }
    const speed=concentration(h)+(h.power[1]?40+30*array(h,1):0)+4*b[3];
    for(const p of h.plots)if(p)p.growth=Math.min(duration(p),p.growth+10*(speed+(p.wet?50:0)));
    if(h.power[2]){
      const stones=Math.min(Alchemy.limit-s.stones,b[8]*(1+h.tier+array(h,2)+b[10]));
      s.stones+=stones;out.mine+=stones;
      h.gem+=b[9]*(1+array(h,2));
      if(h.gem>=90){h.gem-=90;if(Alchemy.grant(s,Data.zoneCap(s.level)*4+3,1))out.gems++;}
    }
  }
  function modify(s,b){
    const h=s.home;
    if(h.power[0])b.rate+=h.levels[0]*(5+array(h,0)*3)*concentration(h)/100;
    if(h.power[2])b.guard+=h.levels[10]*2;
  }
  const jobs=['煉丹','煉器','餵養'];
  const requires={sow:1,water:3,harvest:1,brew:4,forge:5,feed:7};
  function policy(s,key,value){
    const h=s.home;
    if(Object.hasOwn(requires,key)&&h.levels[requires[key]]){h.auto[key]=!h.auto[key];return true;}
    if(!Number.isInteger(value)||value<0)return false;
    if(key==='order'&&value<3)h.order=[value,...h.order.filter(i=>i!==value)];
    else if(key==='recipe'&&s.lab.known[value])h.recipe=value;
    else if(key==='target'&&value>0&&value<=999)h.target=value;
    else if(['reserve','bank'].includes(key)&&value<=1e8)h[key]=value;
    else return false;
    return true;
  }
  const enough=(s,needs,fee=0)=>s.stones>=fee+s.home.bank&&needs.every(([id,n])=>s.lab.mats[id]>=n+Math.max(s.home.reserve,s.guild.reserve||0));
  function refill(s){
    const h=s.home,id=h.recipe;
    if(s.lab.queue.length)return '佇列運作中';
    if(s.lab.pills[id].reduce((n,v)=>n+v,0)>=h.target)return '庫存達標';
    if(!enough(s,Alchemy.recipes[id].needs))return '缺料或保留中';
    return Alchemy.action(s,'brew',id)?'已補單':'等待解鎖';
  }
  const report=()=>({mine:0,water:0,gems:0,harvest:0,mutant:0,brew:0,forge:0,feed:0,collect:0,completed:[],status:[]});
  function tick(s,rng,out){
    const h=s.home,finished=progress(h,1);
    if(finished)out.completed.push(finished);
    if(++h.clock<10)return false;
    h.clock=0;if(!h.levels.some(Boolean))return false;
    const delta=report();produce(s,delta);
    for(let i=0;i<capacity(h);i++){
      const result=h.auto.harvest&&harvest(s,i,rng);
      if(result){delta.harvest++;if(result===2)delta.mutant++;}
      if(h.auto.sow&&!h.plots[i])sow(s,i,h.chosen,h.age);
      if(h.auto.water)tend(s,'water',i);
    }
    Workshop.pulse(s,rng,delta);out.completed.push(...delta.completed);
    for(const i of h.order){
      if(!i&&h.auto.brew){out.status[0]=refill(s);if(out.status[0]==='已補單')delta.brew++;}
      if(i===1&&h.auto.forge)out.status[1]=h.forge?'打造中':Workshop.change(s,'craft',1,true)?'已補單':'缺料、保留或滿袋';
      if(i===2&&h.auto.feed){
        const p=h.animals[h.pet];
        if(p&&p.food<=15&&Workshop.change(s,'feed',h.pet,true)){delta.feed++;out.status[2]='已餵養';}
        else out.status[2]=!p?'未出戰':p.food>15?'飽足':'缺料或保留中';
      }
    }
    for(const k of Object.keys(h.totals)){
      out[k]+=delta[k];h.totals[k]=Math.min(Alchemy.limit,h.totals[k]+delta[k]);
    }
    return true;
  }
  function plan(s,id){
    const h=s.home,upgrade=id===11,b=buildings[id],n=upgrade?h.tier+1:h.levels[id]+1;
    if(!upgrade&&!b)return null;
    const level=upgrade?gates[n]:b.level,zone=upgrade?Math.min(5,n-1):b.zone;
    const cost=upgrade?80*5**(n-1):Math.round((8+id*3)*2.2**(n-1)*2**zone);
    const mat=zone*4+(upgrade||n>=5?3:n>=3?1:id%2?0:2),count=upgrade?n:n>=5?n-4:n;
    const time=upgrade?60*n*n:10*Math.ceil(n*n*(1+zone*.4));
    const reason=level>=Data.realms.length?'飛升後開放':!upgrade&&n>max(h)?'須提升洞府品階':s.level<level?`需${Data.realms[level]}`:
      upgrade&&sum(h)<targets[n]?`建設 ${sum(h)} / ${targets[n]}`:h.work?'施工中':s.stones<cost||s.lab.mats[mat]<count?'資源不足':'';
    return {n,level,cost,mat,count,time,reason};
  }
  function build(s,id){
    if(!Number.isInteger(id)||id<0||id>11)return false;
    const p=plan(s,id);if(p.reason)return false;
    s.stones-=p.cost;s.lab.mats[p.mat]-=p.count;s.home.work={id,left:p.time};return true;
  }
  function progress(h,seconds){
    const w=h.work;if(!w||(w.left-=seconds)>0)return '';
    h.work=null;
    if(w.id===11)return tiers[++h.tier];
    return buildings[w.id].name+' · '+(++h.levels[w.id])+' 級';
  }
  function valid(s,int){
    const h=s.home;if(!h||!int(h.tier,7)||s.level<gates[h.tier]||!int(h.clock,9))return false;
    if(!Array.isArray(h.levels)||h.levels.length!==11||!h.levels.every((n,i)=>int(n,max(h))&&(!n||s.level>=buildings[i].level))||sum(h)<targets[h.tier])return false;
    if(!int(h.water,50+50*h.levels[3])||!int(h.qi,storage(h))||!int(h.gem,89)||!int(h.spent,11)||!int(h.mode,2)||!int(h.chosen,11)||!int(h.age,Math.min(2,h.tier)))return false;
    const list=(arr,n,fn)=>Array.isArray(arr)&&arr.length===n&&arr.every(fn);
    if(!list(h.order,3,i=>int(i,2))||new Set(h.order).size!==3||!int(h.bank,1e8)||!int(h.reserve,1e8)||!int(h.target,999,1)||!int(h.recipe,Alchemy.recipes.length-1)||!s.lab.known[h.recipe])return false;
    if(!h.auto||!Object.keys(requires).every(k=>typeof h.auto[k]==='boolean'&&(!h.auto[k]||h.levels[requires[k]])))return false;
    const keys=Object.keys(initial().totals);
    if(!h.totals||Object.keys(h.totals).length!==keys.length||!keys.every(k=>int(h.totals[k],Alchemy.limit)))return false;
    if(!list(h.priority,3,i=>int(i,2))||new Set(h.priority).size!==3||!list(h.power,3,x=>typeof x==='boolean')||!list(h.seeds,12,n=>int(n,Alchemy.cap)))return false;
    if(!list(h.plots,14,(p,i)=>p===null||(p&&i<capacity(h)&&int(p.seed,11)&&s.level>=Alchemy.materials[herbs[p.seed]].level&&int(p.age,Math.min(h.tier,2))&&int(p.growth,duration(p))&&typeof p.wet==='boolean')))return false;
    if(!Workshop.valid(s,int))return false;
    if(h.work===null)return true;
    if(!h.work||!int(h.work.id,11))return false;
    const p=plan(s,h.work.id);return p.reason==='施工中'&&int(h.work.left,p.time,1);
  }
  return {tiers,buildings,initial,sum,max,plan,build,progress,valid,targets,gates,herbs,ages,arrays,uses,capacity,vein,concentration,income,storage,duration,price,tend,produce,modify,array,policy,enough,jobs,report,tick};
})();