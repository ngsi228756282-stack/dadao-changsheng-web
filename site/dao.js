'use strict';
// Catalogue indices are persistent save IDs. Append; never reorder.
const Dao=(()=>{
  const tiers=['凡','黃','玄','地','天','仙'],steps=['入門','小成','大成','圓融','化境'];
  const bookXp=[0,60,300,1200,3600],skillXp=[0,10,50,200,600];
  const rank=(xp,limits)=>limits.reduce((n,x)=>n+Number(xp>=x),-1);
  const element=root=>[0,1,2,3,4,2,0,1][root];
  const generates=[2,3,1,4,0],beats=[1,4,3,0,2],enemies=[1,2,0,4,3,2];
  const schools={
    劍修:{attack:18,crit:10,rate:6},法修:{spell:32,regen:3,rate:9},
    體修:{life:35,defense:35,rate:7,guard:6},丹修:{rate:22,healing:40,alchemy:8}
  };
  const labels={attack:'攻擊',crit:'暴擊率',rate:'修速',spell:'神通傷害',regen:'每秒回靈',life:'氣血',defense:'防禦',guard:'減傷',healing:'恢復',alchemy:'丹力助破'};
  const books=[
    ['流光劍訣',0,0,'劍修'],['凝泉心經',0,2,'法修'],['磐石金身',0,4,'體修'],['青囊吐納',0,1,'丹修'],
    ['赤霄劍譜',1,3,'劍修'],['碧海潮生',2,2,'法修'],['地藏真身',3,4,'體修'],
    ['長春丹經',4,1,'丹修'],['太白劍典',4,0,'劍修'],['焚天仙篆',5,3,'法修'],
    ['玄冥不滅',5,2,'體修'],['太乙丹書',5,0,'丹修'],
    ['萬木歸宗',5,1,'劍修'],['坤元劍藏',5,4,'劍修'],['琉璃鍛骨',1,3,'體修'],['玉露回春',2,1,'丹修']
  ].map(([name,tier,el,school])=>{
    const effects=Object.fromEntries(Object.entries(schools[school]).map(([k,v])=>[k,Math.round(v*(1+tier*.35))]));
    const desc=Object.entries(effects).map(([k,v])=>`${labels[k]} +${v}${k==='regen'?'':'%'}`).join('、');
    return {name,tier,element:el,school,effects,desc,level:[0,1,4,7,10,13][tier],price:15*6**tier};
  });
  const skills=[
    ['御劍訣',0,0,14,3,1.65,'額外暴擊率 +15%','sword','blade'],
    ['離火印',3,0,22,5,1.4,'灼燒 3 秒，每秒 45% 攻擊','fight','burn'],
    ['靈龜壁',4,0,20,7,1,'獲得氣血上限 22% 的護盾','robe','shield'],
    ['春風化雨',2,1,18,6,1,'氣血低於 80% 時恢復 24%','lotus','heal'],
    ['蝕骨藤',1,1,16,4,1.15,'中毒 4 秒，每秒 36% 攻擊','jade','poison'],
    ['九霄雷引',0,4,40,6,3.6,'消耗大量靈力，爆發雷擊','portal','thunder'],
    ['明心劍意',0,0,0,0,0,'常駐暴擊率 +10%','sword','keen'],
    ['生生不息',1,1,0,0,0,'每秒恢復 2% 氣血','pill','renew']
  ].map(([name,el,level,cost,cd,mult,desc,glyph,effect])=>({name,element:el,level,cost,cd,mult,desc,glyph,effect,passive:!mult}));
  const innate=(s,id)=>(element(s.root)===books[id].element?Data.balance.affinity:generates[element(s.root)]===books[id].element?Data.balance.generation:1);
  const affinity=(s,id)=>innate(s,id)+(s.tao?.body>=0&&[element(s.root),0,4,0,2,1][s.tao.body]===books[id].element ? .1 : 0);
  books.push(...Legacy.books);skills.push(...Legacy.skills);
  books.push({name:'太虛養命經',tier:2,element:1,school:'長生',level:16,price:0,effects:{rate:32,guard:5},desc:'修速 +32%、減傷 +5%、延壽 200 年'},
    {name:'大乘雷典',tier:2,element:0,school:'雷修',level:22,price:0,effects:{spell:66,crit:12},desc:'神通 +66%、暴擊 +12%'});
  skills.push({name:'虛空法壁',element:4,level:19,cost:28,cd:6,mult:3,desc:'護盾 18% 氣血',glyph:'portal',effect:'void',passive:false},
    {name:'飛仙流光',element:2,level:28,cost:32,cd:5,mult:4,desc:'恢復 18% 氣血',glyph:'lotus',effect:'light',passive:false});
  const eligible=(s,id)=>s.level>=books[id].level&&Legacy.owns(s,books[id],1)&&(books[id].tier<3||innate(s,id)>1);
  const factor=(s,id)=>1+rank(s.skills[id],skillXp)*.1;
  const initial=()=>({version:2,books:books.map(b=>b.tier?-2:-1),manuals:[-1,-1],skills:skills.map(()=>0),
    order:[0],passive:-1,auto:true,mp:100,cool:skills.map(()=>0),shield:0,burn:0,poison:0,focus:0,prepared:false,pity:0});
  function bonuses(s){
    const b={attack:0,defense:s.root===5?30:0,life:0,rate:s.root===7?15:0,spell:s.root===5?15:s.root===6?20:0,
      regen:s.root===7?8:5,crit:s.root===3?30:s.root===6?18:0,guard:s.root===4?30:0,healing:0,alchemy:0};
    if(skills[s.passive]?.effect==='keen')b.crit+=10*factor(s,s.passive);
    s.manuals.forEach((id,i)=>{
      if(id<0)return;
      const power=affinity(s,id)*(i?.5:1)*(1+.15*rank(s.books[id],bookXp));
      for(const [key,v] of Object.entries(books[id].effects))b[key]+=v*power;
    });
    return b;
  }
  function slots(s,id,slot){
    const pair=s.manuals.slice();
    if(pair[1-slot]===id)pair[1-slot]=pair[slot];
    pair[slot]=id;return pair;
  }
  const preview=(s,id,slot)=>{
    const xp=s.books.slice();xp[id]=Math.max(0,xp[id]);
    return Game.stats({...s,books:xp,manuals:slots(s,id,slot)});
  };
  function configure(s,action,id){
    const b=books[id],k=skills[id];
    if(!Number.isInteger(id)||id<0)return false;
    if(action==='auto')s.auto=!s.auto;
    else if(action==='buy'&&b&&b.sect===undefined&&eligible(s,id)&&s.books[id]===-2&&s.stones>=b.price){s.stones-=b.price;s.books[id]=-1;}
    else if(action==='learn'&&b&&s.books[id]===-1&&eligible(s,id))s.books[id]=0;
    else if(['main','sub'].includes(action)&&s.books[id]>=0)s.manuals=slots(s,id,Number(action==='sub'));
    else if(action==='unbook'&&s.manuals.includes(id))s.manuals[s.manuals.indexOf(id)]=-1;
    else if(action==='toggle'&&k&&s.level>=k.level&&Legacy.owns(s,k,2)){
      if(k.passive)s.passive=s.passive===id?-1:id;
      else if(s.order.includes(id))s.order.splice(s.order.indexOf(id),1);
      else if(s.order.length<3)s.order.push(id);else return false;
    }else if(action==='first'&&s.order.includes(id))s.order=[id,...s.order.filter(x=>x!==id)];
    else return false;
    const a=Game.stats(s);s.hp=Math.min(s.hp,a.life);s.shield=Math.min(s.shield,a.life);
    return true;
  }
  function findBook(s,rng,out){
    const pool=books.flatMap((b,i)=>b.sect===undefined&&b.level<=s.level&&b.tier===s.zone&&s.books[i]===-2?[i]:[]);
    if(pool.length&&rng()<.04){const id=pool[Math.floor(rng()*pool.length)];s.books[id]=-1;out.found.push(id);}
  }
  const match=(el,z,target=enemies[z])=>beats[el]===target?Data.balance.advantage:beats[target]===el?Data.balance.weakness:1;
  return {tiers,steps,books,skills,bookXp,skillXp,rank,initial,element,affinity,eligible,preview,configure,bonuses,findBook,factor,match,enemies};
})();