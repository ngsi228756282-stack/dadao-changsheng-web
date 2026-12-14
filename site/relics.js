'use strict';
const Relics=(()=>{
  const schools=[['上古劍仙','暴擊追加一段攻擊'],['五行道法','穿透同屬抗性'],['丹道宗師','服用探索補給額外清除 8 丹毒'],['神獸血脈','出戰靈獸每招協擊'],['上古煉器','兩倍破盾與秘鍛技法'],['肉身成聖','首招後生成 15% 氣血護盾'],['魔道秘典','半血下傷害翻倍並吸血'],['空間神通','每四招全技能冷卻減二'],['雷霆道法','每三招落雷並打斷蓄力']];
  const sets=[['斷虹','劍修','暴擊後使敵虛弱一招'],['磐山','體修','每四招獲雙倍防禦護盾'],['星河','法修','每次施法回靈 6'],['百靈','御獸','有靈獸時隔招協擊'],['長春','丹修','每四招回復 8% 氣血']];
  const inc=(x,key,n=1)=>x[key]=Sects.cap(x[key]+n);
  function stones(s,n){n=Math.min(Alchemy.limit-s.stones,n);s.stones+=n;inc(s.path.totals,'stones',n);}
  function material(s,id,n){
    n=Math.min(n,Alchemy.cap-s.lab.mats[id]);if(!Alchemy.grant(s,id,n))return;
    inc(s.path.totals,'materials',n);s.path.treasures|=1<<id;
  }
  function grant(s,area,rng,relic=false,slot=Math.floor(rng()*12),crafted=false){
    const x=s.path,zone=Math.min(Math.ceil(s.level/3),Atlas.areas[area].zone),set=area%5;
    const grade=relic?3:Math.min(3,1+Math.floor(rng()*2.2));
    if(relic)slot=2;
    const item={...Equipment.roll(s,slot,zone,grade,rng,'set'),set};
    const keep=!crafted&&(item.grade>=2||relic);
    if(!crafted&&!keep&&(item.grade<x.filter||s.bag.length>=Data.capacity)){
      material(s,zone*4+2,1);return '篩選或滿袋 · 回收妖材';
    }
    const full=s.bag.length>=Data.capacity;
    if(full&&(!keep||!Equipment.hold(s,item)))return crafted?false:'待領已滿 · 裝備暫停掉落';
    if(relic){item.relic=area;x.relics|=1<<area;}
    if(!full)s.bag.push(item);x.sets[set]|=1<<slot;inc(x.totals,'drops');return (full?'待領 · ':'')+label(item);
  }
  const label=item=>item.relic!==undefined?Atlas.areas[item.relic].relic+'寶印':sets[item.set][0]+Data.slots[item.slot];
  function forge(s,area,slot,rng=Math.random){
    const x=s.path,a=Atlas.areas[area];if(!a||!Number.isInteger(area)||!Number.isInteger(slot)||slot<0||slot>11||!s.home.levels[5]||s.bag.length>=Data.capacity)return false;
    const cost=x.legacy===4?3:5,m=a.zone*4+2;
    if(s.level<a.level||x.shards[area]<cost||s.lab.mats[m]<3+Math.max(x.reserve,s.home.reserve,s.guild.reserve)||s.stones<100+s.home.bank)return false;
    x.shards[area]-=cost;s.lab.mats[m]-=3;s.stones-=100;return grant(s,area,rng,false,slot,true);
  }
  function attune(s,id){const x=s.path;if(!Number.isInteger(id)||!schools[id]||x.fragments[id]<5)return false;x.legacy=x.legacy===id?-1:id;return true;}
  function victory(s,r,rng){
    const x=s.path,a=Atlas.areas[r.id],boss=r.node>=5,z=Math.min(a.zone,Math.ceil(s.level/3));
    if(Chronicle.active(s,1))material(s,4*z+1,1);
    if(boss&&r.id>=8&&Chronicle.active(s,8))inc(x.fragments,r.id%9);
    if(s.realm.companion>=0){
      const p=s.realm.people[s.realm.companion];p.quests=Chronicle.clamp(p.quests+1);
      if(boss){p.bond=Math.min(100,p.bond+1);material(s,4*z+1,p.relation===1?2:1);}
    }
    Bazaar.flow(s,4*z+2,-1);
    x.seen[r.id]|=1<<(r.node>=5?r.node-2:r.node-1);inc(x.totals,'wins');
    material(s,boss&&z===a.zone?a.mat:4*z+(boss?3:r.node===3?1:2),r.node===2?2:1);
    stones(s,3**z*(boss?12:2));
    if(boss||r.node===3){inc(x.shards,r.id);inc(x.fragments,r.id%9,r.node===6?2:1);}
    if(boss&&r.id>=8)Heaven.gain(s,5,r.id%9);
    if(boss||rng()<.12)return grant(s,r.id,rng,boss&&rng()<(r.node===6?.45:.18));
    return '戰勝 · 已拾取妖材';
  }
  return {schools,sets,inc,material,stones,grant,label,forge,attune,victory};
})();