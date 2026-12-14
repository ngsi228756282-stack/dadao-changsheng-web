'use strict';
const Bazaar=(()=>{
  const C=Chronicle,limit=1e12;
  // NPC inventory lots are actually removed from the owner's holdings.
  const items=[['太白劍典',3000,10],['九霄雷引心得',1200,4],['星砂玉佩',2200,4],['極品聚氣丹',120,0],
    ['竹髓晶',36,0],['霜牙靈獸蛋',180,4],['劍仙碎片',880,1],['太初靈髓',6000,13],['雷璽碎片',14000,15]];
  const kinds=['功法','神通','法寶','丹藥','珍材','靈獸','傳承','渡劫','飛升'];
  function quote(s,id,place=s.realm.market){
    const w=s.realm,m=Alchemy.materials[id],z=m.zone,at=C.time(s),season=C.date(at).season;
    const region=Atlas.areas[w.region].zone===z,local=place===z;
    const factor=C.clamp(100+(local?-5:4)+[ -3,2,-5,5 ][season]+w.pressure[id]+Math.round((12-w.supply[id])*.35)+
      (region&&[1,3,6,15].includes(w.event)?7:0)-(w.event===13?8:0)+Number(id%4===3)*3,125,80);
    const ask=Math.ceil(m.price*factor/100);
    return {ask,bid:Math.max(1,Math.floor(ask*.48)),factor};
  }
  function flow(s,id,n){
    const w=s.realm;if(!w)return;
    w.pressure[id]=C.clamp(w.pressure[id]+n,20,-20);w.flow[id]=C.clamp(w.flow[id]+n,1e6,-1e6);
    w.supply[id]=C.clamp(w.supply[id]-n,80);
  }
  function shop(s,id,n,buy){
    const w=s.realm,m=Alchemy.materials[id],l=s.lab;
    if(!m||!Number.isInteger(id)||!Number.isSafeInteger(n)||n<1||n>1e9||typeof buy!=='boolean')return false;
    const q=quote(s,id),price=n*(buy?q.ask:q.bid);
    if(buy){
      if(s.level<m.level||l.stock[id]<n||s.stones<price||l.mats[id]+n>Alchemy.cap||w.fund+price>limit)return false;
      l.stock[id]-=n;l.mats[id]+=n;s.stones-=price;w.fund+=price;
    }else{
      if(l.mats[id]<n||price>w.fund||s.stones+price>Alchemy.limit)return false;
      l.mats[id]-=n;s.stones+=price;w.fund-=price;
    }
    flow(s,id,buy?n:-n);return true;
  }
  function npcTrade(s,id){
    const w=s.realm,p=w.people[id],m=p.zone*4+2,q=quote(s,m,p.zone);
    if(p.goods>5&&w.fund>=q.bid&&w.supply[m]<80){p.cash+=q.bid;w.fund-=q.bid;p.goods--;flow(s,m,-1);}
    else if(w.supply[m]&&p.cash>=q.ask){p.cash-=q.ask;w.fund+=q.ask;p.goods++;flow(s,m,1);}
  }
  function reserve(s){return Math.max(s.realm.reserve,s.home.bank);}
  function create(w,seller,item,start,at,rare=false){
    if(w.lots.length>=12||w.serial>=1e9)return false;
    w.lots.push({id:++w.serial,seller,item,start,price:start,buy:start*3,end:Math.ceil(at/60)*60+300,leader:-2,escrow:0,rare});return true;
  }
  function stock(s,at,item,rare=false){
    const w=s.realm,first=Math.floor(C.roll(w)*C.size);
    for(let i=0;i<C.size;i++){
      const id=(first+i)%C.size,p=w.people[id];
      if(p.loot[item]&&create(w,id,item,items[item][1],at,rare)){p.loot[item]--;return true;}
    }
    return false;
  }
  function special(s,at,id){for(const i of id===2?[2]:[3,6,7,8])stock(s,at,i,true);}
  const matOf={4:3,7:23};
  function consign(s,item,start){
    const w=s.realm,m=matOf[item];
    if(!Number.isInteger(item)||![3,4,6,7,8].includes(item)||s.level<items[item][2]||!Number.isSafeInteger(start)||start<items[item][1]||start>items[item][1]*10||w.lots.filter(l=>l.seller===-1).length>=3||w.mail.length+w.lots.length>=24)return false;
    const stack=item===3?s.lab.pills[0]:item===6?s.path.fragments:item===8?s.path.shards:s.lab.mats;
    const i=item===3?3:item===6?0:item===8?11:m;
    if(stack[i]<=Math.max(s.home.reserve,s.guild.reserve,s.path.reserve,s.tao.reserve)||!create(w,-1,item,start,C.time(s)))return false;
    stack[i]--;return true;
  }
  function collect(s,i){
    const w=s.realm;if(!Number.isInteger(i)||i<0||i>=w.mail.length)return false;
    const item=w.mail[i];if(s.level<items[item][2])return false;
    switch(item){
      case 0:if(s.books[8]!==-2)Heaven.gain(s,25,0);else s.books[8]=-1;break;
      case 1:if(s.skills[5]>=600)Heaven.gain(s,25,2);else s.skills[5]=Math.min(600,s.skills[5]+80);break;
      case 2:if(s.bag.length>=Data.capacity)return false;s.bag.push({zone:2,slot:2,value:320,grade:2,affix:3,kind:2,req:4,special:1,auction:true});break;
      case 3:if(s.lab.pills[0][3]>=Alchemy.cap)return false;s.lab.pills[0][3]++;break;
      case 4:case 7:if(!Alchemy.grant(s,matOf[item],1))return false;break;
      case 5:if(!s.home.levels[7])return false;if(s.home.animals[0].stage)Heaven.gain(s,25,5);else s.home.animals[0].stage=1;break;
      case 6:if(s.path.fragments[0]>=1e9)return false;s.path.fragments[0]++;break;
      case 8:if(s.path.shards[11]>=1e9)return false;s.path.shards[11]++;break;
      default:return false;
    }
    w.mail.splice(i,1);return true;
  }
  const step=l=>Math.max(1,Math.ceil(l.start*.05));
  const minimum=l=>l.leader===-2?l.start:Math.min(l.buy,l.price+step(l));
  function refund(s,l){
    if(l.leader===-1)s.stones=Math.min(Alchemy.limit,s.stones+l.escrow);
    else if(l.leader>=0)s.realm.people[l.leader].cash+=l.price;
    l.escrow=0;
  }
  function settle(s,l,at){
    const w=s.realm,index=w.lots.indexOf(l);if(index<0)return false;
    const sold=l.leader!==-2,recipient=sold?l.leader:l.seller,net=Math.floor(l.price*.9);
    if(recipient===-1)w.mail.push(l.item);else w.people[recipient].loot[l.item]++;
    if(sold){
      if(l.leader===-1)s.stones=Math.min(Alchemy.limit,s.stones+l.escrow-l.price);
      if(l.seller===-1)s.stones=Math.min(Alchemy.limit,s.stones+net);else w.people[l.seller].cash+=net;
      // NPC-only fees pay the guild fund. Player transactions retain a real sink.
      w.fund+=l.seller>=0&&l.leader>=0?l.price-net:Math.floor((l.price-net)/2);
    }
    const who=i=>i===-1?'我':C.profile(i).name;
    const msg=items[l.item][0]+(sold?` · ${who(l.seller)} → ${who(l.leader)} · ${l.price} 石成交`:` · ${who(l.seller)}流拍退還`);
    w.sales.unshift({at,msg});if(w.sales.length>16)w.sales.pop();
    if(l.seller===-1||l.leader===-1||l.escrow){C.note(w,at,3,msg+(l.seller===-1&&sold?` · 實收 ${net}`:''),true);}
    w.lots.splice(index,1);return true;
  }
  function bid(s,id,max,instant=false){
    const w=s.realm,l=w.lots.find(v=>v.id===id);if(!l||l.seller===-1||l.end<=C.time(s)||s.level<items[l.item][2]||w.mail.length+w.lots.length>=24)return false;
    if(l.item===0&&(s.books[8]!==-2||!Dao.eligible(s,8))||l.item===5&&(!s.home.levels[7]||s.home.animals[0].stage)||l.item===1&&s.skills[5]>=600)return false;
    if(instant)max=l.buy;
    if(!Number.isSafeInteger(max)||max<minimum(l)||max>l.buy||max<=l.escrow||s.stones+l.escrow-max<reserve(s))return false;
    const price=instant?l.buy:l.leader===-1?l.price:minimum(l);
    const held=l.escrow;if(!held)refund(s,l);s.stones-=max-held;l.escrow=max;l.leader=-1;l.price=price;
    if(price===l.buy)settle(s,l,C.time(s));return true;
  }
  function compete(s,l,at){
    const w=s.realm;if(l.end<=at)return settle(s,l,at);
    const id=Math.floor(C.roll(w)*C.size),p=w.people[id];if(id===l.leader||id===l.seller)return;
    const offer=minimum(l),base=items[l.item][1];
    const willingness=Math.floor(base*(.72+p.level*.035+Number(id%8===l.item%8)*.5+Number(!p.loot[l.item])*.25+C.roll(w)*.35));
    if(p.cash<offer||willingness<offer||p.level<items[l.item][2]||p.loot[l.item]>=3)return;
    if(l.leader===-1&&l.escrow>=offer){l.price=Math.min(l.escrow,offer+step(l));}
    else{
      if(l.leader===-1)C.note(w,at,3,items[l.item][0]+' · 已被超價，退回預扣',true);
      refund(s,l);p.cash-=offer;l.leader=id;l.price=offer;
    }
    if(l.price>=l.buy)settle(s,l,at);
  }
  function pulse(s,at,out){
    const w=s.realm;
    for(const l of [...w.lots])if(compete(s,l,at))out.auctions++;
    if(at%300===0){
      for(let i=0;i<24;i++){
        w.trend[i]=w.flow[i];w.flow[i]=0;w.pressure[i]=Math.trunc(w.pressure[i]*.7)||0;
        w.supply[i]=C.clamp(w.supply[i]+(i%4===0?2:1),80);
      }
      for(let j=0;j<3;j++)stock(s,at,(at/300+j*3)%9);
    }
  }
  function init(w,at){for(const item of [3,4,6]){const p=w.people[item];p.loot[item]--;create(w,item,item,items[item][1],at);}}
  function valid(s,int){
    const w=s.realm;
    if(!Array.isArray(w.mail)||w.mail.length>24||!w.mail.every(i=>int(i,8))||!Array.isArray(w.lots)||w.lots.length>12)return false;
    const ids=new Set();let claims=w.mail.length;
    for(const l of w.lots){
      if(!l||!int(l.id,w.serial,1)||ids.has(l.id)||!int(l.item,8)||!int(l.seller,39,-1)||!int(l.leader,39,-2)||l.seller===l.leader||typeof l.rare!=='boolean')return false;
      const base=items[l.item][1];ids.add(l.id);
      if(!int(l.start,base*10,base)||l.buy!==l.start*3||!int(l.price,l.buy-1,l.start)||!int(l.end,C.time(s)+359,C.time(s)+1)||l.end%60||!int(l.escrow,l.buy))return false;
      if(l.leader===-1?l.escrow<l.price:l.escrow!==0)return false;
      if(l.leader===-2&&l.price!==l.start||l.seller===-1&&![3,4,6,7,8].includes(l.item))return false;
      if(l.leader===-1||l.seller===-1)claims++;
    }
    return claims<=24&&w.lots.filter(l=>l.seller===-1).length<=3;
  }
  return {items,kinds,quote,flow,shop,npcTrade,reserve,consign,collect,bid,minimum,pulse,init,special,valid};
})();