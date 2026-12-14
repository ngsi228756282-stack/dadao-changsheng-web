'use strict';
const Clash=(()=>{
  const affixes=['堅壁 · 起始護盾','封靈 · 每招耗靈','狂潮 · 攻勢加強','逆流 · 敵方回春'];
  const name=r=>(r.node>=5?(r.node===6?'太古・':'')+Atlas.areas[r.id].boss:Atlas.kinds[r.node-1]+Atlas.monsters[r.id].name);
  function spawn(s,r){
    const a=Atlas.areas[r.id],boss=r.node>=5;
    const scale=(r.floor?1+.115*r.floor+.002*r.floor*r.floor:1.32**a.level)*(r.mode===4?4:r.mode===1?1.25:r.mode===2?1.1:1);
    const life=Math.round(scale*[0,18,31,38,0,75,96][r.node]);
    return {life,hp:life,attack:Math.round(scale*(boss?8:5)),el:a.el,phase:1,turn:0,shield:r.floor&&r.floor%4===0?Math.ceil(life*.25):0,
      burn:0,poison:0,adds:0,wound:0,charge:0,weak:0,warning:'',rage:false};
  }
  function round(s,r,a,rng,skillBonus){
    const e=r.enemy,boss=r.node>=5,id=r.id,turn=++e.turn;
    const has=n=>s.path.legacy===n;
    const set=n=>s.gear.filter(item=>item?.set===n).length>=2;
    const phase=e.phase;
    if(turn===1&&s.gear[2]?.relic!==undefined)s.shield=Math.max(s.shield,Math.ceil(a.life*.08));
    if(boss&&id===8&&turn%4===0)e.el=(e.el+1)%5;
    const p={...s,enemy:e.hp,duelLife:e.life,burn:e.burn,poison:e.poison};
    const hit={levels:[],casts:0};
    Game.strike(p,a,rng,hit,skillBonus,e.el);
    s.hp=p.hp;s.mp=p.mp;s.shield=p.shield;e.burn=p.burn;e.poison=p.poison;
    let damage=hit.damage,extra=0;
    if(hit.element===e.el&&!has(1))damage=Math.ceil(damage*.68);
    if(e.weak){damage*=2;e.weak--;}
    if(has(0)&&hit.crit)damage+=a.attack;
    if(has(8)&&turn%3===0){damage+=a.attack;e.charge=0;}
    if(has(3)&&Workshop.active(s.home))damage+=Math.ceil(a.attack*.4);
    if(has(6)&&s.hp<a.life*.5){damage*=2;s.hp=Math.min(a.life,s.hp+Math.ceil(damage*.1));}
    if(set(0)&&hit.crit)e.weak=1;
    if(set(1)&&turn%4===0)s.shield=Math.min(a.life,s.shield+a.defense*2);
    if(set(2)&&hit.casts)s.mp=Math.min(100,s.mp+6);
    if(set(3)&&Workshop.active(s.home)&&turn%2===0)damage+=a.attack;
    if(set(4)&&turn%4===0)s.hp=Math.min(a.life,s.hp+Math.ceil(a.life*.08));
    if(e.shield){
      const blocked=Math.min(e.shield,damage*(has(4)?2:1));e.shield-=blocked;damage=Math.max(0,damage-blocked);
      if(!e.shield)e.weak=2;
    }
    if(e.adds){e.adds--;damage=Math.ceil(damage*.65);}
    const threshold=boss&&phase<3?Math.ceil(e.life*(3-phase)/3):0;
    e.hp=Math.max(threshold,e.hp-damage);e.warning='';
    if(e.hp===0)return {...hit,damage,win:true};
    if(threshold&&e.hp===threshold){
      e.phase++;e.warning=`轉入第 ${e.phase} 階`;
      if([0,9].includes(id)||r.node===6)e.adds=2;
      if([2,7,10].includes(id))e.shield=Math.ceil(e.life*.18);
    }
    e.rage=e.phase===3||turn>=16;
    let mult=e.rage?1.45:1;
    if(e.adds)mult+=.4;
    if(r.floor){if(r.floor%4===1)s.mp=Math.max(0,s.mp-4);if(r.floor%4===2)mult+=.25;}
    if(r.node===2&&turn%3===0)mult+=.75;
    if(r.node===3&&turn%2===0){e.el=(e.el+2)%5;e.wound=2;}
    if(boss){
      if((id===1||id===6)&&turn%3===0)e.wound=id===1?2:4;
      if(id===2)s.mp=Math.max(0,s.mp-a.regen);
      if(id===3&&!hit.casts)extra+=Math.ceil(a.attack*.25);
      if(id===5&&hit.casts)s.mp=Math.max(0,s.mp-8);
      if(id===7&&turn%6===0)e.shield=Math.ceil(e.life*.1);
      if(id===9&&turn%2===0)mult+=.65;
      if(id===10&&turn%2===0)e.hp=Math.min(e.life,e.hp+Math.ceil(e.attack*.4));
      if(e.charge){mult*=id===11?3:2;e.charge=0;e.weak=2;e.warning='蓄力爆發 · 破綻';}
      else if(turn%(id===11?3:5)===0){e.charge=1;mult=0;e.warning='蓄力 · 下招重擊';}
    }
    if((id===4&&boss||r.floor&&r.floor%4===3)&&turn%3===0&&!e.burn)e.hp=Math.min(e.life,e.hp+Math.ceil(e.life*.08));
    if(e.wound){extra+=Math.ceil(e.attack*.35);e.wound--;}
    const incoming=mult?Math.max(1,Math.round((mult*e.attack-a.defense)*(1-a.guard))):0;
    const block=Math.min(s.shield,incoming+extra);s.shield-=block;s.hp-=incoming+extra-block;
    if(has(5)&&turn===1)s.shield=Math.max(s.shield,Math.ceil(a.life*.15));
    if(has(7)&&turn%4===0)s.cool=s.cool.map(v=>Math.max(0,v-2));
    if(Legacy.has(s,5))s.mp=Math.min(100,s.mp+3);
    return {...hit,damage,block,received:incoming+extra-block,loss:s.hp<=0||turn>=60};
  }
  return {spawn,name,round,affixes};
})();