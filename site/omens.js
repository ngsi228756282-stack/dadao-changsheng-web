'use strict';
const Omens=(()=>{
  // Title, outcome, illustration, optional deliberate alternative. Automatic choices never spend.
  const list=[
    ['雲遊高人','主修心得 +90','book'],['封塵洞府','區域寶材','cave','以兩份草材開鎖得套裝'],['殘卷流光','尋回未藏功法或悟劍','book'],
    ['七彩芝王','珍材 ×2','lotus'],['夜渡商人','收下試藥','bag','支付 80 靈石換秘寶'],['負傷修士','護送得地望','robe','贈草兩份換傳承'],
    ['萬獸認主','出戰獸經驗 +40','jade'],['巢中遺卵','未有靈獸蛋或妖材','jade'],['法寶出世','區域專屬寶印','jade'],
    ['宗門密令','貢獻與信物','sect'],['仙人問心','隨機傳承碎片 ×2','portal'],['古碑篆文','輔修心得 +120','book'],
    ['福地靈泉','回滿氣血及靈力','lotus'],['破境靈光','修為推至瓶頸並凝神','lotus'],['心境澄明','神通熟練 +15','fight'],
    ['石門寶箱','靈石與套裝','bag'],['逆轉迷陣','避開陷阱獲陣紋','portal','以少量氣血強闖得雙倍陣紋'],['隱藏通道','捷徑直抵關底','cave'],
    ['丹師遺火','丹道經驗 +20','pill'],['萬年藥圃','當地稀草 ×6','lotus'],['神兵殘胚','煉器熟練 +3','sword'],
    ['傳承試問','同屬碎片或地望','book'],['荒井還魂','清除 30 丹毒','pill'],['靈石雨','靈石 ×60 倍區階','stone'],
    ['虛空回聲','空間碎片，重置冷卻','portal'],['星雷灌頂','雷法碎片，回靈','fight'],['火山熔泉','泉水與煉器材','cave'],
    ['歸巢靈鳥','當地草種 ×3','lotus'],['故人托書','長老好感及宗門聲望','sect'],['鎮海神符','半血護盾與碎片','robe']
  ].map(([name,desc,glyph,alt],i)=>({name,desc,glyph,alt,rare:!!alt||[2,7,8,10,13,21].includes(i)}));
  function draw(s,r,rng){
    const a=Atlas.areas[r.id],member=Sects.active(s);
    const weights=list.map((e,i)=>{
      if([9,28].includes(i)&&!member||[0,11].includes(i)&&s.manuals[Number(i===11)]<0||i===6&&s.home.pet<0||i===14&&!s.order.length||i===13&&(s.level===Data.realms.length-1||s.level>a.level+1))return 0;
      if([2,10,13,18,20,24,25].includes(i)&&s.level>a.level+3)return 0;
      const familiar=Dao.element(s.root)===a.el||s.manuals.some(id=>Dao.books[id]?.element===a.el);
      return (e.rare?1:4)+(i%10===a.type?6:0)+(i===21&&familiar?6:0)+(i===9&&member.rep>=90?5:0)+(r.mode===2&&i===28?8:0);
    });
    let roll=rng()*weights.reduce((a,b)=>a+b,0);
    return weights.findIndex(w=>(roll-=w)<0);
  }
  function resolve(s,alt,rng=Math.random){
    const x=s.path,r=x.run;if(!r||r.node!==4||!Number.isInteger(alt)||alt<0||alt>1)return false;
    const i=r.choice,e=list[i],a=Atlas.areas[r.id],z=a.zone,m=z*4,member=Sects.active(s),h=s.home,stats=Game.stats(s);
    if(!e||alt&&!e.alt)return false;
    const add=(n,v=1)=>Relics.inc(x.fragments,n,v),give=(n,v)=>Relics.material(s,m+n,v),rep=()=>Relics.inc(x.reputation,r.id,5);
    if(alt&&[1,5].includes(i)){
      if(s.lab.mats[m]<2+Math.max(h.reserve,s.guild.reserve,x.reserve))return false;s.lab.mats[m]-=2;
    }
    if(alt&&i===4){if(s.stones<80+h.bank)return false;s.stones-=80;}
    switch(i){
      case 0:case 11:{const id=s.manuals[Number(i===11)];if(id>=0)s.books[id]=Math.min(3600,s.books[id]+(i?120:90));else rep();break;}
      case 1:alt?Relics.grant(s,r.id,rng):give(3,1);break;
      case 2:{const id=Dao.books.findIndex((b,j)=>b.sect===undefined&&b.level<=a.level&&s.books[j]===-2);if(id>=0)s.books[id]=-1;else add(0);break;}
      case 3:give(3,2);break;
      case 4:if(alt)Relics.grant(s,r.id,rng,true);else s.lab.pills[1][1]=Math.min(Alchemy.cap,s.lab.pills[1][1]+1);break;
      case 5:alt?add(5):rep();break;
      case 6:if(h.pet>=0)h.animals[h.pet].xp=Math.min(810,h.animals[h.pet].xp+40);else rep();break;
      case 7:{const pet=h.animals.find(p=>!p.stage);if(pet&&h.levels[7])pet.stage=1;else give(2,4);break;}
      case 8:Relics.grant(s,r.id,rng,true);break;
      case 9:if(member)Duties.reward(s,12,4,1);else rep();break;
      case 10:add(Math.floor(rng()*9),2);break;
      case 12:s.hp=stats.life;s.mp=100;break;
      case 13:if(!stats.final&&s.level<=a.level+1){s.xp=stats.goal;s.focus=Game.gate(s).need;}else rep();break;
      case 14:for(const id of s.order)s.skills[id]=Math.min(600,s.skills[id]+15);break;
      case 15:Relics.stones(s,12*3**z);Relics.grant(s,r.id,rng);break;
      case 16:if(alt)s.hp=Math.max(1,Math.floor(s.hp*.84));add(1,alt?2:1);break;
      case 17:r.step=r.length-2;break;
      case 18:s.lab.xp=Math.min(20000,s.lab.xp+20);add(2);break;
      case 19:give(1,6);break;
      case 20:h.smith=Math.min(500,h.smith+3);add(4);break;
      case 21:Dao.element(s.root)===a.el?add(r.id%9,2):rep();Heaven.gain(s,5);break;
      case 22:s.lab.tox=Math.max(0,s.lab.tox-30);break;
      case 23:Relics.stones(s,60*3**z);break;
      case 24:s.cool.fill(0);add(7);break;
      case 25:add(8);s.mp=100;break;
      case 26:h.water=Math.min(50+50*h.levels[3],h.water+10);give(2,3);break;
      case 27:Relics.inc(h.seeds,z*2,3);break;
      case 28:if(member){member.favor=Math.min(100,member.favor+5);Duties.reward(s,0,8);}else rep();break;
      case 29:s.shield=Math.max(s.shield,Math.ceil(stats.life/2));add(5);break;
    }
    if(i===11)Heaven.gain(s,10);if(i===12)Heaven.extend(s,1);
    if(i===16&&alt)s.tao.demon=Math.min(100,s.tao.demon+5);
    Relics.inc(x.events,i);Relics.inc(x.totals,'events');r.node=0;r.choice=-1;r.step++;r.delay=2;return true;
  }
  return {list,draw,resolve};
})();