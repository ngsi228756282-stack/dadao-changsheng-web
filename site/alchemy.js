'use strict';
const Alchemy=(()=>{
  const {materials,recipes,thresholds,kilns,qualities}=Formulas;
  const cap=1e9,limit=1e14,cycle=900;
  const stock=()=>materials.map(m=>m.stock);
  const zeros=()=>recipes.map(()=>0);
  function initial(){
    const mats=materials.map(()=>0);mats.splice(0,4,16,4,6,1);
    return {mats,pills:recipes.map(()=>qualities.map(()=>0)),known:recipes.map((_,i)=>i<4),owned:kilns.map((_,i)=>!i),
      kiln:0,stock:stock(),refresh:cycle,queue:[],remaining:0,total:0,xp:0,tox:0,decay:0,auto:zeros(),cd:0,
      buffs:zeros(),potency:zeros(),permanent:zeros(),gate:0};
  }
  const rank=s=>Dao.rank(s.lab.xp,thresholds);
  const sale=(id,q)=>Math.max(1,Math.floor(recipes[id].needs.reduce((v,[m,n])=>v+materials[m].price*n,0)*(.24+.1*q)));
  function info(s,id){
    const l=s.lab,r=recipes[id],k=kilns[l.kiln],n=rank(s),dan=Game.stats(s).alchemy;
    const available=l.known[id]&&s.level>=r.level&&n>=r.rank&&l.queue.length<12;
    const max=available?Math.min(50,...r.needs.map(([m,count])=>Math.floor(l.mats[m]/count))):0;
    const chance=Math.min(99,85+n*2-r.zone*5+k.chance+Math.floor(dan/3));
    const time=Math.ceil((8+r.zone*6+id%4*2)*100/(100+n*4+k.speed+6*s.home.levels[4]));
    return {chance,time,max};
  }
  // External harvest sources share the same bounded stack operation.
  function grant(s,id,n){
    if(!Number.isSafeInteger(id)||!materials[id]||!Number.isSafeInteger(n)||n<1||n>cap)return false;
    const l=s.lab;if(l.mats[id]>=cap)return false;
    l.mats[id]=Math.min(cap,l.mats[id]+n);return true;
  }
  function gather(s,rng,out){
    const roll=rng(),base=s.zone*4;
    if(roll<.7){
      const id=base+(roll<.025?3:roll<.12?1:roll<.33?2:0),amount=id===base?2:1;
      if(grant(s,id,amount))out.herbs[id]=(out.herbs[id]||0)+amount;
    }
    if(rng()<.015){
      const id=recipes.findIndex((r,i)=>r.zone===s.zone&&!s.lab.known[i]&&rank(s)>=r.rank);
      if(id>=0){s.lab.known[id]=true;out.formulas.push(id);}
    }
  }
  function start(s){
    const l=s.lab;l.total=l.remaining=l.queue.length?info(s,l.queue[0].id).time:0;
  }
  function finish(s,rng,out){
    const l=s.lab,job=l.queue[0],id=job.id,r=recipes[id],n=rank(s);
    if(rng()*100<info(s,id).chance){
      const luck=kilns[l.kiln].luck+n*1.5+bonus(s,'luck')+Dao.bonuses(s).alchemy/4;
      const roll=rng()*100,q=roll<1+luck*.15?4:roll<6+luck*.38?3:roll<22+luck*.7?2:roll<55+luck?1:0;
      l.pills[id][q]=Math.min(cap,l.pills[id][q]+1);out.made++;out.result={id,q};
      Duties.add(s,2);Duties.add(s,8);
      if(q>=3)out.rare++;
    }else{
      // Lose half of the common herb; recover every scarce ingredient.
      r.needs.forEach(([m,v],i)=>grant(s,m,i?v:Math.floor(v/2)));
      out.failed++;out.result={id,q:-1};
    }
    l.xp=Math.min(thresholds.at(-1),l.xp+2+r.zone*2);
    for(const [m] of r.needs)Bazaar.flow(s,m,1);
    if(rank(s)>n)out.levels.push(Formulas.ranks[n+1]);
    if(!--job.count)l.queue.shift();start(s);
  }
  const index=Object.fromEntries(recipes.map((r,id)=>[r.effect,id]));
  function bonus(s,effect){return s.lab.potency[index[effect]]||0;}
  function modify(s,b){
    for(const key of ['rate','attack','defense','guard','crit','spell','life','regen','healing'])b[key]+=bonus(s,key);
    b.attack+=bonus(s,'base')+bonus(s,'power');b.defense+=bonus(s,'base');
    b.spell+=bonus(s,'mastery')+bonus(s,'power');
    if(s.lab.tox>=70)b.rate-=15;
  }
  function use(s,id,q){
    const l=s.lab,r=recipes[id],a=Game.stats(s),e=r.effect;
    if(!l.pills[id][q]||s.level<r.level||l.cd||l.buffs[id]||l.permanent[id]>=5)return false;
    const tox=Math.max(0,r.tox-q*2);
    if(l.tox+tox>100)return false;
    const factor=1+q*.15,value=Math.round(r.value*factor);
    if(r.duration){l.buffs[id]=Math.ceil(r.duration*factor);l.potency[id]=value;}
    else switch(e){
      case 'hp':if(s.hp>=a.life||s.rest)return false;s.hp=Math.min(a.life,s.hp+Math.ceil(a.life*value*a.healing/100));break;
      case 'mp':if(s.mp>=100)return false;s.mp=Math.min(100,s.mp+value);break;
      case 'clean':if(!l.tox&&!s.tao.demon)return false;l.tox=Math.max(0,l.tox-value);s.tao.demon=Math.max(0,s.tao.demon-15);break;
      case 'shield':{
        const shield=Math.ceil(a.life*value/100);if(s.rest||s.shield>=shield)return false;s.shield=shield;break;
      }
      case 'gate':if(s.level!==r.gate||l.gate||Game.gate(s).chance>=100)return false;l.gate=value;break;
      case 'focus':{
        const need=Game.gate(s).need;if(s.xp!==a.goal||s.focus>=need)return false;
        s.focus=Math.min(need,s.focus+value);break;
      }
      case 'base':case 'life':case 'mastery':l.permanent[id]++;l.potency[id]+=value;break;
      default:return false;
    }
    l.tox+=tox;if(l.tox>=70&&tox)s.tao.demon=Math.min(100,s.tao.demon+3);l.cd=5;l.pills[id][q]--;return true;
  }
  function automatic(s,a,out){
    const l=s.lab;
    for(let id=0;id<recipes.length;id++){
      const rule=l.auto[id];if(!rule||l.buffs[id])continue;
      const r=recipes[id],q=l.pills[id].findIndex(n=>n>s.tao.reserve);if(q<0)continue;
      if(r.effect!=='clean'&&l.tox+Math.max(0,r.tox-q*2)>=70)continue;
      const trigger=r.effect==='hp'?s.hp<a.life*rule/4:r.effect==='mp'?s.mp<rule*20:
        r.effect==='clean'?l.tox>=20+20*rule:rule===1||(rule===2?(s.tao.sky||s.fighting&&!s.tao.quiet)&&!s.rest:!a.final&&s.xp<a.goal);
      if(trigger&&use(s,id,q)){out.used++;out.lastUse=id;return true;}
    }
    return false;
  }
  function tick(s,a,rng,out){
    const l=s.lab;let changed=false;
    if(!--l.refresh){l.stock=stock();l.refresh=cycle;}
    if(l.cd)l.cd--;
    if(l.tox&&++l.decay>=20){l.decay=0;l.tox--;changed=l.tox===69;}
    if(l.queue.length&&!--l.remaining)finish(s,rng,out);
    if(!s.path.run&&!l.cd&&automatic(s,a,out))changed=true;
    return changed;
  }
  function expire(s){
    let changed=false;
    for(let i=0;i<s.lab.buffs.length;i++)if(s.lab.buffs[i]&&!--s.lab.buffs[i]){
      s.lab.potency[i]=0;changed=true;
    }
    return changed;
  }
  function action(s,key,id,n=1,q=0){
    if(!Number.isInteger(id)||id<0||!Number.isSafeInteger(n)||n<0||n>cap||(!n&&key!=='rule')||!Number.isInteger(q)||!qualities[q])return false;
    const l=s.lab,m=materials[id],r=recipes[id],k=kilns[id];
    switch(key){
      case 'brew':
        if(!r||info(s,id).max<n)return false;
        for(const [mat,v] of r.needs)l.mats[mat]-=v*n;
        l.queue.push({id,count:n});if(l.queue.length===1)start(s);break;
      case 'cancel':{
        const job=l.queue[id];if(!job)return false;
        if(recipes[job.id].needs.some(([m,v])=>l.mats[m]+v*job.count>cap))return false;
        for(const [mat,v] of recipes[job.id].needs)grant(s,mat,v*job.count);
        l.queue.splice(id,1);if(!id)start(s);break;
      }
      case 'learn':
        if(!r||l.known[id]||rank(s)<r.rank||s.level<r.level||s.stones<r.price)return false;
        s.stones-=r.price;l.known[id]=true;break;
      case 'kiln':
        if(!k||s.level<k.level||l.kiln===id)return false;
        if(!l.owned[id]){if(s.stones<k.price)return false;s.stones-=k.price;l.owned[id]=true;}
        l.kiln=id;break;
      case 'buy':case 'sell':return Bazaar.shop(s,id,n,key==='buy');
      case 'sellPill':
        if(!r||l.pills[id][q]<n||s.stones+n*sale(id,q)>limit)return false;
        l.pills[id][q]-=n;s.stones+=n*sale(id,q);break;
      case 'rule':if(!r||n>r.auto.length)return false;l.auto[id]=n;break;
      case 'use':return !!r&&use(s,id,q);
      default:return false;
    }
    return true;
  }
  return {...Formulas,cap,limit,cycle,rank,initial,action,grant,info,bonus,modify,gather,sale,tick,expire};
})();