'use strict';
// No wall clock: time is the same simulated interval used by Heaven.clock.
const Chronicle=(()=>{
  const seasons=['春','夏','秋','冬'];
  const events=[
    ['天地靈氣復甦','吐納加成 +12 點',0,300],['上古秘境出世','秘境勝利增加稀草',1,300],
    ['神秘法寶現世','拍場加開玉佩專場',3,360],['妖獸暴動','當地妖材短缺、歷練敵攻 +10%',0,240],
    ['靈脈異變','洞府每輪多凝氣 2 點',1,300],['宗門資源爭奪','領地易主，兩派交惡',2,300],
    ['正魔勢力衝突','正魔交惡、地區加徵需求',3,300],['高階修士渡劫','修士突破機率提高',4,300],
    ['仙人傳承降世','高境首領多給傳承碎片',7,300],['稀有靈草成熟','當地靈草供應增加',0,240],
    ['修仙拍賣盛會','稀有傳承及丹藥加場',2,360],['宗門招收弟子','各派招收弟子，散修入門',0,300],
    ['天地異象','每分鐘額外獲得主道感悟',1,300],['神秘商隊抵達','材料補貨及價格折讓',0,240],
    ['長老開壇','修煉功法每秒額外精進',2,240],['百工大會','煉器進度加速，妖材需求提高',3,300]
  ].map(([name,desc,level,duration])=>({name,desc,level,duration}));
  const names=['曲長風','裴映月','江照野','顧青璃','陸微塵','滄溟子','柳知秋','段凌霄','韓見山','孟雨棠','方玄策','溫如玉','紀清川','袁星落','趙問劍','謝長庚','鐘九霄','李折桂','唐不語','夜無涯','應流螢','何青松','蕭素問','白千羽','洛寒舟','程墨','顏初雪','林小滿','周素衣','桑離','阮清歌','池忘機'];
  const activities=['吐納','遠行','交易','閉關','論道','宗門大比','問道','秘境','登塔','煉丹','煉器','奇遇','拜師','入門','離宗','渡劫','飛升','坐化'];
  const categories=['天象','修士','宗門','拍賣','秘境','交情'];
  const board=['修仙境界','修士戰力','宗門實力','財富','煉丹師','煉器師','秘境探索','通天塔','大道感悟','世界聲望'];
  const styles=['劍修','法修','丹修','御獸','煉器','體修','魔修','推演'];
  const size=40,clamp=(v,max=1e9,min=0)=>Math.min(max,Math.max(min,v));
  const profile=i=>{
    const b=Sects.schools[i%8];
    return {name:i<8?b.npc:names[i-8],portrait:i%8,style:styles[i%8],temper:b.temper,idea:b.line,root:(i*3+Math.floor(i/8))%8,talent:2+(i*13)%7};
  };
  const time=s=>s.realm.origin+s.tao.seconds;
  function date(seconds){
    const year=Math.floor(seconds/3600),month=Math.floor(seconds/300)%12,day=Math.floor(seconds/10)%30;
    return {season:Math.floor(month/3),night:seconds%10>=5,text:`太初紀 ${year+1} 年 ${month+1} 月 ${day+1} 日 · ${seasons[Math.floor(month/3)]}${seconds%10>=5?'夜':'晝'}`};
  }
  function roll(w){w.seed=(Math.imul(w.seed,1664525)+1013904223)>>>0;return w.seed/4294967296;}
  function note(w,at,kind,msg,major=false){
    const rec={at,kind,msg,major};w.news.unshift(rec);if(w.news.length>48)w.news.pop();
    if(major){w.history.unshift(rec);if(w.history.length>28)w.history.pop();}
  }
  function equipment(p){
    const zone=Data.zoneCap(p.level),grade=Math.min(3,Math.floor(p.gear/6));
    const values=[3,2,30].map(n=>Math.round(n*2.25**zone*(1+.55*grade)*(1+p.gear*.02)));
    return {zone,grade,values};
  }
  function strength(p){
    const gear=equipment(p).values,b=Dao.books[p.book].effects,k=Dao.skills[p.skill];
    const scale=1.32**Math.min(15,p.level)*1.16**Math.max(0,p.level-15);
    return Math.round((7*scale+gear[0])*(1+(b.attack||0)/100)*(1+k.mult*.08)+(2*scale+gear[1])*(1+(b.defense||0)/100)+(100*scale+gear[2])*(1+(b.life||0)/100)/10);
  }
  function actor(i){
    const level=i<8?12+i%4:1+i*11%19;
    return {level,age:i<8?115+i*10:21+i,life:100+level*95,xp:0,sect:i<8?i:i%9-1,zone:i%6,
      cash:1200+level*450,goods:10+i%6,rep:level*2,alchemy:0,smith:0,quests:0,tower:0,law:0,
      book:i%4,skill:i%3,gear:1+Math.floor(level/3),friend:-1,teacher:-1,bond:0,relation:0,until:0,
      act:0,heir:0,story:[],loot:Array(9).fill(0).map((_,j)=>Number(j===i%9))};
  }
  function initial(offset=0){
    const w={origin:0,seed:370521,people:Array.from({length:size},(_,i)=>actor(i)),
      houses:Sects.schools.map((_,i)=>({cash:60000+i*5000,followers:24+i*3,prestige:30,record:[]})),
      pact:Array(64).fill(0),land:Atlas.areas.map(a=>a.id%8),fund:250000,news:[],history:[],
      event:-1,end:0,region:0,next:Math.floor(offset/60)*60+120,companion:-1,partner:-1,mentor:-1,
      market:0,pressure:Array(24).fill(0),flow:Array(24).fill(0),trend:Array(24).fill(0),
      supply:Array(24).fill(12),lots:[],mail:[],serial:0,sales:[],reserve:0};
    Bazaar.init(w,offset);return w;
  }
  const active=(s,id)=>s.realm?.event===id;
  const danger=(s,i)=>1+Math.floor(i/3)+Number(active(s,3)&&s.realm.region===i);
  function interaction(s,id){
    const w=s.realm,p=w.people[id];
    if(p.bond>=60&&p.act===11&&p.boon!==true){
      p.boon=true;Heaven.gain(s,12);note(w,time(s),5,profile(id).name+' 寄來悟道殘頁 · 感悟 +12',true);
    }
  }
  function power(s,i){
    const w=s.realm,b=w.houses[i],people=w.people.filter(p=>p.sect===i);
    const high=people.filter(p=>p.level>=13).length,land=w.land.filter(v=>v===i).length;
    return {high,land,count:people.length+b.followers,value:b.prestige+land*65+high*50+b.followers*2+Math.floor(Math.sqrt(b.cash))};
  }
  function diplomacy(w,a,b,n){if(a!==b)w.pact[a*8+b]=w.pact[b*8+a]=clamp(w.pact[a*8+b]+n,100,-100);}
  function record(w,id,at,msg){const log=w.houses[id].record;log.unshift({at,msg});if(log.length>5)log.pop();note(w,at,2,Sects.schools[id].name+' · '+msg,true);}
  function trigger(s,id,area,at){
    const w=s.realm,z=Atlas.areas[area].zone,owner=w.land[area],b=w.houses[owner];
    w.event=id;w.region=area;w.end=at+events[id].duration;w.next=w.end+180;
    note(w,at,0,`${events[id].name} · ${Atlas.areas[area].name}`,true);
    if(id===5){
      const rival=(owner+1+Math.floor(roll(w)*7))%8;
      diplomacy(w,owner,rival,-24);
      const winner=power(s,owner).value*roll(w)<power(s,rival).value*roll(w)?rival:owner;
      w.land[area]=winner;record(w,winner,at,'掌控'+Atlas.areas[area].name);
    }
    if(id===6)for(const i of [0,1,5])diplomacy(w,i,6,-25);
    if(id===9)for(const i of [4*z,4*z+1])w.supply[i]=clamp(w.supply[i]+12,80);
    if(id===11){b.followers=clamp(b.followers+6,500);record(w,owner,at,'開山收徒');}
    if(id===13)s.lab.stock=Alchemy.materials.map(m=>m.stock);
    if([2,10].includes(id))Bazaar.special(s,at,id);
  }
  function population(s,at){
    const w=s.realm;
    for(let i=0;i<size;i++){
      const p=w.people[i],v=profile(i),rand=()=>roll(w),other=(i+1+Math.floor(rand()*(size-1)))%size;
      if(at%3600===0&&++p.age>=p.life){
        if(i<8||[w.partner,w.mentor,w.companion].includes(i)||p.relation){p.life+=60;p.act=3;continue;}
        else {p.act=17;p.age=18;p.level=1;p.xp=0;p.life=180;p.heir=clamp(p.heir+1);note(w,at,1,v.name+' 坐化，傳人繼承衣缽',true);continue;}
      }
      let act=Math.floor(rand()*13);
      if(p.sect<0&&(rand()<.18||w.event===11))act=13;
      else if(i>=8&&p.sect>=0&&rand()<.018)act=14;
      const style=i%8;
      // Commission income moves existing money, never mints silver.
      if(p.cash<6000&&p.goods>0&&w.fund>2000){
        const fee=Math.min(35+p.level*3,6000-p.cash);
        w.fund-=fee;p.cash+=fee;p.goods--;w.supply[4*p.zone]=clamp(w.supply[4*p.zone]+1,80);
      }
      if(p.sect>=0&&p.cash<2500){
        const house=w.houses[p.sect],stipend=Math.min(house.cash,30);
        house.cash-=stipend;p.cash+=stipend;
      }
      if(p.level>=12&&act===3){const j=p.loot.findIndex(n=>n>1);if(j>=0){p.loot[j]--;p.law=clamp(p.law+2);}}
      if(act===2)Bazaar.npcTrade(s,i);
      if(act===1||act===7){
        p.zone=Math.floor(rand()*(Data.zoneCap(p.level)+1));const score=Math.log2(strength(p))*8+v.talent-26;
        const a=Atlas.areas[p.zone*2+(i%2)],threat=danger(s,a.id);
        if(score>p.zone*8+rand()*14+(act===7?threat*3:0)){
          p.quests=clamp(p.quests+1);p.goods=clamp(p.goods+2,500);p.rep=clamp(p.rep+2);
          if(rand()<.15){p.loot[Math.floor(rand()*9)]++;if(act===7)note(w,at,4,`${v.name} 擊敗${a.boss}，攜寶而歸`);}
        }
        else act=3;
      }
      if(act===4){p.friend=other;w.people[other].friend=i;p.law=clamp(p.law+3);}
      if(act===5&&p.sect>=0){const foe=w.people.find((q,j)=>q.sect===p.sect&&j!==i);if(foe&&strength(p)*(.8+rand()*.4)>strength(foe))p.rep=clamp(p.rep+4);}
      if(act===6)p.law=clamp(p.law+v.talent);
      if(act===8&&p.tower<p.level*3+p.gear)p.tower++;
      if((act===9||act===10)&&p.goods){p.goods--;if(act===9)p.alchemy=clamp(p.alchemy+4+(style===2?8:0));else{p.smith=clamp(p.smith+1+(style===4?2:0));p.gear=clamp(p.gear+1,25);}}
      if(act===11){p.loot[i%9]++;p.law=clamp(p.law+5);p.book=Math.min(15,Math.floor(rand()*(1+p.level)));p.skill=Math.floor(rand()*6);}
      if(act===12&&w.people[other].level>p.level&&w.people[other].teacher!==i)p.teacher=other;
      if(act===13)p.sect=style;if(act===14)p.sect=-1;
      if(p.level<28){
        p.xp+=v.talent+(act===3?16:act===0?10:2)+(w.event===0?3:0)+(p.teacher>=0?2:0);
        const goal=60+12*p.level+Math.max(0,p.level-18)**3*5;
        if(p.xp>=goal){
          act=15;p.xp=0;
          if(p.level%3||rand()<(w.event===7?.95:.68)){
            p.level++;p.life+=95;if(p.level===28)act=16;
            note(w,at,1,`${v.name} 突破至${Data.realms[p.level]}`,act===16);
          }
        }
      }
      p.act=act;p.story.unshift(act);if(p.story.length>4)p.story.pop();
      interaction(s,i);
    }
    for(let i=0;i<8;i++){
      const b=w.houses[i],state=power(s,i),id=4*(i%6)+2;
      const spend=Math.min(b.cash,10+b.followers);b.cash-=spend;w.fund+=spend;
      const tax=Math.min(w.fund,state.land*35+(b.cash<40000?Math.min(350,Math.floor(w.fund/1000)):0));w.fund-=tax;b.cash+=tax;
      b.followers=clamp(b.followers+(b.cash<500?-2:state.land>1?1:0),500,3);
      b.prestige=clamp(b.prestige+(state.high?1:-1),500);
      w.pressure[id]=clamp(w.pressure[id]+1,20,-20);
      const j=(i+1)%8;diplomacy(w,i,j,roll(w)<.55?3:-3);
      if(w.pact[i*8+j]>=25&&b.cash>100&&w.houses[j].cash<b.cash){b.cash-=20;w.houses[j].cash+=20;}
    }
  }
  function tick(s,at,out){
    const w=s.realm;if(at%60)return;
    if(w.event>=0&&at>=w.end)w.event=-1;
    if(at>=w.next){
      const pool=events.flatMap((e,i)=>s.level>=e.level?[i]:[]);
      trigger(s,pool[Math.floor(roll(w)*pool.length)],Math.floor(roll(w)*12),at);out.worldEvents++;
    }
    if(at%300===0)population(s,at);
    if(active(s,12))Heaven.gain(s,2);
    Bazaar.pulse(s,at,out);
  }
  function validate(s,int){
    const w=s.realm,arr=(a,n,f)=>Array.isArray(a)&&a.length===n&&a.every(f),nums=(a,n,max,min=0)=>arr(a,n,x=>int(x,max,min));
    if(!w||!int(w.origin,1e12)||!int(w.seed,4294967295)||!int(w.event,events.length-1,-1)||!int(w.next,2e12)||!int(w.end,2e12)||!int(w.region,11)||!int(w.market,5)||!int(w.fund,1e14)||!int(w.reserve,1e14)||!int(w.serial,1e9))return false;
    if(!nums(w.pact,64,100,-100)||!nums(w.land,12,7)||!nums(w.pressure,24,20,-20)||!nums(w.flow,24,1e6,-1e6)||!nums(w.trend,24,1e6,-1e6)||!nums(w.supply,24,80))return false;
    const history=(a,max,typed=false)=>Array.isArray(a)&&a.length<=max&&a.every(x=>x&&int(x.at,2e12)&&typeof x.msg==='string'&&x.msg.length<=150&&!/[<>&]/.test(x.msg)&&(!typed||int(x.kind,5)&&typeof x.major==='boolean'));
    if(!history(w.history,28,true)||!history(w.news,48,true)||!history(w.sales,16)||!arr(w.houses,8,b=>b&&int(b.cash,1e14)&&int(b.followers,500)&&int(b.prestige,500)&&history(b.record,5)))return false;
    if(!arr(w.people,size,p=>p&&int(p.level,28)&&int(p.sect,7,-1)&&int(p.zone,5)&&int(p.book,15)&&int(p.skill,5)&&int(p.act,17)&&int(p.gear,25)&&int(p.cash,1e14)&&int(p.friend,39,-1)&&int(p.teacher,39,-1)&&int(p.bond,100,-100)&&int(p.relation,3)&&int(p.until,2e12)&&nums(p.loot,9,1e9)&&Array.isArray(p.story)&&p.story.length<=4&&p.story.every(k=>int(k,17))&&['age','life','xp','rep','alchemy','smith','quests','tower','law','goods','heir'].every(k=>int(p[k],1e9))))return false;
    if(!['mentor','companion','partner'].every(k=>int(w[k],39,-1)))return false;
    if(w.market>Data.zoneCap(s.level)||w.pact.some((v,i)=>v!==w.pact[(i%8)*8+Math.floor(i/8)]))return false;
    if(!w.people.every((p,i)=>(p.relation===2)===(i===w.mentor)&&(p.relation===3)===(i===w.partner)&&(p.boon===undefined||typeof p.boon==='boolean')))return false;
    return Bazaar.valid(s,int);
  }
  return {events,activities,categories,board,size,profile,initial,active,time,date,roll,note,clamp,danger,power,diplomacy,trigger,population,tick,validate,strength,equipment};
})();