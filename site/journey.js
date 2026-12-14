'use strict';
const Journey=(()=>{
  const modes=['探境','隱境','宗門','通天塔','問仙試煉'];
  const titles=['前路','妖獸','精英','異獸','機緣','首領','隱王'];
  const reason=(s,id,mode)=>{
    const a=Atlas.areas[id],x=s.path;
    if(s.tao.sleep||s.tao.sky||s.tao.quiet)return '請先甦醒、出關或返回凡界';
    if(!Number.isInteger(id)||!a||!Number.isInteger(mode)||!modes[mode])return '未知地點';
    if(x.run||s.rest||s.hp<=0)return '尚在行程或調息';
    if(mode===3)return x.tower>=1000000?'塔頂':'';
    if(mode===4&&(id!==11||s.level<25))return '需渡劫初期';
    if(s.level<a.level)return `需${Data.realms[a.level]}`;
    if(mode===1&&!x.clears[id])return '先完成探境';
    if(mode===2&&(!Sects.active(s)||id!==s.guild.id))return '僅本門駐區';
    return '';
  };
  function start(s,id,mode){
    const x=s.path;if(reason(s,id,mode))return false;
    x.reason='';x.run=route(s,id,mode,x.budget);return true;
  }
  function route(s,id,mode,budget){
    const floor=mode===3?s.path.tower+1:0;
    if(floor)id=(floor-1)%12;
    return {id,mode,floor,step:0,length:floor?1:Atlas.areas[id].length+Number(mode>0),node:0,choice:-1,
      delay:2,enemy:null,budget,owner:mode===2?s.guild.id:-1};
  }
  function chooseNode(r,rng){
    if(r.floor)return r.floor%5===0?5:r.floor%3===0?3:2;
    if(r.step===r.length-1)return r.mode===1||r.mode===4?6:5;
    if(!r.step)return 1;
    const roll=rng(),a=Atlas.areas[r.id];
    if(roll<.04+.03*Number(r.mode===1))return 6;
    if(roll<.16)return 3;
    if(roll<.35+(a.type===0?.15:0))return 2;
    if(roll<.8||r.step===2)return 4;return 1;
  }
  function stop(s,msg){
    const x=s.path;if(!x.run)return false;
    x.run=null;x.reason=msg;x.auto=false;x.repeat=false;return true;
  }
  function open(s,rng=Math.random){
    const r=s.path.run;if(!r||r.node||r.delay)return false;
    r.node=chooseNode(r,rng);
    if(r.node===4)r.choice=Omens.draw(s,r,rng);
    else r.enemy=Clash.spawn(s,r);
    return true;
  }
  function completion(x){return Math.floor(x.progress.reduce((sum,n)=>sum+n,0)/Atlas.areas.length);}
  function settle(s,r,rng){
    const x=s.path;if(x.run!==r||!r.enemy||r.enemy.hp>0||r.floor&&r.floor!==x.tower+1)return false;
    const a=Atlas.areas[r.id],boss=r.node>=5;
    const loot=Relics.victory(s,r,rng);r.enemy=null;r.node=0;r.step++;r.delay=3;
    const life=Game.stats(s).life;s.hp=Math.min(life,s.hp+Math.ceil(life*.12));
    if(!r.floor){
      x.progress[r.id]=Math.max(x.progress[r.id],Math.floor(r.step/r.length*(r.mode===1?100:80)));
      Relics.inc(x.reputation,r.id,boss?5:1);Relics.inc(s.guild.regions,a.zone);
      if(r.mode===2&&Sects.active(s))Duties.add(s,5,1,true);
    }
    if(r.step<r.length)return loot;
    if(r.floor){
      x.tower=r.floor;Relics.stones(s,10*Math.min(500,r.floor));
      if(boss)Relics.inc(x.fragments,(r.floor/5-1)%9,2);
    }else{
      Relics.inc(x.clears,r.id);
      if(r.mode===4){Heaven.gain(s,50);Relics.inc(x.shards,11,2);s.tao.mind=Math.min(100,s.tao.mind+5);}
      if(r.mode===2&&r.owner===s.guild.id&&Sects.active(s))Duties.reward(s,3,1,0);
    }
    Relics.inc(x.totals,'clears');
    if(x.repeat&&x.auto&&x.tower<1000000){x.run=route(s,r.id,r.mode,r.budget);x.run.delay=r.floor?5:60;}
    else stop(s,r.floor?`通天塔 ${r.floor} 層通關`:`${a.name} · 探索完成`);
    return loot;
  }
  function setting(s,key,v){
    const x=s.path;
    if(['auto','repeat','pause'].includes(key)){x[key]=!x[key];return true;}
    if(!Number.isSafeInteger(v))return false;
    const limits={retreat:[0,90],filter:[0,5],reserve:[0,1e9],pill:[-1,23],budget:[0,20]};
    if(!Object.hasOwn(limits,key)||v<limits[key][0]||v>limits[key][1])return false;
    if(key==='pill'&&v>=0&&!Alchemy.recipes[v].auto.length)return false;
    if(key==='budget'&&x.run)x.run.budget=Math.min(x.run.budget,v);
    x[key]=v;return true;
  }
  function tick(s,a,rng,out,bonus){
    const x=s.path,r=x.run,log=out.trip;
    const abort=msg=>{Relics.inc(x.totals,'retreats');stop(s,msg);log.message=msg;};
    if(r.mode===2&&s.guild.id!==r.owner)return abort('已離宗 · 返回');
    if(s.hp*100<=a.life*x.retreat)return abort('低血量 · 已撤退');
    if(r.delay){r.delay--;return;}
    if(!r.node){if(x.auto)open(s,rng);return;}
    if(r.node===4){
      const e=Omens.list[r.choice];
      if(!x.auto||x.pause&&e.rare)return;
      if(Omens.resolve(s,0,rng)){log.message=e.name;return true;}
      return;
    }
    let changed=false;
    if(x.pill>=0&&r.budget&&!s.lab.cd){
      const id=x.pill,e=Alchemy.recipes[id].effect;
      const q=s.lab.pills[id].findIndex((n,j)=>j<3&&n>x.reserve);
      const use=e==='hp'?s.hp<a.life*.65:e==='mp'?s.mp<35:e==='clean'?s.lab.tox>=45:!s.lab.buffs[id];
      if(use&&q>=0&&s.lab.pills[id][q]>x.reserve&&s.lab.tox+Alchemy.recipes[id].tox<70&&Alchemy.action(s,'use',id,1,q)){
        r.budget--;Relics.inc(x.totals,'pills');if(x.legacy===2)s.lab.tox=Math.max(0,s.lab.tox-8);a=Game.stats(s);changed=true;
      }
    }
    const hit=Clash.round(s,r,a,rng,bonus);out.levels.push(...hit.levels);out.casts+=hit.casts;
    if(out.seconds===1)log.motion=hit;
    log.hit=hit.damage;log.crit=hit.crit;log.move=Dao.skills[hit.cast]?.name||'普攻';
    if(hit.win){log.message=settle(s,r,rng);if(!x.run)log.message+=' · '+x.reason;}
    else if(hit.loss||s.hp<=0){
      if(s.hp<=0){s.hp=0;s.rest=5;}
      abort('挑戰失敗 · 停止連戰');
    }else if(s.hp*100<=a.life*x.retreat)abort('低血量 · 已撤退');
    return changed;
  }
  function valid(s,int){
    const x=s.path,arr=(a,n,max=1e9)=>Array.isArray(a)&&a.length===n&&a.every(v=>int(v,max));
    if(!x||!['auto','pause','repeat'].every(k=>typeof x[k]==='boolean')||typeof x.reason!=='string'||x.reason.length>64||/[<>&]/.test(x.reason))return false;
    if(!arr(x.progress,12,100)||!arr(x.reputation,12)||!arr(x.clears,12)||!arr(x.seen,12,31)||!arr(x.shards,12)||!arr(x.fragments,9)||!arr(x.sets,5,4095)||!arr(x.events,30))return false;
    if(!int(x.relics,4095)||!int(x.treasures,2**24-1)||!int(x.tower,1e6)||!int(x.legacy,8,-1)||x.legacy>=0&&x.fragments[x.legacy]<5)return false;
    if(!x.totals||!Object.keys(Atlas.initial().totals).every(k=>int(x.totals[k],1e9)))return false;
    if(!int(x.filter,5)||!int(x.retreat,90)||!int(x.reserve,1e9)||!int(x.budget,20)||!int(x.pill,23,-1)||x.pill>=0&&!Alchemy.recipes[x.pill].auto.length)return false;
    const r=x.run;if(r===null)return true;
    if(!r||!int(r.mode,4)||!int(r.id,11)||!int(r.step,8)||!int(r.node,6)||!int(r.delay,60)||!int(r.budget,x.budget)||!int(r.owner,7,-1))return false;
    if(r.mode===4&&(r.id!==11||s.level<25))return false;
    const template=route(s,r.id,r.mode,r.budget);
    if(template.id!==r.id||template.owner!==r.owner||template.floor!==r.floor||template.length!==r.length||r.step>=r.length||(!r.floor&&s.level<Atlas.areas[r.id].level))return false;
    if(r.mode===2&&(r.owner<0||r.id!==r.owner)||r.mode===1&&!x.clears[r.id])return false;
    if(r.node&&r.floor&&r.node!==chooseNode(r,()=>0))return false;
    if(r.node&&!r.floor&&r.step===r.length-1&&r.node!==([1,4].includes(r.mode)?6:5))return false;
    if(!r.node||r.node===4)return r.enemy===null&&(r.node===4?int(r.choice,29)&&r.step<r.length-1:r.choice===-1);
    const e=r.enemy,f=Clash.spawn(s,r);
    return r.choice===-1&&e&&e.life===f.life&&e.attack===f.attack&&int(e.hp,e.life,1)&&int(e.phase,3,1)&&int(e.turn,59)&&int(e.el,4)&&int(e.shield,e.life)&&int(e.charge,1)&&int(e.weak,2)&&int(e.adds,2)&&int(e.burn,3)&&int(e.poison,4)&&int(e.wound,4)&&typeof e.rage==='boolean'&&typeof e.warning==='string'&&e.warning.length<40&&!/[<>&]/.test(e.warning);
  }
  return {modes,titles,reason,start,route,chooseNode,stop,open,completion,settle,setting,tick,valid};
})();