'use strict';
function Wardrobe($,onEdit){
  const E=Equipment,styles=['均衡','劍修','法修','體修','丹修','御獸'];
  const four=['暴擊追加 30% 攻擊','半血下凝防禦護盾','施法追加 25% 攻擊','追擊追加 45% 攻擊','施法恢復 1.5% 氣血'];
  const options=values=>values.map((v,i)=>`<option value="${i}">${v}</option>`).join('');
  const act=(k,label,id=0,off=false)=>`<button data-gear="${k}" data-num="${id}" ${off?'disabled':''}>${label}</button>`;
  let state,last='',picked,selectedSlot,tab=0,source;
  const bag=$('bag'),gear=$('gear'),dialog=$('inspection'),detail=$('inspectBody');
  const batch=BagManager($,()=>render(state,true));
  $('backGear').onclick=()=>$('items').scrollTop=0;
  $('openBag').onclick=()=>$('count').scrollIntoView({block:'start'});
  $('bagLayout').onclick=()=>{const on=bag.classList.toggle('tiles');$('bagLayout').textContent=on?'詳細列':'圖示格';$('bagLayout').setAttribute('aria-pressed',on);};
  $('dispose').onchange=()=>onEdit('dispose',$('dispose').selectedIndex);
  $('sealRule').onchange=()=>onEdit('seal',+$('sealRule').value);
  $('bagGrade').innerHTML=options(Data.grades.map((v,i)=>i?v+'以上':'全部品質'));
  $('bagSlot').innerHTML=options(['全部部位',...E.slots.map(v=>v.name),'已鎖定','配置中','套裝']);
  $('kitStyle').innerHTML=options(styles);$('kitQuality').innerHTML=options(Data.grades);
  const plus=x=>x.plus?` +${x.plus}`:'';
  const gem=x=>`<i class="gearGem tier${x.grade}">${regalia(x.slot,x.kind)}${x.grade>=3?'<em></em>':''}</i>`;
  const itemText=x=>`${Data.grades[x.grade]} · ${E.name(x)}${plus(x)}`;
  const locked=x=>[x.lock?'鎖':'',x.favorite?'★':'',x.uid&&state.kit.plans.some(p=>p?.includes(x.uid))?'配':''].join('');
  function describe(x){
    const line=id=>{const [n,k]=E.lines[id];return `${n} · ${E.stats[k]} +${E.amount(x,k)}${k==='regen'?'/秒':'%'}`;};
    const effects=[x.affix,x.second].filter(v=>v!==undefined).map(line);
    if(x.gem!==undefined)effects.push('鑲嵌 · '+E.sockets[x.gem][0]);
    if(x.rune!==undefined)effects.push('銘刻 · '+E.runes[x.rune][0]);
    if(x.special!==undefined)effects.push('神異 · '+E.passives[x.special]+'（'+['暴擊回靈 4','施法補至 4% 氣血護盾','低於 35% 氣血時回復 2.5%','抗劫 +4','追擊追加 25% 攻擊'][x.special]+'，同類不疊加）');
    if(x.relic!==undefined)effects.push('秘境首招護盾 8%');
    const phase=E.phase(x),n=Game.stats(state).equipment.phases[phase];
    effects.unshift(`${Data.roots[phase][0]}行 · 穿戴 ${n} 件${phase===Dao.element(state.root)?' · 靈根契合':''}。同根每兩件修速 +2%（最多三組）；克敵時每件同招式五行追加 2% 攻擊（最多四件）。鑲嵌可改五行。`);
    if(x.set!==undefined)effects.push(`${Relics.sets[x.set][0]}套裝 · 兩件：${['暴擊 +4%','減傷 +4%','回靈 +2','攻擊 +6%','修速 +8%'][x.set]}、${Relics.sets[x.set][2]}（秘境） · 四件：${four[x.set]} · 六件：${E.six[x.set]}`);
    if(x.slot===11){const n=E.bond(x);effects.push(`本命 ${n} 階 · ${x.bond||0} / ${E.ranks[n+1]||'圓滿'} · 穿戴每十秒 +10。每階${['丹力','減傷','修速'][x.kind||0]} +1、神通追加攻擊 3.5%、抗劫 +1`);}
    return effects.join('<br>');
  }
  function inspect(){
    const s=state,x=picked,idx=s.bag.indexOf(x),worn=s.gear.indexOf(x);
    if(idx<0&&worn<0){dialog.close();return;}
    const target=worn>=0?worn:selectedSlot,old=s.gear[target];
    const stat=E.stats[E.slots[x.slot].stat],costs=Object.keys(E.actions);
    const compare=()=>{
      const next=s.gear.slice();next[target]=x;
      const a=Game.stats(s),b=Game.stats({...s,gear:next});
      return Object.keys(E.stats).map(k=>{const d=+(100*(b[k]-a[k])/( ['crit','guard','spell','healing'].includes(k)?1:100)).toFixed(2);return d?`<span class="${d>0?'gain':'loss'}">${E.stats[k]} ${d>0?'+':''}${d}${['crit','guard','spell','healing'].includes(k)?'%':''}</span>`:'';}).filter(Boolean).join(' · ')||'面板數值不變，請比較特殊效果';
    };
    let html=`<div class="inspectTitle tier${x.grade}">${gem(x)}<div>${itemText(x)}${x.awake?' · 覺醒':''}<small>${E.slots[target].name} · ${Data.realms[E.required(x)]} · ${stat} +${E.value(x)}</small></div></div>`+
      `<p>強化 ${x.plus||0} ／ 精煉 ${x.refine||0} ／ 器靈 ${x.spirit||0}（${['攻擊','神通','氣血'][x.kind||0]}）</p><p>${describe(x)}</p>`;
    if(idx>=0){
      if([9,10].includes(x.slot))html+=act('ring','左戒',9,target===9)+act('ring','右戒',10,target===10);
      html+=`<p>替換：${old?itemText(old):'空位'}<br>${compare()}</p>`+act('wear','穿戴',target,E.required(x)>s.level)+act('sell',`出售 ${Game.price(x)} 石`,0,!!locked(x));
    }else html+=act('remove','卸下',worn,s.bag.length===Data.capacity);
    html+=act('lock',x.lock?'解除鎖定':'鎖定')+act('favorite',x.favorite?'取消收藏':'收藏')+`<h3>煉器養成 · ${s.stones} 石</h3>`;
    if(!s.home.levels[5])html+='<p>煉氣後期於洞府建造煉器室後啟用。</p>';
    else{
      const list=s.bag.filter(y=>y!==x&&E.compatible(y,x.slot)&&!E.protectedItem(s,y)&&E.inheritKeys.some(k=>y[k]!==undefined));
      html+=`<div class="craftTabs">${costs.map((k,i)=>act('craftTab',E.actions[k],i,tab===i)).join('')}</div>`;
      const key=costs[tab],c=E.cost(s,x,key);
      html+=`<p>${['每級增加基值 8%，最高 +5。','每級增加基值 5%，最高五階。','替換第一詞條，不改第二詞條。','替換已有晶石，不退還原晶。','替換舊銘文，不退還原印。','每階增加 1 點對應百分比，最高五階。','基值 +12%，若無神異則隨機賦予一種。','消耗背包中的同部位來源，移入強化、精煉、鑲嵌、銘刻、器靈、覺醒與本命進度。保留目標詞條；不接受降級。'][tab]}</p>`;
      if(key==='gem'||key==='rune')html+=`<select id="gearOption" aria-label="選擇材料">${options((key==='gem'?E.sockets:E.runes).map(([n,k])=>`${n} · ${E.stats[k]} +${k==='regen'?'1/秒':key==='rune'&&['crit','guard'].includes(k)?'2%':'4%'}`))}</select>`;
      if(key==='transfer')html+=`<select id="gearOption" aria-label="傳承來源"><option value="-1">請選來源裝備</option>${list.map(y=>`<option value="${s.bag.indexOf(y)}">#${s.bag.indexOf(y)+1} ${itemText(y)} · 精${y.refine||0} 靈${y.spirit||0} 契${y.bond||0}</option>`).join('')}</select>`;
      html+=`<p>${c.reason||(key==='transfer'&&!list.length?'沒有可傳承的同部位來源。':`${Alchemy.materials[c.mat].name} ${s.lab.mats[c.mat]}/${c.count} · ${c.fee} 靈石`)}</p>`+act('improve','確認'+E.actions[key],tab,!c.available||key==='transfer');
    }
    detail.innerHTML=html;source=null;
    const opt=$('gearOption');if(opt&&tab===7)opt.onchange=()=>{source=s.bag[+opt.value];detail.querySelector('[data-gear=improve]').disabled=!source||!E.cost(s,x,'transfer').available;};
  }
  function open(x,id){picked=x;selectedSlot=id;tab=0;$('craftNote').hidden=true;inspect();dialog.showModal();dialog.scrollTop=0;}
  function render(s,force=false){
    batch.sync(s);
    const context=BagRules.context(s);
    const eligible=s.bag.filter(x=>E.plain(s,x)&&!context.best.has(x)).length;
    const audit=`可清理 ${eligible} · 保護 ${s.bag.filter(x=>E.protectedItem(s,x)).length} · 待領 ${s.inbox.length}/12${s.inbox.length>=12&&s.bag.length===Data.capacity?' · 暫停裝備掉落，請騰出空間取回':''}`;
    if($('auditBag').textContent!==audit)$('auditBag').textContent=audit;
    $('claimLoot').disabled=!s.inbox.length||s.bag.length===Data.capacity;
    $('salvage').disabled=!eligible||!s.home.levels[5];
    if(state!==s){state=s;last='';dialog.close();for(const k of ['bagGrade','bagSlot'])$(k).selectedIndex=0;$('bagSort').value='time';$('bagQuery').value='';}
    const life=s.gear[11],rank=E.bond(life),soulText=life?`本命 ${rank} 階 · ${life.bond||0} / ${E.ranks[rank+1]||'圓滿'}`:'';
    if($('bondRank').textContent!==soulText)$('bondRank').textContent=soulText;
    const query=$('bagQuery').value.trim(),grade=+$('bagGrade').value,filter=+$('bagSlot').value,sort=$('bagSort').value;
    const sig=JSON.stringify([s.gear,s.bag,s.kit,s.inbox.length,s.level,query,grade,filter,sort],(k,v)=>k==='bond'?undefined:v);if(!force&&last===sig)return;last=sig;
    const occupied=s.gear.filter(Boolean).length;
    $('dispose').selectedIndex=s.kit.dispose;$('sealRule').value=s.kit.seal;
    $('portrait').dataset.stage=Math.min(3,Math.floor(s.level/9));
    $('gearName').textContent=`${s.name} · ${Data.realms[s.level]} · ${occupied}/12`;
    $('kitStyle').value=s.kit.preference;$('kitQuality').value=s.kit.threshold;$('autoGear').textContent=`自動換裝 · ${s.kit.auto?'開':'關'}`;
    $('outfits').innerHTML=s.kit.plans.map((p,i)=>`<div>配置 ${i+1} ${act('save','記錄',i,!occupied)}${act('load','套用',i,!p)}${act('clear','清除',i,!p)}</div>`).join('');
    gear.innerHTML=E.order.map((i,j)=>{
      const x=s.gear[i],label=E.slots[i].name;
      return `<button style="grid-row:${1+j%6};grid-column:${j<6?1:3}" class="socket ${x?'tier'+x.grade:'hollow'}" data-gear="slot" data-num="${i}" title="${x?itemText(x):'查看'+label+'裝備'}">${x?gem(x):regalia(i)}<span>${label}${x?plus(x):''}<small>${x?E.name(x):'未裝備'}</small></span></button>`;
    }).join('');
    $('soul').innerHTML=s.gear[11]?gem(s.gear[11]):'';
    $('soul').hidden=!s.gear[11];
    $('portrait').dataset.robe=s.gear[1]?.kind??0;
    $('suits').textContent=E.sets(s).flatMap((n,i)=>n?[`${Relics.sets[i][0]} ${n}件${'◆'.repeat(Math.min(3,n>>1))}`]:[]).join('　')||'兩件啟陣 · 四件共鳴 · 六件化境';
    $('openBag').textContent=`乾坤袋 ${s.bag.length}/${Data.capacity} ↓`;
    $('badge').textContent=s.bag.length||'';$('count').textContent=`乾坤袋　${s.bag.length} / ${Data.capacity}${s.bag.length===Data.capacity?(s.kit.seal<6?' · 已滿，清理後重啟歷練':s.inbox.length===12?' · 待領已滿，請先騰出空間':' · 已滿，珍品轉待領'):''}`;
    const criteria=batch.criteria();
    const ids=s.bag.flatMap((x,i)=>x.grade>=grade&&(!filter||filter<=12&&E.compatible(x,filter-1)||filter===13&&x.lock||filter===14&&x.uid&&s.kit.plans.some(v=>v?.includes(x.uid))||filter===15&&x.set!==undefined)&&itemText(x).includes(query)&&BagRules.matches(s,x,criteria,context)?[i]:[]);
    if(sort==='grade')ids.sort((i,j)=>s.bag[j].grade-s.bag[i].grade);
    if(sort==='slot')ids.sort((i,j)=>s.bag[i].slot-s.bag[j].slot||E.value(s.bag[j])-E.value(s.bag[i]));
    if(sort==='score')ids.sort((i,j)=>context.score(s.bag[j])-context.score(s.bag[i]));
    bag.innerHTML=ids.map(i=>{
      const x=s.bag[i],slot=x.slot,old=s.gear[slot],req=E.required(x),delta=E.value(x)-E.value(old);
      const meta=`${Data.roots[E.phase(x)][0]}行 · ${Data.realms[req]} · 評分 ${context.score(x)}${BagRules.rare(x)?' · 稀詞':''}`;
      if(batch.active)return `<article class="tier${x.grade}">${gem(x)}<div>${locked(x)} ${itemText(x)}<br><span>${meta}</span></div><button data-pick-item="${i}" aria-label="選取 ${itemText(x)} ${meta}" title="${meta}"></button></article>`;
      return `<article class="tier${x.grade}">${gem(x)}<div>${locked(x)} ${itemText(x)}<br><span>${E.stats[E.slots[slot].stat]} +${E.value(x)} <small class="${delta>=0?'gain':'loss'}">${delta>0?'▲':'▼'}${Math.abs(delta)}</small></span></div><footer>${act('equip',s.level<req?Data.realms[req]:'裝備',i,s.level<req)}${act('inspect','詳情',i)}<button data-gear="sellBag" data-action="sell:${i}" data-num="${i}" ${locked(x)?'disabled':''}>售 ${Game.price(x)}</button></footer></article>`;
    }).join('')||'<p>尚無符合的裝備。可至歷練打寶或洞府打造。</p>';
    for(const el of bag.querySelectorAll('[data-gear=inspect]')){const x=s.bag[+el.dataset.num];el.title=el.ariaLabel=itemText(x);el.dataset.short=(locked(x)||Data.roots[E.phase(x)][0])+plus(x);}
    batch.draw(ids);$('bulk').disabled=!eligible;
  }
  function click(e){
    const el=e.target.closest('button[data-gear]');if(!el)return;
    const key=el.dataset.gear,i=+el.dataset.num,s=state;
    if(key==='slot'){
      if(s.gear[i])return open(s.gear[i],i);
      batch.clear();$('bagSlot').value=i+1;$('bagGrade').value=0;$('bagQuery').value='';render(s,true);$('count').scrollIntoView({block:'nearest'});return;
    }
    if(key==='inspect')return open(s.bag[i],s.bag[i].slot);
    if(key==='ring'){selectedSlot=i;return inspect();}
    if(key==='craftTab'){tab=i;return inspect();}
    const option=$('gearOption');
    const ok=onEdit(key,i,dialog.open?picked:s.bag[i],option?+option.value:0,source);
    if(ok&&dialog.open){if(['wear','remove','sell'].includes(key))dialog.close();else inspect();}
  }
  $('items').onclick=detail.onclick=click;
  $('inspectClose').onclick=()=>dialog.close();
  for(const k of ['bagQuery','bagGrade','bagSlot','bagSort'])$(k).oninput=()=>{if(k==='bagGrade')$('bGrade').value='';render(state,true);};
  for(const k of ['kitStyle','kitQuality'])$(k).onchange=()=>onEdit(k,+$(k).value);
  return render;
}