'use strict';
// Device preferences are independent of character exports and migration.
const Desk=(()=>{
  const prefKey='dao.preferences',prefs={quality:2,fps:30,animation:true,speed:1,log:true,notify:true,large:false,music:0,sound:0,ambient:0,muted:false,skip:false};
  try{const saved=JSON.parse(localStorage.getItem(prefKey));for(const k of Object.keys(prefs))if(typeof saved?.[k]===typeof prefs[k])prefs[k]=saved[k];}catch{}
  const tabs=['修行引導','託管總覽','存檔管理','遊戲設定'];
  const steps=[
    ['道號與靈根','cult','選定道號和靈根。金增攻、木增血、水增修速、火增暴擊、土減傷；冰、雷、風適合不同神通。',s=>!!s.name],
    ['第一次突破','cult','每秒吐納；凡人修滿 120 修為，備齊 8 靈石後按突破。修滿後暫停累積，記得返程。',s=>s.level>0],
    ['穿上戰利品','items','歷練首勝必掉裝備。到乾坤袋裝備一件。戰敗時先回低階區、穿法袍或使用治療。',s=>s.gear.some(Boolean)],
    ['參悟與施法','library','免費參悟一本凡階心法，設為主修。輔修半效。神通由左至右依冷卻與靈力施放。',s=>s.manuals[0]>=0],
    ['開爐煉丹','hall','青竹林取得青靈草與狼牙，排一爐聚氣丹。丹毒達 70 會減速，可用清心丹。',s=>s.lab.xp>0],
    ['建第一塊靈田','home','點選山谷中的靈田，建成後播種。成熟返種；可開託管。霜蛇膽來自寒潭谷，太初靈髓來自天外峰。',s=>s.home.levels[1]>0],
    ['山門問道','sect','擊敗三隻妖獸後可入青雲劍宗，弟子居領薪，任務大殿接委託。散修可自由略過。',s=>s.guild.id>=0],
    ['探查秘境','trip','從青竹林開始，秘境會替代普通歷練。金剋木、木剋土、土剋水、水剋火、火剋金，剋敵 +20%，被剋 −10%。首領有三階。',s=>s.path.totals.clears>0],
    ['渡劫與飛升','tao','後期修滿先凝神；以靈龜壁、護陣、心境及丹藥備劫。飛升需通天仙山、雷璽三片、主道 200、道心 75 及心魔不高於 40。',s=>s.level>=4],
    ['九州與萬寶樓','realm','市集切換報價，坊市購料；拍賣預扣上限。先設定靈石保留，再競價。寄物必須領取後才能輪迴。',s=>s.realm.sales.length>0]
  ];
  const slots={bak:'最近自動',older:'前二次',oldest:'前三次',manual:'手動保存',before:'操作前',migration:'遷移前',previous:'輪迴前'};
  const fmt=n=>n.toLocaleString('zh-TW');
  const duration=n=>`${Math.floor(n/3600)} 時 ${Math.floor(n/60)%60} 分 ${n%60} 秒`;
  const button=(key,title,disabled=false)=>`<button data-control="${key}" ${disabled?'disabled':''}>${title}</button>`;
  const row=(k,v)=>`<div class="desk-row"><b>${k}</b><span>${v}</span></div>`;
  const control=(k,title,on,disabled=false)=>button(k,`${title} · ${disabled?'未解鎖':on?'開':'關'}`,disabled);
  const number=(key,label,value,max)=>`<label>${label}<input data-set="${key}" type="number" min="0" max="${max}" value="${value}"></label>`;
  let page=0,guide=0,lastGuide='',focus;
  const shown=new Map();
  function apply(){
    const body=document.body;
    body.classList.toggle('quiet',!prefs.animation||prefs.quality===0);
    body.classList.toggle('economy',prefs.quality<2);body.classList.toggle('large-ui',prefs.large);
    body.dataset.speed=prefs.speed;body.style.setProperty('--motion',String(1/prefs.speed));
    $('entries').hidden=!prefs.log;
    $('fold').textContent=prefs.log?'收合':'展開';$('fold').setAttribute('aria-expanded',prefs.log);
    body.classList.toggle('folded',!prefs.log);
    Atmosphere.configure(prefs);
    try{localStorage.setItem(prefKey,JSON.stringify(prefs));}catch{toast('此裝置無法保存偏好');}
    Score.configure(prefs);
  }
  function summary(s,t){
    const h=t.home,u=t.trip,g=t.guild;
    const part=(title,glyph,body)=>`<section><h4>${art(glyph)}${title}</h4>${body}</section>`;
    return `<div class="ledger"><p>離開 ${duration(t.elapsed)}<br>有效 ${duration(t.effective)} · 上限 8 小時${t.effective<t.seconds?' · 壽盡休眠':''}</p><strong>靈石淨額 ${t.stones>0?'+':''}${fmt(t.stones)}</strong>`+
      part('修煉','lotus',`修為 +${fmt(t.xp)} · 小突破 ${t.promoted}<br>悟道 +${t.laws} · 仙靈 +${t.spirit} · 精進 ${t.levels.length}<br>餘壽 ${Heaven.remaining(s)} 年`)+
      part('歷練','fight',`擊敗 ${t.kills} · 仙路 ${t.skyWins} 勝 · 戰敗 ${t.deaths}<br>施法 ${t.casts} · 裝備 ${t.drops} · 折售 ${t.sold}<br>鎖定 ${t.locked} · 分解 ${t.recycled} · 待領 ${s.inbox.length}/12${t.blocked?' · 滿袋停戰':''}<br>功法 ${t.found.map(i=>Dao.books[i].name).join('、')||'無'} · 材料 +${Object.values(t.herbs).reduce((a,b)=>a+b,0)}`)+
      part('生產','pill',`成丹 ${t.made}（極品以上 ${t.rare}）· 炸爐 ${t.failed}<br>服丹 ${t.used} · 新丹方 ${t.formulas.length} · 補丹 ${h.brew}<br>礦石 ${fmt(h.mine)} · 泉水 ${h.water} · 珍材 ${h.gems}<br>收穫 ${h.harvest} 畦（變異 ${h.mutant}）· 打造 ${h.forge}<br>餵養 ${h.feed} · 採集 ${h.collect}<br>${h.completed.join('、')}`)+
      part('宗門','sect',`委託 ${g.tasks} · 逾期 ${g.expired} · 貢獻 +${g.points} · 俸祿 ${g.salary}`)+
      part('探索','portal',`通關 ${u.clears} · 勝 ${u.wins} · 奇遇 ${u.events}<br>材料 ${u.materials} · 裝備 ${u.drops} · 補給 ${u.pills} · 撤退 ${u.retreats}${s.path.run?.node===4?'<br>有奇遇等待選擇':''}`)+
      part('世界','cave',`${Chronicle.date(Chronicle.time(s)).text}<br>大事 ${t.worldEvents} · 拍賣結算 ${t.auctions} · 待領 ${s.realm.mail.length}`)+'</div>';
  }
  function automation(s){
    const clone=structuredClone(s);let seed=77;
    const t=Game.advance(clone,clone.at+60000,()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296));
    const h=s.home,l=s.lab,x=s.path,g=s.guild,r=Sects.active(s),a=Game.stats(s);
    const lock=s.tao.sleep?'壽盡休眠':x.run?'秘境取代歷練':s.tao.sky?'仙路中':s.tao.quiet?'閉關中':s.rest?'調息中':'';
    const active=l.auto.flatMap((v,i)=>v?[Alchemy.recipes[i].name]:[]);
    const materialDelta=l.mats.reduce((v,n,i)=>v+clone.lab.mats[i]-n,0);
    return `<h4>未來一分鐘 · 固定種子試算</h4><p>不是保證收益，不消耗正式資源。修改後重新估算。</p>`+
      row('修為／靈石淨額',`+${t.xp} ／ ${t.stones}`)+row('材料淨額／服丹',`${materialDelta} ／ ${t.used+t.trip.pills}`)+row('成丹／打造／收穫',`${t.made} ／ ${t.home.forge} ／ ${t.home.harvest}`)+
      row('目前狀態',lock||(!s.fighting?'休養':`歷練 · 每勝 ${Game.income(s.stones,Game.foe(s.zone).reward)} 石`))+
      row('修煉',a.final?'真仙悟道':s.xp===a.goal?'已滿，等待突破':`+${a.rate} / 秒`)+
      control('fight','歷練',s.fighting,!!lock)+control('cast','施法',s.auto)+button('go:battle','戰鬥')+
      row('自動換裝',`${s.kit.auto?'已啟用':'關閉'} · ${Data.grades[s.kit.threshold]}以上 · 試算 ${t.equipped} 件`)+button('go:items','配置與裝備管理')+
      row('智慧清理',s.cleanup.mode?`${s.cleanup.mode===1?'出售':'分解'} · 容量 ${s.cleanup.capacity}% · 一分鐘試算 ${t.cleaned||0} 件${t.cleanReason?' · '+t.cleanReason:''}`:'關閉')+
      '<h4>天道 · 大劫、飛升及輪迴只可手動</h4>'+Heaven.settings.map((k,i)=>control('tao:'+k,['小突破','閉關','降魔','備丹','回復'][i],s.tao[k])).join('')+
      number('tao','突破靈石與各品質服丹保留',s.tao.reserve,1e8)+button('go:tao','應劫策略')+
      '<h4>生產 · 先扣排程，停用不取消已排工作</h4>'+['sow','water','harvest','brew','forge','feed'].map((k,i)=>control('home:'+k,['播種','灌溉','收穫','補丹','煉器','餵養'][i],h.auto[k],!h.levels[[1,3,1,4,5,7][i]])).join('')+
      row('工作優先（點選置頂）',h.order.map(i=>button('order:'+i,Estate.jobs[i])).join(''))+
      row('下一分鐘狀態',h.order.map(i=>Estate.jobs[i]+'：'+(t.home.status[i]||'未啟用')).join('；'))+
      number('home','每種材料保留（與宗門取高）',h.reserve,1e8)+number('bank','洞府靈石保留',h.bank,1e8)+button('go:home','洞府配置')+
      row('自動服丹',x.run?'改用探索補給':active.join('、')||'無規則')+button('go:hall','調整丹藥與佇列')+
      '<h4>宗門與秘境</h4>'+Object.keys(Society.limits).map((k,i)=>control('guild:'+k,['領賞','接取','領薪','上繳'][i],g[k],!r||r.rank<Society.limits[k])).join('')+
      row('委託',!r?'散修':r.quest?Duties.types[r.quest.id].name:r.wait?'休整中':'等待接取')+button('go:sect','任務條件與優先序')+
      '<br>'+control('trip:auto','探索',x.auto)+control('trip:repeat','連戰',x.repeat)+control('trip:pause','稀有暫停',x.pause)+
      row('拾取與安全',`珍品以上保管 ${s.inbox.length}/12 · 秘境 ${Data.grades[x.filter]}以上，${x.retreat}% 撤退，餘 ${x.run?.budget??x.budget} 顆`)+button('go:trip','篩選及補給')+
      row('拍賣預扣',`${s.realm.lots.reduce((n,l)=>n+l.escrow,0)} 石 · 保留 ${Bazaar.reserve(s)} 石`)+button('go:realm','拍賣管理');
  }
  function settings(){
    const choice=(k,label,options)=>`<label>${label}<select data-set="${k}">${options.map(([i,name])=>`<option value="${i}" ${prefs[k]===i?'selected':''}>${name}</option>`).join('')}</select></label>`;
    return choice('quality','特效品質',[[3,'極致'],[2,'高畫質'],[1,'流暢'],[0,'省電']])+choice('fps','環境粒子上限',[[30,'30 FPS'],[60,'60 FPS']])+choice('speed','戰鬥演出速度（不加速收益）',[[1,'正常'],[1.5,'快速'],[2,'極速']])+['animation','notify','log','large'].map((k,i)=>control('pref:'+k,['動畫','通知','日誌','大字介面'][i],prefs[k])).join('')+
      (window.AudioContext?control('pref:muted','全部靜音',prefs.muted)+['music','sound','ambient'].map((k,i)=>`<label>${['五音琴樂','操作音效','環境風水'][i]} <input type="range" min="0" max="100" data-set="${k}" value="${prefs[k]}"></label>`).join('')+'<p>本機合成，預設靜音。切至背景暫停。系統減少動態優先。</p>':'此瀏覽器不支援合成音訊。');
  }
  function saves(){
    let copies=[];shown.clear();
    try{copies=Save.snapshots();for(const b of copies)shown.set(b.slot,localStorage.getItem('dao.life.'+b.slot));}catch{return '無法存取本機儲存空間。';}
    return '<p>自動保存每 10 秒及操作後執行。復原會取代整份角色，不會合併收益。請定期匯出至其他裝置。</p>'+button('manual','手動保存',!state)+button('export','匯出',!state)+button('import','匯入')+
      copies.map(b=>row(`${slots[b.slot]} · V${b.version}`,`${b.name} · ${Data.realms[b.level]}<br>${new Date(b.at).toLocaleString('zh-TW')} ${button('restore:'+b.slot,'復原')}`)).join('');
  }
  function guidePage(){
    const [title,view,desc,done]=steps[guide];
    return `<h4>${guide+1} ／ 10　${title}</h4><progress max="10" value="${state?steps.filter(v=>v[3](state)).length:0}"></progress><p>${desc}</p>`+
      button('go:'+view,state&&done(state)?'已達成 · 查看':'前往',!state)+button('next','下一條')+control('pref:skip','跳過引導',prefs.skip)+
      '<h4>修仙百科</h4>'+steps.map(([n],i)=>button('step:'+i,(state&&steps[i][3](state)?'✓ ':'')+n)).join('')+'<p>持有達 1,000 萬／1 億靈石時，普通歷練與仙路新增戰利金降為 40%／10%，不扣既有資產。出售價另計。</p>';
  }
  function open(i=0){
    page=i;if(!i&&state)guide=Math.max(0,steps.findIndex(v=>!v[3](state)));
    const d=$('desk');if(!d.open){focus=document.activeElement;d.showModal();}draw();d.scrollTop=0;
  }
  function draw(){
    $('deskTabs').innerHTML=tabs.map((v,i)=>button('page:'+i,v,i===page||!state&&i===1)).join('');
    $('deskBody').innerHTML=[guidePage,()=>automation(state),saves,settings][page]();
  }
  function suggest(s){
    const i=steps.findIndex(v=>!v[3](s)),msg=i<0?'修行百科':'下一步 · '+steps[i][0];
    $('guide').hidden=prefs.skip;if(lastGuide!==msg)$('guide').textContent=lastGuide=msg;
  }
  function init(){
    $('fold').onclick=()=>{prefs.log=!prefs.log;apply();};
    apply();$('dismiss').onclick=()=>$('desk').close();$('desk').onclose=()=>focus?.focus();
    $('guide').onclick=()=>open();$('manage').onclick=()=>open(1);
    document.addEventListener('click',e=>{Score.unlock();if(e.target.closest('button'))Score.cue('tap');});
    document.addEventListener('visibilitychange',()=>{document.body.classList.toggle('asleep',document.hidden);});
    $('desk').onchange=e=>{
      const k=e.target.dataset.set,n=e.target.valueAsNumber??Number(e.target.value);if(!k||!Number.isFinite(n)||!e.target.checkValidity())return;
      if(['home','bank','tao'].includes(k))change(()=>k==='tao'?Heaven.policy(state,'reserve',n):Estate.policy(state,k==='bank'?'bank':'reserve',n));
      else {prefs[k]=n;apply();Score.unlock();if(k==='sound')Score.cue('tap');}draw();
    };
    $('desk').onclick=e=>{
      const el=e.target.closest('[data-control]');if(!el)return;
      const [k,id]=el.dataset.control.split(':');
      if(k==='page')return open(+id);
      if(k==='go'){$('desk').close();world.switchView(id);return;}
      if(k==='step'||k==='next')guide=k==='step'?+id:(guide+1)%steps.length;
      else if(k==='pref'){prefs[id]=!prefs[id];apply();if(state)suggest(state);}
      else if(k==='manual'){try{update();Save.checkpoint(state,'manual');persist();if(!failed)toast('手動備份已保存');}catch(err){alert(err.message);}}
      else if(k==='import'){$('desk').close();$('file').click();return;}
      else if(k==='export'){downloadSave(state);return;}
      else if(k==='restore'){
        try{const copy=Save.snapshot(id,shown.get(id));if(confirm(`以${slots[id]}的「${copy.name}」覆蓋目前角色？`)){const restored=Save.replace(state,copy);$('desk').close();begin(restored);}}catch(err){alert(err.message);draw();}return;
      }else change(()=>{
        if(k==='fight')state.fighting=!state.fighting;
        if(k==='cast')state.auto=!state.auto;
        if(k==='home')Estate.policy(state,id);
        if(k==='order')Estate.policy(state,'order',+id);
        if(k==='tao')Heaven.policy(state,id);
        if(k==='guild')Society.set(state,id,0);
        if(k==='trip')Journey.setting(state,id,0);
      });
      draw();
    };
  }
  return {init,open,prefs,summary,suggest};
})();