'use strict';
const Workshop=(()=>{
  const pets=[
    {name:'霜牙',blood:'嘯月狼',type:'戰鬥',skill:'月襲 · 每三擊追擊',art:0},
    {name:'青羽',blood:'尋珍鷹',type:'生產',skill:'巡山 · 採集當區靈草',art:2},
    {name:'墨影',blood:'回春豹',type:'輔助',skill:'回春 · 恢復氣血與靈力',art:3}
  ];
  const patterns=Equipment.slots.map(x=>x.name),affixes=Equipment.lines.map(v=>v[0]);
  const initial=()=>({forge:null,slot:0,zone:0,smith:0,pet:-1,animals:pets.map(()=>({stage:0,food:0,xp:0})),hatch:0,petClock:0,hits:0});
  const level=p=>Math.min(10,1+Math.floor(Math.sqrt(p.xp/10)));
  const grade=p=>Math.floor((level(p)-1)/3);
  const active=h=>h.pet>=0&&h.animals[h.pet].stage===2&&h.animals[h.pet].food>0;
  const value=Equipment.value,traits=Equipment.bonus,scrap=item=>4*item.zone+2;
  const smith=h=>Math.min(10,Math.floor(Math.sqrt(h.smith/5)));
  const blueprint=h=>({cost:12*3**h.zone,needs:[[4*h.zone+2,3],[4*h.zone,4]],time:Math.max(2,5+h.zone-h.levels[5])});
  function craft(s,n,auto=false){
    const h=s.home,b=blueprint(h);
    if(!h.levels[5]||h.forge||!Number.isInteger(n)||n<1||n>10||n+s.bag.length>Data.capacity)return false;
    if(s.stones<b.cost*n+(auto?h.bank:0)||b.needs.some(([m,v])=>s.lab.mats[m]<v*n+(auto?Math.max(h.reserve,s.guild.reserve):0)))return false;
    s.stones-=b.cost*n;for(const [m,v] of b.needs)s.lab.mats[m]-=v*n;
    h.forge={zone:h.zone,slot:h.slot,left:b.time,time:b.time,count:n};return true;
  }
  function change(s,key,id,auto=false){
    if(!Number.isInteger(id)||id<0)return false;
    const h=s.home,p=h.animals[id],item=s.bag[id],garden=h.levels[7];
    if(key==='slot'&&id<patterns.length)h.slot=id;
    else if(key==='zone'&&id<=Data.zoneCap(s.level))h.zone=id;
    else if(key==='craft')return craft(s,id,auto);
    else if(key==='break'&&item&&h.levels[5]){
      if(Equipment.protectedItem(s,item)||!Alchemy.grant(s,scrap(item),1))return false;
      s.bag.splice(id,1);
    }else if(key==='plus'&&item&&h.levels[5]){
      return Equipment.improve(s,item,'plus');
    }else if(key==='egg'&&garden&&p&&!p.stage&&s.stones>=150){s.stones-=150;p.stage=1;}
    else if(key==='hatch'&&garden&&p?.stage===1&&!h.hatch){h.hatch=id+1;p.stage=3;h.petClock=6;}
    else if(key==='pet'&&garden&&p?.stage===2){h.pet=id;h.hits=0;}
    else if(key==='feed'&&garden&&p?.stage===2&&p.food<=90){
      const m=s.lab.mats.findIndex((n,i)=>i%4===2&&n>(auto?Math.max(h.reserve,s.guild.reserve):0));if(m<0)return false;
      s.lab.mats[m]--;p.food+=30;p.xp=Math.min(810,p.xp+(garden+2)*(s.guild.id===3?2:1));
    }else return false;
    return true;
  }
  function pulse(s,rng,out){
    const h=s.home,f=h.forge;
    if(f&&s.bag.length<Data.capacity){
      f.left-=1+(h.power[2]?1+Estate.array(h,2):0)+Number(Legacy.has(s,4))+Number(Chronicle.active(s,15));
      if(f.left<=0){
        const roll=rng()-.004*smith(h)-(s.guild.id===4?.03:0),grade=roll<.015?3:roll<.12?2:roll<.47?1:0;
        s.bag.push(Equipment.roll(s,f.slot,f.zone,grade,rng,'forge'));
        if(f.slot===2)Duties.add(s,3);
        Bazaar.flow(s,f.zone*4+2,2);
        out.forge++;h.smith=Math.min(500,h.smith+1);f.left=f.time;if(!--f.count)h.forge=null;
      }
    }
    if(h.hatch&&!--h.petClock){
      const id=h.hatch-1;h.hatch=0;h.animals[id].stage=2;h.animals[id].food=30;h.pet=id;h.hits=0;
      out.completed.push(pets[id].name+'孵化');
    }
    if(!active(h))return;
    const p=h.animals[h.pet],n=level(p);
    if(h.pet===1&&p.food%3===0){
      const amount=1+grade(p);if(Alchemy.grant(s,4*s.zone+Number(rng()<.05*n),amount))out.collect+=amount;
    }
    if(h.pet===2&&!s.rest){const life=Game.stats(s).life;s.hp=Math.min(life,s.hp+Math.ceil(life*(.04+n*.01)));s.mp=Math.min(100,s.mp+4+n);}
    p.food--;
  }
  function assist(s,a){
    const h=s.home;if(h.pet!==0||!active(h))return 0;
    h.hits=(h.hits+1)%3;return h.hits?0:Math.ceil(a.attack*(.3+.08*level(h.animals[0])));
  }
  function valid(s,int){
    const h=s.home,f=h.forge;
    if(!int(h.smith,500)||!int(h.zone,Data.zoneCap(s.level))||!int(h.slot,11)||!int(h.pet,2,-1)||!int(h.hits,2)||!int(h.hatch,3)||!int(h.petClock,6)||!!h.hatch!==!!h.petClock)return false;
    if(!Array.isArray(h.animals)||h.animals.length!==3||!h.animals.every((p,i)=>p&&int(p.stage,3)&&int(p.food,120)&&int(p.xp,810)&&(p.stage===3)===(h.hatch===i+1)&&(!p.stage||h.levels[7])))return false;
    if(h.pet>=0&&h.animals[h.pet].stage!==2)return false;
    return f===null||!!(h.levels[5]&&f&&int(f.zone,Data.zoneCap(s.level))&&int(f.slot,11)&&int(f.time,10,2)&&int(f.left,f.time,1)&&int(f.count,10,1));
  }
  return {initial,change,level,grade,pets,patterns,affixes,blueprint,value,traits,pulse,assist,valid,smith,active,scrap};
})();