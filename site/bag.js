'use strict';
// Bag and tile layouts share object selections, never array offsets across ticks.
function BagManager($,refresh){
  const B=BagRules,E=Equipment,bag=$('bag'),bar=$('batchBar'),filters=$('bagFilters'),policy=$('cleanPolicy'),dialog=$('bagConfirm');
  let s,active=false,visible=[],chosen=new Set(),pending=null,press,held=false;
  const elements=Data.roots.slice(0,5).map(r=>r[0]),sets=Relics.sets.map(r=>r[0]);
  const opts=a=>a.map((x,i)=>`<option value="${i}">${x}</option>`).join('');
  const select=(id,label,a,any=true)=>`<label>${label}<select id="${id}">${any?'<option value="">不限</option>':''}${opts(a)}</select></label>`;
  const check=(id,label)=>`<label><input type="checkbox" id="${id}">${label}</label>`;
  const num=(id,label)=>`<label>${label}<input id="${id}" type="number" min="0" max="100000000" inputmode="numeric" placeholder="不限"></label>`;
  const buttons=items=>Object.entries(items).map(([id,text])=>`<button data-batch="${id}">${text}</button>`).join('');
  filters.innerHTML=select('bGrade','精確品質',Data.grades)+select('bRealm','穿戴境界',Data.realms)+select('bElement','五行',elements)+select('bSet','套裝',[...sets,'無套裝'])+
    select('bLock','鎖定',['未鎖','已鎖'])+select('bFav','收藏',['未收藏','已收藏'])+select('bRare','稀有詞條',['無','有'])+num('bMin','最低評分')+num('bMax','最高評分')+
    check('bLow','低於本境')+check('bWeaker','低於穿戴')+'<button id="clearBagFilters">重設全部篩選</button><p>評分採流派偏好、詞條、套裝件數及靈根適性。雙戒須比兩手都弱。稀有指第二詞條或神異。舊裝無需求視為凡人。</p>';
  bar.innerHTML=`<div class="batchQuick">${select('bQuick','快捷選取',['自訂篩選結果','全凡品','良品及以下','指定品質以下（含）','低於本境','同部位同名重複','低評分（含）','未鎖定','低於穿戴'],false)}${select('quickGrade','品質',Data.grades,false)}${num('quickScore','分數')}<button data-batch="pick">選取</button></div>`+
    `<div class="batchButtons">${buttons({all:'全選',none:'取消全選',invert:'反選',lock:'鎖定',unlock:'解除鎖定',star:'收藏',unstar:'取消收藏'})}</div>`+
    `<details id="exceptions"><summary>保護設定 · 僅本次</summary><p>穿戴、鎖定、收藏、配置引用、本命、特殊來源、已有養成和保留品皆不銷毀。</p>${check('allowHigh','解除珍品以上保護')}${check('allowRare','解除稀有詞條保護')}</details>`;
  const footer=document.createElement('div');footer.id='batchTotal';footer.hidden=true;bag.after(footer);
  footer.innerHTML=`<span id="chosenCount" aria-live="polite"></span>${buttons({sell:'出售',break:'分解',exit:'退出'})}`;
  const flags=(prefix,names)=>names.map((n,i)=>check(prefix+i,n)).join('');
  policy.innerHTML=`<div class="cleanGrid">${select('cleanMode','容量託管',['關閉','自動出售','自動分解'],false)}${select('cleanCap','達容量',B.levels.map(n=>n+'%'),false)}${select('cleanGrade','品質上限',Data.grades,false)}${num('cleanScore','評分上限（0 不限）')}${check('cleanLow','只處理低境界')}${check('cleanWeaker','只處理低於穿戴')}${check('cleanBest','保留各部位最高分')}${check('cleanClaim','清理後自動領取並鎖定')}</div>
    <fieldset><legend>保留套裝</legend>${flags('keepSet',sets)}</fieldset><fieldset><legend>保留五行</legend>${flags('keepEl',elements)}</fieldset>
    <p>每十秒先換裝，再按所有條件清理全袋（含舊物與離線）。啟用時取代歷練凡品託管。分解需煉器室。保留套裝與五行也適用手動批次，最高分保護於啟用時生效。鎖定、收藏、配置、本命、養成及特殊來源永不自清。</p>
    ${check('cleanHigh','允許自清珍品以上')}${check('cleanRare','允許自清稀有詞條')}<div><button id="saveClean" class="primary">儲存規則</button><button id="undoClean">還原設定</button></div><p id="cleanState"></p>`;
  const masks=(prefix,write)=>sets.reduce((mask,_,i)=>{const el=$(prefix+i);if(write!==undefined)el.checked=!!(write&(1<<i));return mask|(el.checked?1<<i:0);},0);
  function restore(){
    const p=s.cleanup;
    $('cleanMode').value=p.mode;$('cleanCap').value=B.levels.indexOf(p.capacity);$('cleanGrade').value=p.grade;$('cleanScore').value=p.score||'';
    for(const k of ['low','weaker','best','claim','high','rare'])$('clean'+k[0].toUpperCase()+k.slice(1)).checked=p[k];
    masks('keepSet',p.sets);masks('keepEl',p.elements);
  }
  $('undoClean').onclick=restore;
  $('saveClean').onclick=()=>{
    const p={mode:+$('cleanMode').value,capacity:B.levels[+$('cleanCap').value],grade:+$('cleanGrade').value,score:+$('cleanScore').value,
      sets:masks('keepSet'),elements:masks('keepEl'),low:$('cleanLow').checked,weaker:$('cleanWeaker').checked,best:$('cleanBest').checked,claim:$('cleanClaim').checked,high:$('cleanHigh').checked,rare:$('cleanRare').checked};
    if(!B.valid(p)||!$('cleanScore').checkValidity())return toast('請檢查分數與規則');
    if(p.mode&&(p.grade>=2&&p.high||p.rare)&&!confirm('額外確認：允許離線及在線自動銷毀'+(p.grade>=2&&p.high?'珍品以上裝備':'符合條件的裝備')+'？'+(p.rare?'包含稀有詞條。':'仍保護稀有詞條。')))return;
    if(p.mode&&!confirm(`達 ${p.capacity}% 容量即自動${p.mode===1?'出售':'分解'}全袋符合條件的${Data.grades[p.grade]}及以下裝備（含舊物與離線）。${p.high?'允許珍品以上':'保護珍品以上'}、${p.rare?'允許稀有詞條':'保護稀有詞條'}。確定啟用？`))return;
    change(()=>{if(!backupBefore())return;s.cleanup=p;restore();toast('智慧清理設定已保存');});
  };
  const value=id=>$(id).value===''?null:+$(id).value;
  const tri=id=>value(id)===null?null:!!value(id);
  const criteria=()=>({grade:value('bGrade'),realm:value('bRealm'),element:value('bElement'),set:value('bSet')===sets.length?-1:value('bSet'),lock:tri('bLock'),favorite:tri('bFav'),rare:tri('bRare'),low:$('bLow').checked,weaker:$('bWeaker').checked,min:value('bMin'),max:value('bMax')});
  function clear(){for(const el of filters.querySelectorAll('input,select')){if(el.type==='checkbox')el.checked=false;else el.value='';}}
  filters.oninput=()=>{if(value('bGrade')!==null)$('bagGrade').value=0;refresh();};
  $('clearBagFilters').onclick=()=>{clear();$('bagQuery').value='';$('bagGrade').value=$('bagSlot').value=0;refresh();};
  function release(){$('allowHigh').checked=$('allowRare').checked=false;$('exceptions').open=false;}
  function mode(on){active=on;chosen.clear();release();bar.hidden=footer.hidden=!on;bag.classList.toggle('choosing',on);$('items').classList.toggle('batching',on);$('batchMode').textContent=on?'退出批量':'批量管理';$('batchMode').setAttribute('aria-pressed',on);refresh();}
  $('batchMode').onclick=()=>mode(!active);
  const allow=()=>({high:$('allowHigh').checked,rare:$('allowRare').checked});
  function summary(){
    if(!active)return;
    for(const el of bag.querySelectorAll('[data-pick-item]'))el.setAttribute('aria-pressed',chosen.has(s.bag[+el.dataset.pickItem]));
    const q=B.quote(s,chosen,'sell',allow());
    $('chosenCount').textContent=`已選取 ${chosen.size} 件 · 保護 ${q.excluded} · 預計 ${q.stones} 靈石`;
    for(const el of footer.querySelectorAll('button:not([data-batch=exit])'))el.disabled=!q.list.length;
  }
  function sync(state){
    if(state!==s){s=state;clear();restore();pending=null;dialog.close();chosen.clear();release();if(active){active=false;bar.hidden=footer.hidden=true;bag.classList.remove('choosing');$('items').classList.remove('batching');$('batchMode').textContent='批量管理';$('batchMode').setAttribute('aria-pressed','false');}}
    const p=s.cleanup,threshold=Math.ceil(Data.capacity*p.capacity/100);
    $('dispose').disabled=!!p.mode;
    const label=p.mode?`${p.mode===1?'自售':'自拆'} · ${p.capacity}% · ${Data.grades[p.grade]}以下（含）`:'已關閉';
    const title='智慧清理 · '+label;
    if($('cleanTools').firstElementChild.textContent!==title)$('cleanTools').firstElementChild.textContent=title;
    const msg=!p.mode?'未啟用智慧清理':p.mode===2&&!s.home.levels[5]?'缺少煉器室':s.bag.length<threshold?`尚差 ${threshold-s.bag.length} 件觸發`:B.autoQuote(s).reason||'已達門檻 · 下輪清理';
    if($('cleanState').textContent!==msg)$('cleanState').textContent=msg;
  }
  function draw(ids){visible=ids.map(i=>s.bag[i]);const pool=new Set(visible);for(const x of chosen)if(!pool.has(x))chosen.delete(x);summary();}
  function choose(x){if(!x)return;if(chosen.has(x))chosen.delete(x);else chosen.add(x);summary();}
  function review(op){
    const permission=allow(),q=B.quote(s,chosen,op,permission);if(q.reason)return toast(q.reason);
    pending={q,permission,owner:s};const label=op==='sell'?'出售':'分解';
    $('bagHeading').textContent=`確認${label} · ${q.list.length} 件`;
    const reward=op==='sell'?`${q.stones} 靈石`:Object.entries(q.mats).map(([i,n])=>Alchemy.materials[i].name+' ×'+n).join('、');
    $('bagReceipt').innerHTML=`<p>${q.grades.map((n,i)=>n?Data.grades[i]+' ×'+n:'').filter(Boolean).join('　')}</p><p>已排除保護 ${q.excluded} 件</p><strong>預計獲得 ${reward}</strong><p>${q.danger?'含珍品或稀有詞條，需再次確認。':''}${s.cleanup.claim?'取回待領並鎖定。':''}此操作會消耗裝備。</p>`;
    $('executeTrade').textContent='確認'+label;$('executeTrade').disabled=false;dialog.showModal();$('cancelTrade').focus();
  }
  $('cancelTrade').onclick=()=>dialog.close();dialog.onclose=()=>{pending=null;release();summary();};
  $('executeTrade').onclick=()=>{
    if(!pending)return;const {owner,q,permission}=pending;
    if(q.danger&&!confirm('最後確認：永久消耗已解除保護的珍品或稀有詞條裝備？'))return;
    pending=null;$('executeTrade').disabled=true;dialog.close();
    change(()=>{
      if(owner!==s||s!==state||!backupBefore())return;
      const result=B.commit(s,q,permission,true);if(!result)return toast('物品或容量已變更，請重新確認');
      chosen.clear();release();const msg=(q.op==='sell'?`出售 ${q.list.length} 件 · +${q.stones} 靈石`:`分解 ${q.list.length} 件`)+(result.claimed?` · 領回 ${result.claimed} 件`:'');
      world.log('修行',msg);toast(msg);
    });
  };
  function execute(e){
    const k=e.target.closest('[data-batch]')?.dataset.batch;if(!active||!k)return;
    if(k==='exit')return mode(false);
    if(k==='sell'||k==='break')return review(k);
    if(k==='none')chosen.clear();
    else if(k==='all')chosen=new Set(visible);
    else if(k==='invert')chosen=new Set(visible.filter(x=>!chosen.has(x)));
    else if(k==='pick'){
      const i=+$('bQuick').value,n=i===3?+$('quickGrade').value:i===6?value('quickScore'):i-1;
      if(i===6&&(n===null||!$('quickScore').checkValidity()))return toast('請輸入評分上限');
      chosen=new Set(B.quick(s,visible,['all','grade','grade','grade','low','duplicates','score','unlocked','weaker'][i],n));
    }else if(chosen.size){
      const selected=[...chosen];change(()=>{
        let count=0;for(const x of selected)if(s.bag.includes(x)){x[['lock','unlock'].includes(k)?'lock':'favorite']=k==='lock'||k==='star';count++;}
        release();toast(`已更新 ${count} 件`);
      });
    }
    summary();
  }
  bar.onclick=footer.onclick=execute;
  bar.onchange=()=>{const i=+$('bQuick').value;$('quickGrade').parentElement.hidden=i!==3;$('quickScore').parentElement.hidden=i!==6;summary();};bar.onchange();
  // Layout changes under a held finger. Never let its synthetic click hit a new toolbar button.
  document.addEventListener('pointerdown',()=>{held=false;cancel();},true);
  document.addEventListener('click',e=>{if(held&&e.detail){held=false;e.preventDefault();e.stopImmediatePropagation();}},true);
  bag.addEventListener('click',e=>{if(!active)return;e.stopPropagation();e.preventDefault();const el=e.target.closest('[data-pick-item]');if(el)choose(s.bag[+el.dataset.pickItem]);});
  function cancel(){if(press)clearTimeout(press.timer);press=null;}
  bag.addEventListener('pointerdown',e=>{
    const el=e.target.closest('article');if(active||!el||e.pointerType==='mouse')return;
    cancel();const x=visible[[...bag.children].indexOf(el)];
    press={x:e.clientX,y:e.clientY,timer:setTimeout(()=>{if(!visible.includes(x))return;held=true;mode(true);choose(x);},500)};
  });
  bag.addEventListener('pointermove',e=>{if(press&&Math.hypot(e.clientX-press.x,e.clientY-press.y)>10)cancel();});
  for(const name of ['pointerup','pointercancel','pointerleave'])bag.addEventListener(name,cancel);
  bag.oncontextmenu=e=>{if(press||active)e.preventDefault();};
  return {sync,criteria,draw,clear,get active(){return active;}};
}