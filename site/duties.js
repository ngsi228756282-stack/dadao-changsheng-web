'use strict';
const Duties=(()=>{
  const types=[
    ['討伐妖獸',0,8,600],['靈田收成',0,2,1200],['煉成丹藥',0,2,900],['打造玉佩',3,1,1800],['上繳物資',0,6,300],
    ['勘探山道',1,5,900],['鎮守山門',1,10,900],['同門切磋',1,1,900],['師門委託',1,2,1200],['境界考核',0,1,7200]
  ].map(([name,level,base,time])=>({name,level,base,time}));
  const goods=[['靈草束',6,0,5],['極品丹藥',22,1,3],['鎮派玉佩',95,2,1],['傳承信物',16,0,4],['靈脈晶材',40,3,2],['秘丹',50,4,1]];
  const elixirs=['劍心 · 暴擊 +12%','太虛 · 修速 +25%','霞露 · 丹力 +20','百獸 · 攻擊 +20%','地火 · 神通 +35%','金身 · 減傷 +15%','血煞 · 攻擊 +30%','觀星 · 每秒回靈 +8'];
  const day=s=>Math.floor(s.at/86400000);
  function offer(s,id){
    const r=Sects.active(s),t=types[id],b=Sects.schools[s.guild.id];
    const difficulty=1+(r.serial+b.id+id)%3;
    const zone=Data.zoneCap(s.level),special=[0,9,2,6,3,1,7,5][b.id]===id;
    const target=id===5?(r.serial+b.id)%Math.max(1,zone):zone;
    const mat=zone*4+(b.id%2?2:0);
    const need=t.base*(id===9||id===7?1:difficulty);
    const points=10*difficulty+(special?10:0)+(id===9?30:0)+Math.min(3,Math.floor(s.guild.regions[target]/100));
    const reason=s.level<t.level?Data.realms[t.level]:id===1&&!s.home.levels[1]?'需靈田':id===3&&!s.home.levels[5]?'需煉器室':id===8&&!r.master?'需拜師':id===9&&s.level===Data.realms.length-1?'已圓滿':id===6&&!s.home.levels[0]?'需修煉室':'';
    const matchReason=id===7&&(r.wins===9?'已登頂':r.rank<[1,2,4][Math.floor(r.wins/3)]?'須先晉升':'');
    return {id,difficulty,zone:target,mat,need,points,left:t.time,progress:0,reason:reason||matchReason||'',special};
  }
  function accept(s,id){
    const r=Sects.active(s);if(!r||r.quest||r.wait||!Number.isInteger(id)||!types[id])return false;
    const q=offer(s,id);if(q.reason)return false;
    r.quest=q;r.serial=Sects.cap(r.serial+1);return true;
  }
  function add(s,id,n=1,domain=false){
    const q=Sects.active(s)?.quest;
    if(!q||q.id!==id||!Number.isInteger(n)||n<1)return;
    if(id===5&&!domain&&q.zone!==s.zone)return;
    q.progress=Math.min(q.need,q.progress+n);
  }
  function reward(s,points,rep,token=0){
    const r=Sects.active(s);r.points=Sects.cap(r.points+points);r.total=Sects.cap(r.total+points);r.rep=Sects.cap(r.rep+rep);r.token=Sects.cap(r.token+token);
  }
  function claim(s,automatic=false){
    const r=Sects.active(s),q=r?.quest;if(!q)return false;
    if(q.id===4){
      const reserve=Math.max(s.home.reserve,s.guild.reserve||0);
      if((automatic&&(!s.guild.submit||s.guild.mat!==q.mat))||s.lab.mats[q.mat]<q.need+reserve)return false;
      s.lab.mats[q.mat]-=q.need;
    }else if(q.progress<q.need)return false;
    r.quest=null;r.wait=automatic?300:60;r.tasks=Sects.cap(r.tasks+1);
    reward(s,q.points,8*q.difficulty,q.special||q.difficulty===3?2:1);
    s.stones=Sects.cap(s.stones+q.points*3**q.zone,Alchemy.limit);
    const a=Game.stats(s);if(!a.final)s.xp=Math.min(a.goal,s.xp+q.points*a.rate);
    Alchemy.grant(s,q.zone*4+1,q.difficulty);
    if(q.id===8)r.favor=Math.min(100,r.favor+8);
    if(q.id===9){const i=Dao.books.findIndex((b,i)=>b.sect===undefined&&b.level<=s.level&&s.books[i]===-2);if(i>=0)s.books[i]=-1;}
    if(q.id===5||q.id===6)s.guild.regions[q.zone]=Sects.cap(s.guild.regions[q.zone]+5);
    if(q.special)Relations.align(s,s.guild.id,2);
    return true;
  }
  function salary(s,today=day(s)){
    const r=Sects.active(s);if(!r||s.guild.payDay>=today)return false;
    s.guild.payDay=today;s.stones=Sects.cap(s.stones+50*(r.rank+1)**2,Alchemy.limit);reward(s,5+r.rank*2,0,1+r.rank);return true;
  }
  const quota=(s,i)=>goods[i][3]+Math.floor(Sects.active(s).rank/3);
  function buy(s,id){
    const r=Sects.active(s),g=goods[id],b=Sects.schools[s.guild.id];
    if(!r||!Number.isInteger(id)||!g||r.rank<g[2]||r.points<g[1]||day(s)<r.day)return false;
    if(r.day<day(s)){r.day=day(s);r.spent.fill(0);}
    if(r.spent[id]>=quota(s,id))return false;
    const z=Data.zoneCap(s.level);
    if(id===0&&!Alchemy.grant(s,z*4,8))return false;
    if(id===1){const p=[6,4,3,1,5,1,6,2][b.id];if(s.lab.pills[p][3]>=Alchemy.cap)return false;s.lab.pills[p][3]++;}
    if(id===2){if(s.bag.length>=Data.capacity)return false;s.bag.push({slot:2,grade:2,zone:z,value:Math.round(60*2.25**z),affix:b.id%4,sect:b.id,kind:b.id%3,special:[0,1,2,4,3,3,2,1][b.id],req:3});}
    if(id===3)r.token=Sects.cap(r.token+2);
    if(id===4&&!Alchemy.grant(s,z*4+3,1))return false;
    if(id===5){if(r.elixir||s.lab.cd||s.lab.tox>90)return false;r.elixir=300;s.lab.tox+=10;s.lab.cd=5;}
    r.points-=g[1];r.spent[id]++;Bazaar.flow(s,z*4+(id===4?3:0),1);return true;
  }
  function train(s){const r=Sects.active(s);if(!r||r.training||r.token<1)return false;r.token--;r.training=300+60*r.rank;return true;}
  return {types,goods,day,offer,accept,add,reward,claim,salary,buy,quota,train,elixirs};
})();