'use strict';
const Arena=(()=>{
  const brackets=['外門大比','內門大比','真傳爭鋒'];
  const opponents=[['白凌','劍修','每三招暴擊'],['池月','法修','每四招回復氣血'],['石嶽','體修','奇數回合格擋']];
  function target(s,kind){
    const r=Sects.active(s),match=kind==='match',index=match?r.wins:kind==='trial'?4:r.rank;
    const stage=Math.floor(index/3),[name,style,desc]=opponents[index%3];
    const level=match?[1,2,3,5,6,7,10,12,14][index]:kind==='trial'?5:Sects.ranks[index+1]?.level;
    const reason=r.duel?`調息 ${r.duel} 秒`:match?(index>=9?'榜首':r.rank<[1,2,4][stage]?'身分不足':''):
      kind==='trial'?(r.trial?'已通過':r.rank<3||r.legacy!==1||s.books[16+s.guild.id]<60?'需核心、心法小成':''):
      r.exam?'已通過':!Sects.ready(s)?'未達晉升條件':'';
    return {name,style,desc,index,reason,level,title:match?brackets[stage]:kind==='trial'?'傳承試煉':'晉升考核'};
  }
  function fight(s,kind,rng=Math.random){
    const r=Sects.active(s);if(!r||!['match','exam','trial'].includes(kind))return false;
    const t=target(s,kind);if(t.reason)return false;
    const p=structuredClone(s),a=Game.stats(p),scale=1.32**t.level;
    p.hp=a.life;p.mp=100;p.shield=p.poison=p.burn=0;p.cool.fill(0);p.zone=t.index%6;
    p.enemy=p.duelLife=Math.round(48*scale);const frames=[];
    for(let turn=1;turn<=25;turn++){
      const out={levels:[],casts:0};p.mp=Math.min(100,p.mp+a.regen);p.cool=p.cool.map(v=>Math.max(0,v-1));
      Game.strike(p,a,rng,out);
      if(t.index%3===2&&turn%2)p.enemy+=Math.floor(out.damage*.45);
      if(p.enemy>0){
        if(t.index%3===1&&turn%4===0)p.enemy=Math.min(p.duelLife,p.enemy+Math.ceil(p.duelLife*.15));
        const hit=Math.max(1,Math.round((10*scale*(t.index%3===0&&turn%3===0?2:1)-a.defense)*(1-a.guard)));
        const block=Math.min(p.shield,hit);p.shield-=block;p.hp-=hit-block;
      }
      frames.push({hp:Math.max(0,p.hp),enemy:Math.max(0,p.enemy),move:Dao.skills[out.cast]?.name||'普攻',crit:out.crit,assist:out.assist});
      if(p.enemy<=0||p.hp<=0)break;
    }
    const win=p.enemy<=0;r.duel=10;
    if(win){
      if(kind==='exam')r.exam=true;
      else if(kind==='trial')r.trial=true;
      else{r.wins++;Duties.reward(s,r.wins%3?12:45,10,r.wins%3?1:4);Duties.add(s,7);}
    }
    r.history.unshift(`${t.title} · ${t.name} · ${frames.length} 招 · ${win?'勝':'敗'}`);r.history.length=Math.min(8,r.history.length);
    return {...t,win,frames,life:a.life,opponent:p.duelLife};
  }
  return {target,fight,brackets};
})();