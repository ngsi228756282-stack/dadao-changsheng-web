'use strict';
const Save = (()=>{
  const key='dao.life', backup=key+'.bak';
  const version=12;
  const migrations={1:s=>{
    if(!Number.isInteger(s.root)||s.root<0||s.root>4)throw Error('舊檔靈根無效');
    return {...s,...Dao.initial()};
  },2:s=>({...s,version:3,lab:Alchemy.initial()}),3:s=>({...s,version:4,home:Estate.initial()}),4:s=>{
    // v1 initializes via today's Dao defaults. Genuine v2–4 saves have 16 books and 8 skills.
    const append=(a,n,v)=>Array.isArray(a)&&a.length===n?[...a,...Array(8).fill(v)]:a;
    return {...s,version:5,guild:Sects.initial(),books:append(s.books,16,-2),skills:append(s.skills,8,0),cool:append(s.cool,8,0)};
  },5:s=>({...s,version:6,path:Atlas.initial()}),6:s=>{
    if(s.level>15)throw Error('舊境界超出範圍');
    const extend=(a,n,v)=>Array.isArray(a)&&a.length===n?[...a,v,v]:a;
    return {...s,version:7,tao:{...Heaven.initial(),won:Math.max(0,Math.floor((s.level-1)/3))},books:extend(s.books,24,-2),skills:extend(s.skills,16,0),cool:extend(s.cool,16,0)};
  },7:s=>({...s,version:8,realm:Chronicle.initial(s.tao.seconds)}),8:s=>{
    if(!Array.isArray(s.gear)||![3,12].includes(s.gear.length))throw Error('無效舊裝備');
    const gear=s.gear.slice();while(gear.length<12)gear.push(null);
    return {...s,version:9,gear,kit:Equipment.initial()};
  },9:s=>({...s,version:10,kit:{...s.kit,dispose:0,seal:6}}),10:s=>({...s,version:11,look:Data.look(),inbox:[]}),11:s=>({...s,version:12,cleanup:BagRules.defaults()})};
  const validName=n=>typeof n==='string'&&/^[\p{L}\p{N}·]{1,10}$/u.test(n);
  function decode(raw){
    if(typeof raw!=='string'||raw.length>150000)throw Error('無效或過大的存檔');
    let s=JSON.parse(raw);
    if(!s||typeof s!=='object'||Array.isArray(s))throw Error('存檔格式錯誤');
    while(Number.isInteger(s.version)&&s.version<version&&migrations[s.version])s=migrations[s.version](s);
    const int=(x,max=1e14,min=0)=>Number.isSafeInteger(x)&&x>=min&&x<=max;
    const check=ok=>{if(!ok)throw Error('存檔格式或版本不符');};
    check(s.version===version&&validName(s.name)&&int(s.root,Data.roots.length-1)&&int(s.level,Data.realms.length-1));
    check(s.look&&typeof s.look==='object'&&!Array.isArray(s.look)&&Object.keys(s.look).length===Object.keys(Data.look()).length&&Object.entries(Data.lookLimits).every(([key,max])=>int(s.look[key],max)));
    check(s.level>=Data.robeLevels[s.look.robe]);
    check(int(s.at,Date.now()+60000,1)&&int(s.stones)&&int(s.kills)&&int(s.zone,Data.zoneCap(s.level)));
    // V8 optional display/rule defaults only; never reconstruct balances or inventories.
    if(s.path?.pause===undefined&&s.path)s.path.pause=true;
    if(s.tao?.risk===undefined&&s.tao)s.tao.risk=0;
    check(Society.valid(s,int));
    check(Heaven.valid(s,int));
    check(Chronicle.validate(s,int));
    check(Journey.valid(s,int));
    check(Equipment.valid(s,int)&&BagRules.valid(s.cleanup));
    const vector=(arr,size,valid)=>Array.isArray(arr)&&arr.length===size&&arr.every(valid);
    const count=Dao.skills.length;
    check(vector(s.books,Dao.books.length,(v,i)=>int(v,Dao.bookXp.at(-1),-2)&&(v<0||Dao.eligible(s,i))));
    check(vector(s.manuals,2,id=>id===-1||(int(id,Dao.books.length-1)&&s.books[id]>=0)));
    check(s.manuals[0]===-1||s.manuals[0]!==s.manuals[1]);
    check(vector(s.skills,count,(v,i)=>int(v,Dao.skillXp.at(-1))&&(!v||s.level>=Dao.skills[i].level)));
    check(vector(s.cool,count,(v,i)=>int(v,Dao.skills[i].cd)));
    const unlocked=id=>int(id,count-1)&&s.level>=Dao.skills[id].level&&Legacy.owns(s,Dao.skills[id],2);
    check(Array.isArray(s.order)&&s.order.length<=3&&new Set(s.order).size===s.order.length&&s.order.every(i=>unlocked(i)&&!Dao.skills[i].passive));
    check(s.passive===-1||(unlocked(s.passive)&&Dao.skills[s.passive].passive));
    check(typeof s.auto==='boolean'&&int(s.mp,100)&&int(s.burn,3)&&int(s.poison,4));
    const A=Alchemy,l=s.lab;
    check(l&&int(l.xp,A.thresholds.at(-1))&&int(l.tox,100)&&int(l.decay,19)&&int(l.cd,5)&&int(l.refresh,A.cycle,1));
    check(vector(l.mats,A.materials.length,x=>int(x,A.cap))&&vector(l.stock,A.materials.length,(x,i)=>int(x,A.materials[i].stock)));
    check(vector(l.owned,A.kilns.length,(x,i)=>typeof x==='boolean'&&(!x||s.level>=A.kilns[i].level))&&l.owned[0]&&int(l.kiln,A.kilns.length-1)&&l.owned[l.kiln]);
    const size=A.recipes.length;
    check(vector(l.known,size,(x,i)=>typeof x==='boolean'&&(!x||(s.level>=A.recipes[i].level&&A.rank(s)>=A.recipes[i].rank))));
    check(vector(l.pills,size,row=>vector(row,5,x=>int(x,A.cap))));
    check(vector(l.auto,size,(x,i)=>int(x,A.recipes[i].auto.length)));
    check(vector(l.buffs,size,(x,i)=>int(x,Math.ceil(A.recipes[i].duration*1.6))));
    check(vector(l.permanent,size,(x,i)=>int(x,['life','base','mastery'].includes(A.recipes[i].effect)?5:0)));
    check(vector(l.potency,size,(x,i)=>{
      const r=A.recipes[i],n=l.buffs[i]?1:l.permanent[i];
      return int(x,Math.round(r.value*1.6)*n,r.value*n);
    }));
    check(int(l.gate,40)&&(!l.gate||[3,6,9,12].includes(s.level)));
    check(Array.isArray(l.queue)&&l.queue.length<=12&&l.queue.every(job=>job&&int(job.id,size-1)&&l.known[job.id]&&int(job.count,50,1)));
    check(int(l.total,44)&&int(l.remaining,l.total)&&(l.queue.length?l.remaining>0:l.total===0));
    check(Estate.valid(s,int));
    const need=Game.gate(s).need;
    check(int(s.focus,need)&&typeof s.prepared==='boolean'&&int(s.pity,60)&&s.pity%20===0);
    check((!s.prepared&&!s.pity)||(need>0&&s.focus===need));
    const a=Game.stats(s);check(int(s.shield,a.life));
    check(int(s.hp,a.life)&&int(s.rest,5)&&(s.hp===0)===(s.rest>0)&&typeof s.fighting==='boolean');
    check(int(s.enemy,Game.foe(s.zone).life,1)&&int(s.xp,a.goal));
    return s;
  }
  const slots=['bak','older','oldest','manual','before','migration','previous'];
  let last,recovered='',blocked=false;
  const conflict=()=>localStorage.getItem(key)!==last;
  function snapshots(){
    return slots.flatMap(slot=>{
      const raw=localStorage.getItem(key+'.'+slot);if(!raw)return [];
      try{const s=decode(raw);return [{slot,name:s.name,level:s.level,at:s.at,version:JSON.parse(raw).version}];}catch{return [];}
    });
  }
  function snapshot(slot,expected){
    if(!slots.includes(slot))throw Error('備份不存在');
    const raw=localStorage.getItem(key+'.'+slot);
    if(expected!==undefined&&raw!==expected)throw Error('備份已輪替，請重新選擇');
    return decode(raw);
  }
  function keep(slot,raw){
    if(conflict())throw Error('已有其他分頁寫入，請重新載入');
    const k=key+'.'+slot;localStorage.setItem(k,raw);
    if(localStorage.getItem(k)!==raw)throw Error('備份驗證失敗');
  }
  function checkpoint(s,slot='before'){
    const raw=JSON.stringify(s);decode(raw);keep(slot,raw);
  }
  function load(){
    last=localStorage.getItem(key);recovered='';blocked=false;
    if(last===null&&slots.every(k=>!localStorage.getItem(key+'.'+k)))return null;
    let s;
    try{s=decode(last);}catch(err){
      let v;try{v=JSON.parse(last)?.version;}catch{}
      // Never restore an older backup over a newer valid timeline on clock rollback.
      if(v>version||(v&&JSON.parse(last).at>Date.now()+60000)){blocked=true;throw err;}
      const copy=snapshots().find(b=>['bak','older','oldest'].includes(b.slot));
      if(!copy)throw err;
      recovered=copy.slot;return snapshot(recovered);
    }
    // A write error is not evidence of corruption; never fall back to older data here.
    if(JSON.parse(last).version<version)keep('migration',last);
    return s;
  }
  function write(s,newGeneration=false){
    const raw=JSON.stringify(s);
    if(blocked||conflict())throw Error('另一分頁已更新或版本不符，請重新載入');
    decode(raw);
    if(raw===last){if(!localStorage.getItem(backup))keep('bak',raw);return;}
    if(last){let valid=false;try{decode(last);valid=true;}catch{}
      if(valid){
        const older=localStorage.getItem(key+'.older'),recent=localStorage.getItem(backup);
        if(older)keep('oldest',older);
        if(recent)keep('older',recent);
        keep('bak',last);
      }else keep('quarantine',last);
    }
    // Stage an immediately usable fallback for a fresh character, import or rebirth.
    // If the primary write fails, do not leave an uncommitted character in recovery.
    const seedBackup=newGeneration||last===null||!!recovered;
    const prior=localStorage.getItem(backup);
    if(seedBackup)keep('bak',raw);
    try{
      if(conflict())throw Error('分頁衝突');
      localStorage.setItem(key,raw);last=raw;recovered='';
    }catch(err){
      if(seedBackup&&localStorage.getItem(backup)===raw&&!conflict()){
        if(prior!==null)localStorage.setItem(backup,prior);else localStorage.removeItem(backup);
      }
      throw err;
    }
  }
  function replace(s,next){
    if(blocked||conflict())throw Error('版本或分頁衝突');
    const parsed=decode(JSON.stringify(next));
    if(s)checkpoint(s);
    write(parsed,true);return parsed;
  }
  const archive=key+'.previous';
  function previous(){const raw=localStorage.getItem(archive);return raw?decode(raw):null;}
  function reincarnate(s,root,vow,confirmStep){
    const next=Heaven.rebirth(s,root,vow);if(!next||typeof confirmStep!=='function')return null;
    const raw=JSON.stringify(s);decode(raw);decode(JSON.stringify(next));
    if(!confirmStep(1)||!confirmStep(2))return null;
    if(localStorage.getItem(key)!==last||last!==raw)throw Error('進度已變更，請重新保存');
    localStorage.setItem(archive,raw);
    if(localStorage.getItem(archive)!==raw||!previous())throw Error('前世備份未通過驗證');
    write(next,true);return next;
  }
  return {load,write,decode,validName,reincarnate,previous,snapshots,snapshot,checkpoint,replace,conflict,get recovered(){return recovered;}};
})();