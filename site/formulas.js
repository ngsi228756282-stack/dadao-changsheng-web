'use strict';
// Stable ids: four materials / recipes per region, in progression order.
const Formulas=(()=>{
  const ranks=['煉丹學徒',...Array.from('一二三四五六七八九',v=>v+'品煉丹師'),'煉丹宗師','丹道大宗師','丹聖','丹仙'];
  const thresholds=[0,10,30,70,140,260,450,750,1200,2000,3400,6000,11000,20000];
  const qualities=['下品','中品','上品','極品','丹紋'];
  const kilns=[
    {name:'青銅鼎',price:0,level:0,desc:'初學丹爐',chance:0,luck:0,speed:0},
    {name:'紫砂靈鼎',price:240,level:1,desc:'成功 +4% · 品質 +3 · 加速 10%',chance:4,luck:3,speed:10},
    {name:'離火金爐',price:4500,level:4,desc:'成功 +8% · 品質 +7 · 加速 20%',chance:8,luck:7,speed:20},
    {name:'九霄乾坤鼎',price:96000,level:10,desc:'成功 +12% · 品質 +12 · 加速 30%',chance:12,luck:12,speed:30}
  ];
  const unlock=[0,1,4,7,10,13];
  const materials=[
    '青靈草','月露花','狼牙','竹髓晶','寒心草','冰心蓮','霜蛇膽','玄冰玉',
    '雲紋芝','金羽蘭','鐵鷹翎','天風石','幽冥藤','夜魂花','影豹血','墨魂珠',
    '陽炎草','鳳凰蕊','炎角','赤霞精金','雷紋葉','九霄蓮','蛟龍鱗','太初靈髓'
  ].map((name,id)=>{
    const zone=Math.floor(id/4),i=id%4;
    return {name,zone,kind:['普通靈草','稀有靈草','妖獸材料','天材地寶'][i],element:[[1,2,0,1],[2,2,3,2],[1,0,0,4],[1,2,3,4],[3,3,4,0],[0,2,0,4]][zone][i],
      level:unlock[zone],grade:['凡','黃','玄','地','天','仙'][zone]+'階',price:[2,8,4,22][i]*3**zone,stock:[40,10,24,3][i]};
  });
  const conditions={hp:['氣血低於 25%','氣血低於 50%','氣血低於 75%'],mp:['靈力低於 20%','靈力低於 40%','靈力低於 60%'],
    clean:['丹毒達 40','丹毒達 60','丹毒達 80'],buff:['藥效結束續服','僅歷練時續服','僅修為未滿時續服']};
  // name, effect, base value, toxicity, description, duration, required alchemist rank
  const recipes=[
    ['聚氣丹','rate',35,6,'修煉速度 +35%',180,0],
    ['養元丹','hp',40,4,'回復 40% 氣血',0,0],
    ['回靈丹','mp',50,3,'回復 50 靈力',0,0],
    ['清心丹','clean',35,0,'清除 35 丹毒',0,0],
    ['悟道丹','study',1,9,'每秒額外 +1 功法熟練',180,1],
    ['淬體丹','life',2,15,'永久氣血 +2% · 限 5 次',0,1],
    ['狂靈丹','attack',40,12,'攻擊 +40%',90,1],
    ['築基丹','gate',18,12,'煉氣後期 · 下次築基 +18%',0,1],
    ['洗髓丹','base',2,18,'永久攻防 +2% · 限 5 次',0,2],
    ['凝神丹','regen',6,8,'每秒回靈 +6',240,2],
    ['破障丹','focus',45,10,'修滿後縮短凝神 45 秒',0,2],
    ['凝金丹','gate',20,14,'築基後期 · 下次結丹 +20%',0,3],
    ['玄甲丹','defense',50,10,'防禦 +50%',240,3],
    ['雷鳴丹','crit',20,12,'暴擊率 +20%',180,4],
    ['明慧丹','skill',1,11,'每次施法額外 +1 神通熟練',300,4],
    ['結嬰丹','gate',22,16,'金丹後期 · 下次結嬰 +22%',0,4],
    ['紫陽丹','spell',50,10,'神通傷害 +50%',300,5],
    ['玉露丹','healing',60,8,'恢復效力 +60%',360,5],
    ['金剛丹','guard',20,12,'減傷 +20%',240,6],
    ['化神丹','gate',25,18,'元嬰後期 · 下次化神 +25%',0,6],
    ['龍血丹','shield',45,9,'獲得 45% 氣血護盾',0,7],
    ['天元丹','mastery',3,18,'永久神通傷害 +3% · 限 5 次',0,8],
    ['造化丹','luck',12,10,'煉製品質 +12',600,9],
    ['太初仙丹','power',80,20,'攻擊與神通傷害 +80%',600,12]
  ].map(([name,effect,value,tox,desc,duration,rank],id)=>{
    const zone=Math.floor(id/4),base=zone*4,i=id%4;
    const needs=[[base,2+i],[base+[2,1,2,3][i],1]];
    if(zone&&i===3)needs.push([base-3,1]);
    return {name,effect,value,tox,desc:desc+(duration?` · ${duration} 秒`:''),duration,rank,level:unlock[zone],zone,needs,
      auto:conditions[duration?'buff':effect]||[],price:(12+i*6)*5**zone,gate:zone*3};
  });
  return {materials,recipes,ranks,thresholds,qualities,kilns};
})();