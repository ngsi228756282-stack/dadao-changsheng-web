'use strict';
const Atlas=(()=>{
  const types=['妖獸巢穴','上古洞府','五行秘境','地底遺跡','失落宗門','丹道傳承','魔道禁地','劍道試煉','空間裂縫','上古仙人遺跡'];
  const hazards=['獸群 · 召喚援軍','晚霞 · 灼傷','霜潮 · 停滯回靈','黑風 · 反震普攻','林海 · 妖獸回春','流沙 · 施法耗靈','陰瘴 · 腐毒','冰鏡 · 凝盾','潮汐 · 每四招換五行','戰魂 · 連擊','天魔 · 吸血','雷劫 · 蓄力重擊'];
  const areas=[
    ['青竹林',0,0,'竹影深處藏著獵戶不敢提起的古巢。','踏月狼王','嘯月窟',1,0,'月牙',12,72],
    ['落霞山脈',1,1,'晚霞映照赤金石壁，舊丹火千年未熄。','熔金鸞','晚照宮',3,2,'霞羽',32,56],
    ['寒潭谷',1,2,'冰封潭底的石門隨五行流轉。','寒淵螭母','冰魄眼',2,1,'寒珠',14,37],
    ['黑風山',3,3,'裂谷下的風聲來自廢棄機關。','玄岩獅','風吼礦坑',4,4,'風鐵',34,19],
    ['萬妖森林',4,4,'斷雲崖下古木吞沒了御獸宗遺址。','萬木麒麟','長生祠',1,4,'木心',49,77],
    ['赤焰荒漠',6,5,'丹砂隨沙海起伏，火種指引歸途。','焚沙蠍皇','丹砂墟',3,1,'焰砂',67,59],
    ['幽冥鬼域',7,6,'幽冥澤的擺渡人只接引活人。','噬魂冥豹','無生渡',2,3,'魂燈',51,38],
    ['北冥冰原',9,7,'千年冰川封住最後一道劍痕。','霜刃白虎','雪葬劍塚',0,3,'冰髓',60,15],
    ['無盡海域',10,8,'海市在潮聲中交疊數個世界。','覆海龍君','潮生隙',2,5,'海珀',85,80],
    ['上古戰場',12,9,'赤霞山古道盡頭，殘旗仍在列陣。','鐵羽戰魂','沉戟臺',0,2,'戰印',86,48],
    ['天魔禁地',13,6,'黑日照耀倒懸的魔殿。','吞日魔尊','血月獄',3,0,'魔核',82,19],
    ['通天仙山',15,9,'天外峰上，雷光照亮飛升前的問心路。','九霄劫龍','問仙階',4,5,'雷璽',52,55]
  ].map(([name,level,type,lore,boss,hidden,el,art,relic,x,y],id)=>{
    const zone=Math.floor(id/2);
    return {name,level,type,lore,boss,hidden,el,art,relic,x,y,id,zone,site:Data.zones[zone],hazard:hazards[id],mat:zone*4+(id%2?3:1),length:5+type%4};
  });
  const kinds=['普通','精英','變異','首領','上古血脈'];
  const monsters=areas.map(a=>({name:a.name===a.site?Data.foes[a.zone]:['嵐狼','毒蠍','霞鸞','夜豹','岩麟','海蛟'][a.art],
    species:['走獸','鱗蟲','羽族','影獸','角獸','龍族'][a.art],blood:a.relic,area:a.id,level:a.level,el:a.el,weak:[3,0,4,2,1][a.el],skill:a.hazard,material:a.mat}));
  const initial=()=>({progress:areas.map(()=>0),reputation:areas.map(()=>0),clears:areas.map(()=>0),seen:areas.map(()=>0),
    shards:areas.map(()=>0),run:null,reason:'',auto:false,repeat:false,pause:true,retreat:20,filter:0,reserve:0,pill:-1,budget:3,
    tower:0,fragments:Array(9).fill(0),legacy:-1,events:Array(30).fill(0),sets:Array(5).fill(0),relics:0,treasures:0,
    totals:{wins:0,clears:0,stones:0,pills:0,drops:0,events:0,materials:0,retreats:0}});
  return {areas,types,monsters,kinds,initial,hazards};
})();