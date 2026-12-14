'use strict';
// View-only state. Nothing here is serialized into the character save.
function World($,D,G,onAction,labAction,homeAction,sectAction,tripAction,taoAction,realmAction){
  let gazette;
  let destiny,library;
  let hall,valley,mount,travel;
  let current,spellKey;
  let view,filter,lastZone,lastLevel,full;
  const text=(id,value)=>{if($(id).textContent!==String(value))$(id).textContent=value;};
  const itemName=x=>D.grades[x.grade]+'・'+Equipment.name(x);
  const inventory=Wardrobe($,editGear);
  document.querySelectorAll('[data-art]').forEach(el=>el.innerHTML=art(el.dataset.art));
  $('scene').append(document.createElement('div'));
  $('scene').lastChild.id='sparks';
  $('sparks').innerHTML=Array.from({length:26},(_,i)=>`<i style="left:${(i*37)%98}%;top:${30+(i*23)%50}%;animation-delay:-${i*.47}s"></i>`).join('');
  function switchView(next){
    if(view!==next)JadeArt.reset();
    view=next;$('play').dataset.view=view;
    Atmosphere.view(view);Score.route(view,current);
    if(view==='items')inventory(current);
    if(view==='library'){library??=Library($,onAction);library(current);}
    if(view==='hall'){hall??=Hall($,labAction);hall(current);}
    if(view==='sect'){mount??=Mount($,sectAction);mount.render(current);}
    else mount?.stop();
    if(view==='trip'){travel??=Travel($,tripAction);travel(current);}
    if(view==='tao'){destiny??=Destiny($,taoAction);destiny(current);}
    if(view==='realm'){gazette??=Gazette($,realmAction);gazette(current);}
    if(view==='home'){
      valley??=Valley($,homeAction);valley(current);choose('洞府');
      if(!$('entries').querySelector('[data-type="洞府"]'))log('洞府','點選樓閣建設，點府名升階。先建靈田，託管可自動播收。');
    }
    else if(filter==='洞府')choose('全部');
    if(current)Cinema.sync(view,current);
    for(const b of $('paths').querySelectorAll('[data-view]'))b.setAttribute('aria-pressed',b.dataset.view===view);
    $('effects').replaceChildren();
  }
  $('paths').onclick=e=>{const b=e.target.closest('button[data-view]');if(b)switchView(b.dataset.view);};
  function choose(key){
    filter=key;
    for(const b of $('filters').children)b.setAttribute('aria-pressed',b.dataset.log===key);
    for(const el of $('entries').children)el.hidden=key!=='全部'&&el.dataset.type!==key;
    $('entries').scrollTop=0;
  }
  $('filters').onclick=e=>{if(e.target.dataset.log)choose(e.target.dataset.log);};
  function log(type,msg){
    const el=document.createElement('div'), list=$('entries');
    el.dataset.type=type;el.hidden=filter!=='全部'&&filter!==type;
    el.innerHTML=`<time>${new Date().toTimeString().slice(0,8)}</time><b>${type}</b>`;
    el.append(msg);list.prepend(el);
    if(list.scrollTop<4)list.scrollTop=0;
    const same=list.querySelectorAll(`[data-type="${type}"]`);
    if(same.length>40)same[same.length-1].remove();
  }
  function reset(){
    lastLevel=lastZone=undefined;full=false;
    $('entries').replaceChildren();$('items').scrollTop=0;choose('全部');switchView('cult');
    log('系統','已入仙途，進度將自動保存。');
    log('修行','入定吐納，修為與歷練可同時進行。');
  }
  function fx(cls,msg='',glyph=''){
    if(document.hidden||document.body.classList.contains('quiet')||document.body.classList.contains('economy')&&!cls.includes('flash'))return;
    const el=document.createElement('div');el.className=cls;
    if(glyph)el.innerHTML=typeof glyph==='object'?regalia(glyph.slot,glyph.kind):art(glyph);
    el.append(msg);$('effects').append(el);
    setTimeout(()=>el.remove(),cls.includes('flash')?2400:950);
  }
  function rise(realm){
    Cinema.rise(current);
    log('修行',`突破成功，已至${realm}！`);
    fx('flash rise',`突破 · ${realm}`,'lotus');
  }
  function events(s,a,t){
    if(!t?.seconds)return;
    const foe=D.foes[s.zone];
    Cinema.events(view,s,t);
    const h=t.home;
    if(t.equipped)log('修行',`自動換裝 ${t.equipped} 件`);
    if(t.blocked&&(!s.cleanup.mode||t.seconds>=30))log('系統','鎖定保護：乾坤袋已滿，請整理後重啟歷練');
    if(t.cleaned)log('修行',`智慧清理 ${t.cleaned} 件 · 自動取回 ${t.taken} 件`);
    if(t.held)log('系統',`滿袋 · ${t.held} 件珍品以上轉入待領`);
    if(t.locked||t.recycled)log('修行',`戰利品 · 鎖定 ${t.locked} 件，分解 ${t.recycled} 件`);
    if(t.worldEvents&&t.seconds<30&&s.realm.event>=0)log('系統','天機快報 · '+Chronicle.events[s.realm.event].name);
    if(t.auctions&&t.seconds<30&&s.realm.mail.length)log('系統',`拍賣寄物待領 · ${s.realm.mail.length} 件`);
    const g=t.guild;
    if(t.trip.message&&t.seconds<30)log('修行','秘境 · '+t.trip.message);
    if(t.trip.hit&&view==='trip'&&t.seconds<30){fx('slash');fx(t.trip.crit?'hit crit':'hit',`${t.trip.move} −${t.trip.hit}`);}
    if(t.trip.drops&&t.seconds<30&&view==='trip')fx('flash rare',t.trip.message||'秘寶入袋','jade');
    if(g.event>=0)log('修行','宗門來信 · '+Society.events[g.event][0]);
    if(g.points||g.expired)log('修行',`宗門 · 完成 ${g.tasks} · 逾期 ${g.expired} · 貢獻 +${g.points}`);
    for(const name of h.completed){log('洞府',`落成 · ${name}`);if(t.seconds<30)fx('flash rise',name,'cave');}
    if(h.harvest)log('洞府',`收穫 ${h.harvest} 畦，變異 ${h.mutant} 畦`);
    if(h.forge||h.feed||h.brew)log('洞府',`打造 ${h.forge} 件 · 餵養 ${h.feed} 次 · 補丹 ${h.brew} 爐`);
    if(h.mine||h.collect||h.gems)log('洞府',`採礦 +${h.mine} · 採集 +${h.collect} · 珍材 +${h.gems}`);
    if(t.assist&&t.seconds<30)log('戰鬥',`霜牙追擊 · ${t.assist} 傷害`);
    for(const id of t.formulas)log('修行',`習得丹方 · ${Alchemy.recipes[id].name}`);
    if(t.made||t.failed)log('修行',`成丹 ${t.made} · 極品以上 ${t.rare} · 炸爐 ${t.failed}`);
    if(t.used)log('修行',`自動服丹 ${t.used} 次 · ${Alchemy.recipes[t.lastUse].name}`);
    if(t.seconds<30){
      const rare=Object.keys(t.herbs).filter(id=>id%2===1);
      if(rare.length){
        const msg=rare.map(id=>`${Alchemy.materials[id].name} ×${t.herbs[id]}`).join('、');
        log('修行','稀有材料 · '+msg);
        if(!t.result)fx('flash rare herbDrop','稀有 · '+msg);
      }
      if(t.result){
        const {id,q}=t.result;
        const msg=q<0?'炸爐 · 已回收珍材':`${Alchemy.qualities[q]} · ${Alchemy.recipes[id].name}`;
        fx(`flash furnaceFx ${q<0?'explode':q>=3?'rare perfect':'finished'}`,msg,q<0?'':'pill');
        log('修行',msg);
      }
    }
    for(const id of t.found)log('修行',`拾得典籍《${Dao.books[id].name}》，可至功法參悟`);
    for(const name of t.levels)log('修行','精進 · '+name);
    if(t.seconds>=30){
      log('系統',`離線結算 ${t.seconds} 秒，修為 +${t.xp}，靈石 +${t.stones}，裝備 +${t.drops}`);return;
    }
    if(t.damage){
      const crit=t.crit,k=Dao.skills[t.cast];
      if(view==='battle'){
        if(k){
          fx(`invoke el${k.element}`,k.name,k.glyph);
          fx(`wave el${k.element} ${k.effect}`);
        }else fx('slash');
        const type=Dao.match(t.element,s.zone);
        fx(crit?'hit crit':'hit',`${crit?'暴擊 ':''}−${t.damage}${type>1?' 剋':type<1?' 抗':''}`);
        if(t.effect)fx('invoke blessing',t.effect);

      }
      log('戰鬥',`${k?k.name+' · ':''}${crit?'暴擊！':''}對${foe}造成 ${t.damage} 點傷害${t.dot?`（含持續 ${t.dot}）`:''} ${t.effect}`);
    }
    if(t.kills)log('戰鬥',`擊敗${foe} × ${t.kills}，靈石淨額 ${t.stones}${t.sold?'（含折售）':''}`);
    if(t.deaths)log('戰鬥','歷練受挫，調息後再戰。建議補法袍、配置靈龜壁或退回前區。');
    if(t.drops){
      const drops=t.dropped;
      for(const x of drops)log('修行','獲得 '+itemName(x));
      const x=drops.reduce((best,v)=>v.grade>best.grade?v:best);
      fx(`flash loot grade${x.grade}${x.grade>=2?' rare':''}`,'獲得 '+itemName(x),x);
    }
  }
  const line=(label,value)=>`<div class="line"><span>${label}</span><b>${value}</b></div>`;
  function meter(id,v,max){text(id,`${v} / ${max}`);$(id+'Bar').style.width=`${100*v/max}%`;}
  function render(s,t){
    current=s;Score.route(view,s);
    Desk.suggest(s);
    if(view==='library')library(s);
    if(view==='hall')hall(s);
    if(view==='home')valley(s,t);
    if(view==='sect')mount.render(s);
    if(view==='trip')travel(s);
    if(view==='tao')destiny(s,t);
    if(view==='realm')gazette(s);
    Cinema.sync(view,s);
    const a=G.stats(s),z=s.zone,r=D.roots[s.root],realm=D.realms[s.level],status=s.tao.sleep?'壽盡休眠':s.tao.sky?Heaven.skies[s.tao.sky-1][0]:s.tao.quiet?'閉關中':s.rest?`調息 ${s.rest} 秒`:s.path.run?'秘境探索中':s.fighting?'自動戰鬥中':'休養中';
    $('fight').disabled=$('zones').disabled=!!(s.path.run||s.tao.sky||s.tao.sleep||s.tao.quiet);
    const title=Heaven.titles[s.tao.title];
    text('player',s.name+' · '+(s.tao.title===4&&s.level<13&&s.tao.lives?'前世稱號：':'')+title);
    $('player').title=`本世境界：${D.realms[s.level]}｜佩戴稱號：${title}｜第 ${s.tao.lives+1} 世`;
    if(lastLevel!==s.level){
      if(lastLevel!==undefined&&s.level%3===1)log('系統',`解鎖歷練地區：${s.level>15?Heaven.skies[(s.level-16)/3][0]:D.zones[a.maxZone]}`);
      lastLevel=s.level;text('realm',realm);text('fighter',s.name);
      $('crest').innerHTML=icon(s.root);$('crest').style.color=r[2];
      text('talent',`${realm} · ${r[0]}靈根`);text('trait',r[1]);
      text('xpTitle',realm+' · 修為');
    }
    if(lastZone!==z){
      lastZone=z;$('scene').dataset.zone=z;$('monster').src=`foe${z}.svg`;$('monster').alt=D.foes[z];text('foe',`${D.foes[z]} · ${D.roots[Dao.enemies[z]][0]}`);
    }
    const band=s.stones>=D.balance.wealthy?2:s.stones>=D.balance.rich?1:0;
    if($('zones').dataset.band!==`${band}/${a.maxZone}`){
      $('zones').dataset.band=`${band}/${a.maxZone}`;
      $('zones').innerHTML=D.zones.slice(0,a.maxZone+1).map((v,i)=>`<option value="${i}">${v} · 每勝 ${G.income(s.stones,G.foe(i).reward)} 靈石</option>`).join('');
    }
    $('zones').value=z;text('stones',s.stones.toLocaleString('zh-TW'));
    meter('hp',s.hp,a.life);meter('enemy',s.enemy,G.foe(z).life);meter('xp',a.final?a.goal:s.xp,a.goal);
    if(a.final)text('xp','圓滿');
    const g=G.gate(s),ready=g.ready;
    text('rate',a.final?'圓滿':`修為 +${a.rate}/秒`);
    text('up',a.final?'真仙圓滿':g.need?`準備破境 · ${g.chance}%`:`突破至${D.realms[s.level+1]} · ${a.cost} 靈石`);
    $('up').disabled=!ready;
    text('breath',a.final?'道心圓滿':s.xp<a.goal?`自動吐納 · 每秒修為 +${a.rate}`:s.focus<g.need?`瓶頸 · 凝神 ${s.focus} / ${g.need} 秒`:ready?'靈氣充盈 · 可突破':'修為已滿 · 積攢靈石');
    if(!$('stats').childElementCount)$('stats').innerHTML=['氣血','攻擊','防禦','修為','靈力','暴擊率','流派'].map((label,i)=>line(label,`<span id="stat${i}"></span>`)).join('');
    const school=s.manuals.map(id=>Dao.books[id]?.school).filter(Boolean).join('・');
    [`${s.hp} / ${a.life}`,a.attack,a.defense,a.final?'圓滿':`${s.xp} / ${a.goal}`,`${s.mp} / 100`,`${+(a.crit*100).toFixed(1)}%`,school||'散修'].forEach((v,i)=>text('stat'+i,v));
    const key=s.order.join(',');
    if(spellKey!==key){
      spellKey=key;$('spells').innerHTML=`<span id="mana"></span>`+s.order.map(i=>`<i title="${Dao.skills[i].name}">${art(Dao.skills[i].glyph)}<b id="cd${i}"></b></i>`).join('');
    }
    text('mana',`靈力 ${s.mp}${s.shield?' · 盾 '+s.shield:''}${s.auto?'':' · 停施'}`);
    text('foe',`${D.foes[z]} · ${D.roots[Dao.enemies[z]][0]}${s.burn?' 灼'+s.burn:''}${s.poison?' 毒'+s.poison:''}`);
    for(const i of s.order)text('cd'+i,s.cool[i]||'');
    const needs=[];
    if(s.xp<a.goal)needs.push(`${a.goal-s.xp} 修為`);
    if(s.stones<a.cost)needs.push(`${a.cost-s.stones} 靈石`);
    if(s.focus<g.need)needs.push(`凝神 ${g.need-s.focus} 秒`);
    if(g.reason)needs.push(g.reason);
    text('goal',s.tao.sleep?'壽盡休眠，請至天道甦醒':Heaven.remaining(s)<=10?'壽元將盡，請至天道續命':a.final?'已入真仙，前往天道淬鍊仙體。':ready?'條件已齊，前往修煉突破。':`突破${D.realms[s.level+1]}\n尚需 ${needs.join('、')}${!s.books.some(v=>v>=0)?'\n前往功法，免費參悟凡階典籍。':''}`);
    text('event',`${s.tao.sky?'天道':D.zones[z]} · ${status}\n累計擊敗 ${s.kills} 隻妖獸`);
    const packed=s.bag.length>=D.capacity;
    text('status',packed&&s.kit.seal<6&&!s.path.run&&!s.tao.sky?'滿袋保護 · 清理後繼續歷練':packed&&s.inbox.length>=12?'裝備暫停掉落 · 請整理乾坤袋':`${status} · 擊敗 ${s.kills}`);text('fight',s.fighting?'暫停歷練':'繼續歷練');
    if(view==='items')inventory(s);else text('badge',s.bag.length||'');events(s,a,t);
    if(ready&&!full)log('修行','突破條件已齊，請至修煉頁突破。');full=ready;
  }
  return {reset,log,rise,itemName,render,switchView,replay:result=>mount?.replay(result),promote:label=>fx('flash rise','晉升 · '+label,'sect'),awaken:label=>fx('flash rise',label,'portal')};
}