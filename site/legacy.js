'use strict';
const Legacy=(()=>{
  const names=['青霄劍心','太虛五行經','丹霞本草','百獸同心','神機百鍊','不壞金身','血海歸墟','天機算經'];
  const effects=[{crit:16,attack:13},{rate:25,spell:20},{alchemy:18,healing:35},{life:25,attack:15},
    {defense:25,regen:5},{guard:14,life:30},{attack:40,guard:-6},{crit:10,rate:15}];
  const perks=['半血以下追加劍傷','功法悟道加速','收成加一','霜牙追擊強化','煉器每輪額外推進','受擊回復靈力','吸血 8%，承傷增加','歷練額外尋材'];
  const spells=[['萬劍歸一',2.1,'敵血過半以下傷害加倍','sword'],['乾坤輪轉',2,'自動取克敵五行','lotus'],
    ['丹霞回春',1.4,'回復 25% 氣血，靈火引爆敵方灼燒','pill'],['獸王嘯',1.5,'有飽食靈獸時追加協擊','fight'],
    ['傀儡天陣',1.7,'以防禦追加傷害與護盾','robe'],['金剛伏魔',1.3,'以氣血上限追加傷害','jade'],
    ['禁術·燃血',2.8,'消耗當前氣血 12%，換取爆發','portal'],['星盤逆轉',1.8,'回靈並縮短其他冷卻','book']];
  const books=Sects.schools.map((b,sect)=>({sect,name:names[sect],element:b.el,level:Math.max(1,b.level),tier:2,school:b.style,
    effects:effects[sect],desc:perks[sect]+(sect===6?' · 禁忌':'')}));
  const skills=spells.map(([name,mult,desc,glyph],sect)=>({sect,name,mult,desc,glyph,level:5,element:Sects.schools[sect].el,passive:false,cost:24,cd:5,effect:'legacy'}));
  const owns=(s,b,stage)=>b.sect===undefined||s.guild.records[b.sect].legacy>=stage;
  const has=(s,id)=>s.manuals.includes(16+id);
  function unlock(s){
    const r=Sects.active(s);if(!r||r.legacy>=2)return false;
    const id=s.guild.id,advanced=!!r.legacy,cost=advanced?80:25;
    if(r.rank<(advanced?3:1)||r.points<cost||r.token<(advanced?5:2))return false;
    if(advanced&&(!r.trial||s.books[16+id]<60||s.level<5))return false;
    if(!advanced)s.books[16+id]=0;
    r.legacy++;r.points-=cost;r.token-=advanced?5:2;return true;
  }
  function modify(s,b){
    const g=s.guild,r=Sects.active(s);if(!r)return;
    if(r.training)b.rate+=15+3*r.rank;
    if(r.elixir)b[['crit','rate','alchemy','attack','spell','guard','attack','regen'][g.id]]+=[12,25,20,20,35,15,30,8][g.id];
    if(g.id===0)b.crit+=8;if(g.id===1)b.rate+=12;if(g.id===2)b.alchemy+=12;if(g.id===5)b.guard+=8;
    if(g.id===6){b.attack+=12;b.guard-=5;}
    if(g.id===0||g.id===5)b.healing+=10;
  }
  return {books,skills,owns,has,unlock,modify};
})();