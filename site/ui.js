'use strict';
const $=id=>document.getElementById(id), D=Data, G=Game;
let state, root=1, timer, savedAt=0, failed=false;
const world=World($,Data,Game,(action,id)=>change(()=>{
  if(!Dao.configure(state,action,id))return toast('條件不足，請查看功法或神通詳情');
  const verb={buy:'購得',learn:'參悟',main:'主修',sub:'輔修',unbook:'卸下',first:'優先施放',toggle:state.order.includes(id)||state.passive===id?'裝備':'卸下'};
  const entry=['toggle','first'].includes(action)?Dao.skills[id]:Dao.books[id];
  const msg=action==='auto'?`自動施法已${state.auto?'開啟':'關閉'}`:`${verb[action]} · ${entry.name}`;
  world.log('修行',msg);toast(msg);
}),labAction,homeAction,sectAction,tripAction,taoAction,realmAction);
function realmAction(key,id,n,label){
  let success=false;
  change(()=>{
    const w=state.realm;
    if(!Number.isSafeInteger(n)||n<0||!Number.isSafeInteger(id))return;
    if(['bid','instant','list'].includes(key)&&!backupBefore())return;
    if(key==='social')success=Bonds.act(state,id,n);
    if(key==='bid'||key==='instant')success=Bazaar.bid(state,id,n,key==='instant');
    if(key==='list')success=Bazaar.consign(state,id,n);
    if(key==='claim')success=Bazaar.collect(state,id);
    if(key==='market'&&n<=Data.zoneCap(state.level)){w.market=n;success=true;}
    if(key==='reserve'&&n<=Alchemy.limit){w.reserve=n;success=true;}
    if(success)world.log('修行','九州 · '+label);
  });
  toast(success?label:'未執行：請檢查資格、資源保留、出價或冷卻');return success;
}
function taoAction(key,i,root,vow){
  const H=Heaven;
  if(key==='gate')return showGate();
  if(key==='archive'){
    try{const prev=Save.previous();if(!prev)return toast('尚無輪迴備份');
      const link=document.createElement('a');link.download=`大道長生-前世-${prev.name}.json`;
      link.href=URL.createObjectURL(new Blob([JSON.stringify(prev)],{type:'application/json'}));link.click();setTimeout(()=>URL.revokeObjectURL(link.href),2000);
    }catch{toast('無法讀取輪迴備份');}return;
  }
  if(key==='rebirth'){
    if(state.realm.mail.length||state.realm.lots.some(l=>l.seller===-1||l.leader===-1))return toast('請先完成拍賣交割及領取寄物');
    update();persist();if(failed)return;
    try{
      const next=Save.reincarnate(state,root,vow,n=>confirm(n===1?
        `轉世後重回凡人，靈根：${D.roots[root][0]}，獲得 ${H.reward(state)} 點。保留天賦、稱號、圖鑑及四分之一大道感悟。重置其他養成與物資。確定？`:
        '最後確認：保存並覆換上一份前世備份，重置本世經營、裝備、待領、功法與進度？性別與個人偏好保留，境界衣裝重置。'));
      if(next){begin(next);playVision('cycle','輪迴重修 · 第 '+(next.tao.lives+1)+' 世');}
    }catch(err){toast('無法安全重修：'+err.message);}return;
  }
  change(()=>{
    const ok=H.life(state,key)||H.mind(state,key,i)||H.inherit(state,key,i)||H.sky(state,key,i)||H.policy(state,key,i)||(['seal','ward','stance'].includes(key)&&H.equip(state,key==='stance'?i:key));
    if(!ok)toast('條件未滿，請檢查資源、保留值或行程');
    else if(key==='mirror')playVision('shadow','問心 · '+H.mood(state.tao));
    else if(key==='sky'&&i)playVision('ascend',H.skies[i-1][0]);
  });
}
function tripAction(key,id,v,label){
  const expected=state.path.run,step=expected?.step;
  change(()=>{
    const x=state.path;if(expected!==x.run||step!==x.run?.step)return toast('行程已更新');
    let ok;
    if(key==='start')ok=Journey.start(state,id,v);
    else if(key==='stop')ok=Journey.stop(state,'主動撤退');
    else if(key==='next')ok=Journey.open(state);
    else if(key==='choice')ok=Omens.resolve(state,id);
    else if(key==='attune'){ok=Relics.attune(state,id);if(ok&&x.legacy>=0)world.awaken(Relics.schools[id][0]);}
    else if(key==='forge')ok=Relics.forge(state,id,v);
    else ok=Journey.setting(state,key,id);
    if(!ok)return toast('條件不足：請檢查進度、背包與保留量');
    world.log('修行','秘境 · '+(typeof ok==='string'?ok:label));
  });
}
function sectAction(key,id,label){
  if(key==='leave'&&!confirm('離宗將扣除本門 20% 剩餘貢獻並終止任務、修煉和託管。保留已學傳承及身分。'))return;
  let result;
  change(()=>{
    const s=state,r=Sects.active(s);
    if(key==='leave'&&!backupBefore())return;
    if(key==='join')result=Sects.join(s,id);
    else if(!r)return;
    else if(key==='leave')result=Sects.leave(s);
    else if(key==='promote'){result=Sects.promote(s);if(result)world.promote(Sects.titles[r.rank]);}
    else if(key==='accept')result=Duties.accept(s,id);
    else if(key==='claimTask')result=Duties.claim(s);
    else if(key==='cancel'&&r.quest){r.quest=null;r.wait=30;result=true;}
    else if(key==='buy')result=Duties.buy(s,id);
    else if(key==='salary')result=Duties.salary(s);
    else if(key==='train')result=Duties.train(s);
    else if(key==='legacy')result=Legacy.unlock(s);
    else if(key==='event')result=Society.resolve(s,id);
    else if(['match','trial','exam'].includes(key)){
      result=Arena.fight(s,key);if(result){world.replay(result);label=r.history[0];}
    }else if(['lesson','teach','gift','master','diplomacy'].includes(key))result=Relations.talk(s,key,id);
    else result=Society.set(s,key,id);
    if(result)world.log('修行',typeof result==='string'?result:'宗門 · '+label);
  });
  if(!result)toast('未達條件，請確認身分、資源與冷卻時間');
  else if(typeof result==='boolean')toast(label);
  return result;
}
function homeAction(group,key,id,label){
  const item=state.bag[id];
  if(key==='break'&&(!item||!confirm(`分解${world.itemName(item)}？此操作無法復原。`)))return;
  change(()=>{
    if(['break','plus'].includes(key)&&state.bag[id]!==item)return toast('背包已更新，請重選');
    if(key==='break'&&!backupBefore())return;
    const result=group==='build'?Estate.build(state,id):group==='farm'?Estate.tend(state,key,id):
      group==='policy'?Estate.policy(state,key,id):Workshop.change(state,key,id);
    if(!result)return toast('尚未符合條件，請檢查資源、地塊或背包');
    const msg=label+(key==='harvest'&&id!==99&&result===2?' · 變異收成！':'');
    world.log('洞府',msg);toast(msg);
  });
}
function labAction(key,id,n,q){
  const job=state.lab.queue[id];
  change(()=>{
    const A=Alchemy;
    if(['sell','sellPill'].includes(key)&&!backupBefore())return;
    if(key==='cancel'&&job!==state.lab.queue[id])return toast('該批已完成，請重新選擇');
    if(!A.action(state,key,id,n,q))return toast(key==='cancel'?'材料空間不足，未取消排程':key==='use'?'目前無法服用：請檢查藥效、丹毒、境界與服用上限':'條件不足或庫存已變動');
    if(key==='brew')Cinema.craft('herbs');
    const label={brew:'排入丹爐',learn:'研習',kiln:'換用',buy:'購入',sell:'出售',sellPill:'出售',use:'服用',rule:'調整服丹',cancel:'取消並退料'};
    const item=key==='kiln'?A.kilns[id]:['sell','buy'].includes(key)?A.materials[id]:A.recipes[key==='cancel'?job.id:id];
    const msg=`${label[key]} · ${item.name}${n>1&&key!=='rule'?' ×'+n:''}`;
    world.log('修行',msg);toast(msg);
  });
}
const btn=(text,action)=>`<button data-action="${action}">${text}</button>`;
function toast(text){
  if(!Desk.prefs.notify&&!failed)return;
  $('notice').textContent=text;$('notice').hidden=false;
  clearTimeout(timer);timer=setTimeout(()=>$('notice').hidden=true,3200);
}
function modal(title,html){
  $('heading').textContent=title;$('content').innerHTML=html;$('modal').showModal();
}
for(const id of ['lotus','help','storage','dice'])$(id).innerHTML=icon(id);
$('dust').innerHTML=Array.from({length:52},()=>`<i style="left:${Math.random()*100}%;top:${Math.random()*100}%;animation-delay:-${Math.random()*10}s"></i>`).join('');
function selectRoot(i){
  root=i;
  [...$('roots').children].forEach((el,j)=>el.setAttribute('aria-pressed',i===j));
  const [name,desc,color]=D.roots[i];
  $('gift').innerHTML=`<strong style="color:${color}">${name}靈根</strong>　${desc}`;
}
D.roots.forEach(([name,,color],i)=>{
  const el=document.createElement('button');el.type='button';el.style.setProperty('--element',color);
  el.innerHTML=icon(i)+name;el.onclick=()=>selectRoot(i);$('roots').append(el);
});
selectRoot(root);
$('dice').onclick=()=>{
  const pick=a=>a[Math.floor(Math.random()*a.length)];
  $('name').value=pick('沈雲葉白江楚顧林謝洛')+pick(['清玄','無涯','長風','聽雪','知微','望舒','明月','逐塵']);
};
$('create').onsubmit=e=>{
  e.preventDefault();const name=$('name').value.trim();
  if(!Save.validName(name))return toast('道號請用 1 至 10 個文字、數字或間隔號「·」');
  const fresh=G.create(name,root);fresh.look=Collection.creation();begin(fresh);
};
$('close').onclick=()=>$('modal').close();
$('help').onclick=()=>Desk.open(0);
$('storage').onclick=()=>Desk.open(2);
$('restore').onclick=()=>$('file').click();
$('content').onclick=e=>{
  const action=e.target.dataset.action;
  if(action==='prepare'){change(()=>{if(G.prepare(state))world.log('修行','已凝聚丹力，提升本次破境機率');});showGate();}
  if(action==='attempt'){$('modal').close();attempt();}
  if(action==='recover'){$('modal').close();Desk.open(2);}
};
function downloadSave(s){
  const link=document.createElement('a');link.download=`大道長生-${s.name}.json`;
  link.href=URL.createObjectURL(new Blob([JSON.stringify(s)],{type:'application/json'}));
  link.click();setTimeout(()=>URL.revokeObjectURL(link.href),2000);
}
$('file').onchange=async e=>{
  const file=e.target.files[0];e.target.value='';if(!file)return;
  try{
    if(file.size>450000)throw Error('檔案過大');
    const next=Save.decode(await file.text());
    if(!confirm(`載入「${next.name}」的存檔？將覆蓋目前進度。`))return;
    const stored=Save.replace(state,next);$('modal').close();begin(stored);
  }catch(err){alert('未覆寫存檔。請確認 V1–V12 格式、儲存空間及分頁狀態。'+err.message);}
};
let stale=false;
function conflict(){
  if(stale)return true;
  try{if(!Save.conflict())return false;}catch{return false;}
  stale=failed=true;$('saveState').textContent='另一分頁已更新 · 本頁停寫';
  modal('已暫停這個分頁','另一分頁已保存新進度，為避免覆蓋，本頁停止結算與儲存。請重新載入。');return true;
}
function persist(){
  if(!state||conflict())return;
  savedAt=Date.now();
  try{Save.write(state);$('saveState').textContent='已自動存檔';failed=false;}
  catch(err){$('saveState').textContent='存檔失敗，請匯出備份';if(!failed){toast(err.message);world.log('系統','存檔失敗，請匯出備份');}failed=true;}
}
function begin(s){
  state=s;$('start').hidden=true;$('play').hidden=false;document.body.classList.add('playing');
  $('banner').hidden=false;world.reset();update();persist();
}
function update(){
  if(!state||stale)return;
  const t=G.advance(state);
  if(t.promoted)world.log('修行',`自動小突破 ${t.promoted} 次 · ${D.realms[state.level]}`);
  if(t.seconds>=30){
    modal('離線收穫',Desk.summary(state,t));
  }
  world.render(state,t);
  if(t.seconds>=30||Date.now()-savedAt>=10000)persist();
}
function change(fn){if(conflict())return;if(Date.now()-state.at>=1000)update();if(stale)return;fn();world.render(state);persist();}
function backupBefore(){
  try{Save.checkpoint(state);return true;}catch(err){alert('備份失敗，已停止操作：'+err.message);return false;}
}
function showGate(){
  const g=G.gate(state),a=G.stats(state);
  if(!g.trial)return;
  modal(g.trial.name,`<div class="rite">${art('lotus')} 成功率 ${g.chance}%</div>
    <p>${g.reason||'可於天道配置應劫策略。每重失守即止；護陣及丹藥只保護一次。'}</p>
    ${g.trial.waves.map((w,i)=>`<div>第 ${i+1} 重 · ${D.roots[w.el][0]}${w.kind}　威壓 ${w.force} · 抵禦 ${w.defense} · 殘壓 ${w.damage}</div>`).join('')}
    <p>靈石 ${state.stones} ／ 需 ${a.cost}　凝神 ${state.focus} / ${g.need}</p><p>${state.lab.gate?`突破丹 +${state.lab.gate}% · 嘗試後消耗`:'可先至煉丹 → 丹藥服用對應突破丹。'}</p>
    <p>${g.chance<65?'高危 · 建議先回滿氣血並清心':g.chance<90?'慎行 · 建議配置護身神通與玉佩':'低危 · 可應劫'}。淬骨耗血、落雷耗靈、問心減執。失敗損失 ${g.loss} 靈石，心魔 +8，保留修為與凝聚丹力，保底累加 20 點。</p>
    ${state.prepared?'丹力已凝聚。':g.chance<100?`<button data-action="prepare" ${!g.ready||state.stones<g.fee+a.cost?'disabled':''}>凝聚丹力至 ${G.gate({...state,prepared:true}).chance}% · ${g.fee} 靈石</button>`:''}
    <button data-action="attempt" ${g.ready?'':'disabled'}>${state.level===27?'消耗三片雷璽飛升（成功時）':'確認應劫'}</button>`);
}
function attempt(){change(()=>{
  const g=G.gate(state);if(!g.ready)return;
  if(g.trial&&g.chance<state.tao.risk&&!confirm('成功率低於期望，仍要渡劫？'))return;
  if(g.trial&&!backupBefore())return;
  const waves=[],win=G.breakthrough(state,Math.random,{},waves);
  if(win)world.rise(D.realms[state.level]);
  else {const msg=`未破瓶頸，靈石 −${g.loss}，下次成功率 ${G.gate(state).chance}%`;world.log('修行',msg);toast(msg);}
  if(g.trial)playVision(win&&state.level===28?'ascend':'storm',win?'破境 · '+D.realms[state.level]:'劫雲未散 · 心魔 +8',waves);
});}
$('up').onclick=()=>G.gate(state).need?showGate():attempt();
$('fight').onclick=()=>change(()=>{state.fighting=!state.fighting;world.log('系統',state.fighting?'繼續歷練':'已暫停歷練，休養回血');});
$('zones').onchange=e=>{const z=Number(e.target.value);change(()=>{G.travel(state,z);world.log('修行','前往'+D.zones[state.zone]);});};
function editGear(key,i,x,choice,source){
  const E=Equipment;
  let success=false;
  change(()=>{
    const k=state.kit,idx=state.bag.indexOf(x),worn=state.gear.indexOf(x);
    if(!Number.isInteger(i))return;
    let msg='裝備配置已更新';
    if(['save','load','clear'].includes(key)){
      if(key!=='load'&&k.plans[i]&&!confirm('變更配置將解除原有引用，確定？'))return;
      if(key!=='load'&&!backupBefore())return;
      success=E.plan(state,i,key);if(key==='load')msg='已套用配置，暫停自動換裝';
    }else if(key==='auto'){k.auto=!k.auto;success=true;}
    else if(key==='dispose'||key==='seal'){
      if(key==='dispose'?(i<0||i>2):(i<1||i>6))return;
      k[key]=i;success=true;
    }
    else if(key==='kitStyle'||key==='kitQuality'){
      if(i<0||i>5)return;k[key==='kitStyle'?'preference':'threshold']=i;success=true;
    }else if(key==='optimize'){const n=E.optimize(state);msg=`擇優換裝 ${n} 件`;success=true;}
    else if(!x||idx<0&&worn<0)return toast('裝備已變動，請重新選擇');
    else if(key==='lock'){x.lock=!x.lock;success=true;msg=x.lock?'鎖定':'解鎖';}
    else if(key==='favorite'){x.favorite=!x.favorite;success=true;msg=x.favorite?'已收藏':'已取消收藏';}
    else if(key==='equip'||key==='wear'){success=idx>=0&&E.equip(state,idx,key==='wear'?i:undefined);msg='穿戴';}
    else if(key==='remove'){success=worn>=0&&G.inventory(state,'remove',worn);msg='卸下';}
    else if(key==='sell'||key==='sellBag'){
      if(idx<0||E.protectedItem(state,x))return;
      if(!E.plain(state,x)&&!confirm(`確定出售${E.name(x)}？所有養成將失去。`))return;
      if(!backupBefore())return;msg=`出售 · +${G.price(x)} 靈石`;success=G.inventory(state,'sell',idx);
    }else if(key==='improve'){
      const op=Object.keys(E.actions)[i];msg=E.actions[op];
      if(op==='transfer'&&(!source||state.bag[choice]!==source||!confirm(`將消耗「${E.name(source)}」並把養成轉入「${E.name(x)}」，目標原有鑲嵌與銘刻可能被替換。確定？`)))return;
      if(['wash','gem','rune'].includes(op)&&x[op==='wash'?'affix':op]!==undefined&&!confirm(`確定${msg}並替換原有效果？`))return;
      if(!backupBefore())return;success=E.improve(state,x,op,choice);
      if(success)Cinema.craft(op==='awake'?'awaken':'temper');
      if(success&&!document.body.classList.contains('quiet')&&!matchMedia('(prefers-reduced-motion:reduce)').matches){
        $('inspection').animate([{boxShadow:'0 0 4px #ffe6ab'},{boxShadow:`0 0 90px ${op==='awake'?'#ffd25d':'#79f6e7'}`},{boxShadow:'0 0 4px #ffe6ab'}],op==='awake'?1200:600);
      }
    }
    const result=success?msg+(x&&['improve','wear','remove','equip','sellBag','sell','lock'].includes(key)?' · '+E.name(x):''):'未變更：請檢查條件、保護及背包空間';
    if(success)world.log('修行',result);
    if($('inspection').open){const note=$('craftNote');note.hidden=false;note.textContent=result;clearTimeout(note.timer);note.timer=setTimeout(()=>note.hidden=true,2000);}
    else toast(result);
  });
  return success;
}
$('bulk').onclick=()=>change(()=>{
  const q=BagRules.quote(state,state.bag.filter(x=>Equipment.plain(state,x)),'sell');
  if(q.reason)return toast(q.reason);
  if(!confirm(`出售全袋素凡品 ${q.list.length} 件（含篩選外），排除 ${state.bag.length-q.list.length} 件，共 ${q.stones} 石？`)||!backupBefore())return;
  if(BagRules.commit(state,q))world.log('修行',`批售 ${q.list.length} 件 · +${q.stones} 靈石`);
});
$('claimLoot').onclick=()=>change(()=>toast(`已取回 ${Equipment.claim(state)} 件`));
$('salvage').onclick=()=>change(()=>{
  const q=BagRules.quote(state,state.bag.filter(x=>Equipment.plain(state,x)),'break');
  if(q.reason)return toast(q.reason);
  const mats=Object.entries(q.mats).map(([i,n])=>Alchemy.materials[i].name+' ×'+n).join('、');
  if(confirm(`全袋分解 ${q.list.length} 件素凡品（含篩選外），取得 ${mats}？`)&&backupBefore()&&BagRules.commit(state,q))toast(`已分解 ${q.list.length} 件`);
});
Collection.init();Desk.init();
try{const s=Save.load();if(s){const recovered=Save.recovered;begin(s);if(recovered)world.log('系統','主檔異常，已讀取自動備份。');}}catch{
  $('create').querySelector('.enter').disabled=true;
  modal('無法安全讀取存檔','請檢查系統時間、版本及儲存權限。為保護原進度，已停用新建角色。'+btn('查看可用備份','recover'));
}
let tickTimer;
function schedule(){clearTimeout(tickTimer);if(document.hidden||stale)return;
  tickTimer=setTimeout(()=>{if(state&&!document.hidden&&Date.now()-state.at>=1000)update();schedule();},state?Math.max(50,Math.min(1000,state.at+1000-Date.now())):1000);
}
schedule();
window.addEventListener('storage',e=>{if(state&&(!e.key||e.key==='dao.life'))conflict();});
document.addEventListener('visibilitychange',()=>{if(document.hidden)persist();else if(!conflict())update();schedule();});
window.addEventListener('pagehide',persist);