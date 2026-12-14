'use strict';
const Bonds=(()=>{
  const C=Chronicle;
  const relation=p=>['','結義','師徒','道侶'][p.relation]||(p.bond<=-50?'仇敵':p.bond<0?'競爭對手':p.bond>=60?'知己':p.bond>=30?'道友':p.bond>=10?'相識':'陌生修士');
  const actions=['贈茶','易物','同行','助陣','論道','切磋','結義','拜師','結為道侶','傳功','雙修','交流典籍','和解','解除契約'];
  function act(s,id,key){
    const w=s.realm,p=w.people[id],v=C.profile(id),now=C.time(s),master=s.manuals[0];
    if(!Number.isInteger(id)||!p||!Number.isInteger(key)||!actions[key]||p.until>now)return false;
    const floor=Math.max(s.home.reserve,s.guild.reserve,s.path.reserve,s.tao.reserve);
    let gain=5+(key===id%5?5:0)+(p.sect>=0&&p.sect===s.guild.id?2:0);
    const fee=key===0?30:key===1?(p.bond>=60?12:25):0;
    if(fee&&(s.stones<fee+Bazaar.reserve(s)||p.cash+fee>Alchemy.limit))return false;
    if(p.bond<0&&![0,5,12].includes(key))return false;
    switch(key){
      case 0:break;
      case 1:if(!p.goods||!Alchemy.grant(s,0,p.bond>=60?6:4))return false;p.goods--;break;
      case 2:if(p.bond<30)return false;w.companion=w.companion===id?-1:id;break;
      case 3:if(s.lab.mats[0]<floor+3)return false;s.lab.mats[0]-=3;p.goods+=3;p.rep=C.clamp(p.rep+2);gain+=4;break;
      case 4:Heaven.gain(s,3+Math.floor(Math.max(0,p.bond)/10));p.law=C.clamp(p.law+3);break;
      case 5:if(p.relation)return false;gain=-15;Heaven.gain(s,7);if(w.companion===id)w.companion=-1;break;
      case 6:if(p.bond<60||p.relation)return false;p.relation=1;w.companion=id;break;
      case 7:if(p.bond<35||p.level<=s.level||w.mentor>=0||p.relation)return false;p.relation=2;w.mentor=id;break;
      case 8:if(p.bond<80||w.partner>=0||p.relation)return false;p.relation=3;w.partner=id;break;
      case 9:if(w.mentor!==id||master<0||s.books[master]>=3600)return false;s.books[master]=Math.min(3600,s.books[master]+p.level*12);s.tao.demon=Math.max(0,s.tao.demon-10);break;
      case 10:if(w.partner!==id)return false;Heaven.gain(s,30);Heaven.gain(s,20,s.tao.sub);p.law=C.clamp(p.law+50);s.tao.mind=Math.min(100,s.tao.mind+4);s.tao.demon=Math.max(0,s.tao.demon-12);break;
      case 11:if(p.bond<60||s.books[p.book]!==-2||!Dao.eligible(s,p.book))return false;s.books[p.book]=-1;break;
      case 12:if(p.bond>=0)return false;gain=20;break;
      case 13:if(!p.relation)return false;p.relation=0;for(const k of ['partner','mentor','companion'])if(w[k]===id)w[k]=-1;gain=-10;break;
    }
    s.stones-=fee;p.cash+=fee;p.bond=C.clamp(p.bond+gain,100,-100);p.until=now+([9,10,11].includes(key)?300:30);
    if(id<8&&key!==5)s.guild.records[id].favor=C.clamp(s.guild.records[id].favor+2,100);
    C.note(w,now,5,`${v.name} · ${actions[key]} · ${relation(p)}`,key>=6&&key<=8);
    return true;
  }
  function rank(s,key){
    const w=s.realm,a=Game.stats(s);
    if(key===2)return w.houses.map((b,i)=>[Sects.schools[i].name,C.power(s,i).value]).sort((a,b)=>b[1]-a[1]);
    const rows=w.people.map((p,i)=>[C.profile(i).name,[p.level,C.strength(p),0,p.cash,p.alchemy,p.smith,p.quests,p.tower,p.law,p.rep][key]]);
    const sum=arr=>arr.reduce((v,n)=>v+n,0);
    rows.push([s.name+'（我）',[s.level,Math.round(a.attack+a.defense+a.life/10),0,s.stones,s.lab.xp,s.home.smith,s.path.totals.clears,s.path.tower,sum(s.tao.laws),sum(s.guild.regions)+sum(s.guild.records.map(r=>r.rep))][key]]);
    return rows.sort((a,b)=>b[1]-a[1]);
  }
  return {relation,actions,act,rank};
})();