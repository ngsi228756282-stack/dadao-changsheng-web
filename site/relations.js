'use strict';
const Relations=(()=>{
  const clamp=v=>Math.min(100,Math.max(-100,v));
  const disposition=v=>v<=-20?'敵對':v>=20?'友好':'觀望';
  const npc=(id,s)=>({...Sects.schools[id],realm:Data.realms[s?.realm.people[id].level??12+id%4],role:'傳法長老'});
  function align(s,id,value){
    const g=s.guild,side=Sects.schools[id].side;
    g.ties[id]=clamp(g.ties[id]+value);g.camp[side]=clamp(g.camp[side]+value);
    if(side!==1)g.camp[2-side]=clamp(g.camp[2-side]-Math.trunc(value/2));
  }
  function talk(s,key,id){
    const r=Sects.active(s),g=s.guild;if(!r)return false;
    const b=npc(g.id),book=s.manuals[0];
    if(key==='diplomacy'){
      if(!Number.isInteger(id)||!Sects.schools[id]||id===g.id||r.points<10||r.visit)return false;
      r.points-=10;r.visit=120;align(s,id,12);Chronicle.diplomacy(s.realm,g.id,id,10);return `出使${Sects.schools[id].name}，互贈信物。`;
    }
    if(key==='gift'){
      if(s.stones<30||r.favor>=100)return false;
      const elder=s.realm.people[g.id];if(elder.cash+30>Alchemy.limit)return false;
      elder.bond=clamp(elder.bond+3);elder.cash+=30;
      s.stones-=30;r.favor=Math.min(100,r.favor+5);return r.favor>=20?'茶香清遠。你若有意，我願收你入門。':b.line;
    }
    if(key==='master'&&!r.master&&r.favor>=20){r.master=true;align(s,g.id,5);return '從今日起，你便是我的入室弟子。';}
    if(key==='lesson'&&book>=0&&!r.lesson&&r.master&&s.books[book]<3600){
      s.books[book]=Math.min(3600,s.books[book]+60+r.favor);r.lesson=300;r.favor=Math.min(100,r.favor+3);s.tao.demon=Math.max(0,s.tao.demon-12);Heaven.gain(s,8);return `「${b.line}」主修精進，心魔消退。`;
    }
    if(key==='teach'&&r.master&&r.favor>=50&&!r.taught&&book>=0&&s.books[book]<3600){
      r.taught=true;s.books[book]=Math.min(3600,s.books[book]+600);Duties.reward(s,0,20,3);
      return `${b.npc}道出往事：${b.bio} 傳你一甲子心得。`;
    }
    return false;
  }
  return {align,disposition,npc,talk};
})();