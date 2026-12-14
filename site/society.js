'use strict';
const Society=(()=>{
  // id, narrative, two consequences, minimum rank
  const events=[
    ['宗門招新','山下新秀求引薦','代為引路 · 好感 +5','代值山門 · 貢獻 +12',0],
    ['長老講道','講席只餘一席','入席 · 修行 300 秒','讓座 · 聲望 +12',0],
    ['宗門大比','同門邀約演練','觀摩 · 貢獻 +15','助陣 · 好感 +8',1],
    ['妖獸入侵','獸群衝擊山道','護送鄉民 · 地望 +30','回收獸材 ×6',0],
    ['靈脈爭奪','鄰宗索取礦權','共採 · 交好鄰宗','獨佔 · 信物 +4，結怨',1],
    ['資源短缺','庫房靈糧告罄','捐 30 靈石 · 聲望 +20','尋草 · 青靈草 +8',0],
    ['神秘傳承','無名殘頁浮出水面','研讀 · 信物 +3','呈交 · 貢獻 +35',2],
    ['內部競爭','同門爭奪首席','退讓 · 好感 +12','爭先 · 聲望 +20，好感 −5',1],
    ['正魔衝突','兩道各求援手','助正道 · 聲望 +18','助魔道 · 信物 +5',0],
    ['高修出關','久閉的洞府傳出鐘聲','求見 · 修行 600 秒','記錄異象 · 地望 +50',3],
    ['本門奇緣','','應召 · 信物 +2，親本門','讓賢 · 好感 +10',0]
  ];
  function resolve(s,choice){
    const r=Sects.active(s),g=s.guild;if(!r||r.event<0||![0,1].includes(choice))return false;
    const favor=n=>r.favor=Sects.cap(r.favor+n,100),rep=n=>Duties.reward(s,0,n),points=n=>Duties.reward(s,n,0),token=n=>Duties.reward(s,0,0,n);
    const place=n=>g.regions[s.zone]=Sects.cap(g.regions[s.zone]+n);
    switch(r.event){
      case 0:choice?points(12):favor(5);break;
      case 1:if(choice)rep(12);else{r.training=Math.max(r.training,300);Heaven.gain(s,15);}break;
      case 2:choice?favor(8):points(15);break;
      case 3:choice?Alchemy.grant(s,s.zone*4+2,6):place(30);break;
      case 4:Relations.align(s,(g.id+1)%8,choice?-24:20);if(choice)token(4);break;
      case 5:if(choice)Alchemy.grant(s,0,8);else{if(s.stones<30)return false;s.stones-=30;rep(20);}break;
      case 6:choice?points(35):token(3);break;
      case 7:if(choice){rep(20);favor(-5);}else favor(12);break;
      case 8:Relations.align(s,choice?6:0,20);choice?token(5):rep(18);break;
      case 9:choice?place(50):r.training=Math.max(r.training,600);break;
      case 10:if(choice)favor(10);else{token(2);Relations.align(s,g.id,8);}break;
    }
    r.event=-1;r.next=g.id===7?180:300;return true;
  }
  const limits={claim:1,auto:2,pay:2,submit:3};
  function set(s,key,id){
    const g=s.guild,r=Sects.active(s);if(!r||!Number.isSafeInteger(id)||id<0)return false;
    if(Object.hasOwn(limits,key)&&r.rank>=limits[key])g[key]=!g[key];
    else if(key==='mat'&&id<24)g.mat=id;
    else if(key==='reserve'&&id<=1e9)g.reserve=id;
    else if(key==='priority'&&id<10)g.priority=[id,...g.priority.filter(v=>v!==id)];
    else return false;return true;
  }
  function tick(s,rng,out,now){
    const g=s.guild,r=Sects.active(s);if(!r)return false;
    const before=r.total;
    for(const k of ['wait','duel','lesson','visit'])if(r[k])r[k]--;
    if(r.event<0&&!--r.next){
      const pool=events.flatMap((e,i)=>e[4]<=r.rank?[i]:[]);
      const neighbor=g.ties[(g.id+1)%8];
      if(neighbor<=-20&&r.rank)pool.push(4,4,4);
      if(Math.abs(g.camp[0]-g.camp[2])>=20)pool.push(8,8);
      r.event=pool[Math.floor(rng()*pool.length)];out.event=r.event;
    }
    if(g.pay&&Duties.salary(s,Math.floor(now/86400000)))out.salary++;
    if(r.quest){
      if(g.claim&&Duties.claim(s,true))out.tasks++;
      else if(!--r.quest.left){r.quest=null;r.wait=30;out.expired++;}
    }
    if(g.auto&&!r.wait&&!r.quest&&Math.floor(now/1000)%10===0){
      for(const id of g.priority){
        if(id===4&&(!g.submit||g.mat!==Duties.offer(s,id).mat))continue;
        if(id===7||id===9)continue;
        if(Duties.accept(s,id))break;
      }
    }
    out.points+=r.total-before;
    const ended=r.elixir>0&&!--r.elixir;
    return (r.training>0&&!--r.training)||ended;
  }
  function valid(s,int){
    const g=s.guild,list=(a,n,f)=>Array.isArray(a)&&a.length===n&&a.every(f);
    if(!g||!int(g.id,7,-1)||!int(g.payDay,1e8,-1)||!int(g.mat,23)||!int(g.reserve,1e9))return false;
    if(!list(g.priority,10,v=>int(v,9))||new Set(g.priority).size!==10||!list(g.regions,6,v=>int(v,1e9))||!list(g.ties,8,v=>int(v,100,-100))||!list(g.camp,3,v=>int(v,100,-100)))return false;
    if(!list(g.records,8,(r,id)=>{
      if(!r||!int(r.rank,8)||Sects.ranks[r.rank].level>s.level||!int(r.legacy,2)||!int(r.wins,9)||!int(r.day,1e8,-1)||!int(r.favor,100)||!int(r.event,events.length-1,-1)||!int(r.next,300)||((r.event===-1)!==(r.next>0)))return false;
      if(!['exam','master','trial','taught'].every(k=>typeof r[k]==='boolean')||!['points','rep','tasks','token','serial','total'].every(k=>int(r[k],1e9)))return false;
      if(!int(r.elixir,300)||!int(r.lesson,300)||!int(r.visit,120)||!int(r.wait,300)||!int(r.training,780)||!int(r.duel,10)||!list(r.spent,Duties.goods.length,(x,i)=>int(x,Duties.goods[i][3]+Math.floor(r.rank/3))))return false;
      if(r.legacy&&(r.rank<1||r.legacy===2&&(!r.trial||r.rank<3)))return false;
      if(!Array.isArray(r.history)||r.history.length>8||!r.history.every(v=>typeof v==='string'&&v.length<80&&!/[<>&]/.test(v)))return false;
      if(!r.quest)return r.quest===null;
      const q=r.quest;
      return id===g.id&&int(q.id,9)&&int(q.difficulty,3,1)&&int(q.zone,5)&&int(q.mat,23)&&int(q.need,30,1)&&int(q.progress,q.need)&&int(q.left,Duties.types[q.id].time,1)&&int(q.points,80,1)&&typeof q.special==='boolean';
    }))return false;
    return Object.keys(limits).every(k=>typeof g[k]==='boolean'&&(!g[k]||Sects.active(s)?.rank>=limits[k]));
  }
  return {events,resolve,limits,set,tick,valid};
})();