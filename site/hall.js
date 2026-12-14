'use strict';

function Hall($, onAction) {
  const root = $('hall'), A = Alchemy;
  const find = selector => root.querySelector(selector);
  const all = selector => [...root.querySelectorAll(selector)];
  const names = {brew:'丹房', mats:'材料', pills:'丹藥', shop:'坊市'};
  const kinds = [...new Set(A.materials.map(m => m.kind))];
  const options = labels => labels.map((name,i) => `<option value="${i}">${name}</option>`).join('');
  const text = (el,value) => {
    if (el.textContent !== String(value)) el.textContent = value;
  };
  const time = seconds => seconds < 60 ? `${Math.ceil(seconds)} 秒` :
    `${Math.floor(seconds/60)}:${String(Math.ceil(seconds)%60).padStart(2,'0')}`;
  const button = (action,id,label,n=1,q=0) =>
    `<button type="button" data-do="${action}" data-id="${id}" data-n="${n}" data-q="${q}">${label}</button>`;
  const meter = (el,ratio) => el.style.setProperty('--fill', `${Math.max(0,Math.min(1,ratio))*100}%`);
  let state, tab = 'brew', recipe = 0, batch = 1, lastKiln;

  function material(m,i,shop) {
    const uses = A.recipes.filter(r => r.needs.some(([id]) => id===i)).map(r => r.name);
    return `<div class="ha-card" data-mat="${i}">
      <div class="ha-line"><span class="ha-art">${herbArt(i)}</span>
        <div><strong>${m.name}</strong><p>${m.grade} · ${m.kind} · ${Data.roots[m.element][0]}</p></div><b></b></div>
      <p>${shop ? `${Data.realms[m.level]} · ${m.price} 靈石／份` : `出處　${Data.zones[m.zone]} · 售 ${Math.floor(m.price/2)} 靈石／份`}</p>
      <p>入方　${uses.join('、') || '—'}</p>
      <div class="ha-line ha-tail">${[1,5,10].map(n=>button(shop?'buy':'sell',i,(shop?'購買':'出售')+' ×'+n,n)).join('')}</div>
    </div>`;
  }

  function medicine(r,i) {
    return `<div class="ha-card" data-pill="${i}">
      <div class="ha-line"><strong>${r.name}</strong><b></b></div>
      <p>${r.desc}</p>
      ${A.qualities.map((quality,q)=>`<div class="ha-line ha-dose">
        <span>${quality} ×<em></em><small>丹毒 +${Math.max(0,r.tox-q*2)} · 售 ${A.sale(i,q)} 靈石</small><small>${r.duration?`效期 ${time(Math.ceil(r.duration*(1+q*.15)))}`:`效力 ${Math.round(r.value*(1+q*.15))}${['clean','mp'].includes(r.effect)?' 點':r.effect==='focus'?' 秒':'%'}`}</small></span>
        ${button('use',i,'服用',1,q)}${button('sellPill',i,'售一',1,q)}${button('sellPill',i,'全售',1,q)}</div>`).join('')}
      <p class="ha-empty">尚無存丹</p>
      ${r.auto.length ? `<label class="ha-line ha-tail">自動服用<select data-do="rule" data-id="${i}">${options(['關閉',...r.auto])}</select></label>` : ''}
    </div>`;
  }

  root.innerHTML = `<div class="ha-tabs">${Object.entries(names).map(([key,label])=>
    `<button type="button" data-tab="${key}">${label}</button>`).join('')}<span class="ha-money"></span></div>
    <div class="ha-page ha-brew" data-page="brew">
      <div class="ha-forge">
        <div class="ha-line ha-rank"><strong></strong><span></span></div><div class="ha-meter"></div>
        <div class="ha-hero" aria-hidden="true"><div class="ha-halo"></div><img src="kiln.svg" alt="">
          <div class="ha-fire"></div>${Array.from({length:15},(_,i)=>`<i style="--x:${25+i*37%52}%;--delay:-${i*.71}s;--speed:${2+i%5*.44}s"></i>`).join('')}</div>
        <div class="ha-line ha-current"><strong></strong><span></span></div><div class="ha-meter"></div>
        <div class="ha-queue"></div>
        <div class="ha-line ha-kilns"><select aria-label="丹爐">${options(A.kilns.map(k=>k.name))}</select>${button('kiln',0,'')}</div>
        <p class="ha-note"></p>
      </div>
      <div class="ha-book">
        <div class="ha-line ha-heading">${art('book')}丹方譜<span></span></div>
        <div class="ha-list">${A.recipes.map((r,i)=>`<button type="button" data-recipe="${i}">${pillArt(i,0)}${r.name}<small></small></button>`).join('')}</div>
        <div class="ha-detail"></div>
        <div class="ha-line ha-batch">每批${[1,5,10].map(n=>`<button type="button" data-batch="${n}">${n} 爐</button>`).join('')}</div>
        ${button('learn',0,'')}${button('brew',0,'')}
      </div>
    </div>
    <div class="ha-page" data-page="mats">
      <div class="ha-line ha-filters"><input type="search" placeholder="搜尋材料" aria-label="搜尋材料">
        <select aria-label="材料類別">${options(['全部類別',...kinds])}</select>
        <select aria-label="材料排序">${options(['數量優先','品階優先','名稱排序'])}</select></div>
      <div class="ha-grid">${A.materials.map((m,i)=>material(m,i,false)).join('')}</div><p class="ha-empty">沒有符合的材料，可至坊市購買或外出歷練。</p>
    </div>
    <div class="ha-page" data-page="pills"><div class="ha-line ha-tox"><strong></strong><span></span></div>
      <details><summary>服丹須知 · 藥力與丹毒</summary><p>品質每升一級，藥力及時效提高基礎值的 15%（取整），丹毒少 2。每 20 秒消退 1 點，達 70 時修速加成減少 15 個百分點。共用調息 5 秒，同類藥效結束前不能再服。</p><p>自動服丹依丹方順序、先用低品，避免丹毒達 70。洗髓、淬體及天元各限五次。突破丹限對應後期服用，保留至下一次嘗試。</p></details>
      <div class="ha-grid">${A.recipes.map(medicine).join('')}</div></div>
    <div class="ha-page" data-page="shop"><div class="ha-line ha-shop"><strong>百草堂 · 沈掌櫃</strong><span></span></div>
      <details><summary>限購丹爐 · 丹方典籍</summary><div class="ha-grid ha-special">
      ${A.kilns.map((k,i)=>`<div>${art('pill')} ${k.name}<p>${Data.realms[k.level]} · ${k.desc}</p>${button('kiln',i,'購買')}</div>`).join('')}
      ${A.recipes.map((r,i)=>`<div>${art('book')} ${r.name}方<p>${Data.realms[r.level]} · ${A.ranks[r.rank]}</p>${button('learn',i,'研習')}</div>`).join('')}
      </div></details><p>可在材料、丹藥及裝備頁出售物品。丹方與丹爐各限購一次。</p>
      <div class="ha-grid">${A.materials.map((m,i)=>material(m,i,true)).join('')}</div></div>`;

  const kiln = find('.ha-kilns select'), queue = find('.ha-queue');
  const recipes = all('[data-recipe]'), detail = find('.ha-detail');
  const [search,kind,sort] = all('.ha-filters > *');
  const mats = all('[data-page=mats] .ha-card'), goods = all('[data-page=shop] .ha-card');
  const pills = all('[data-pill]');

  function forge(s,l,rank) {
    const next = A.thresholds[rank+1], start = A.thresholds[rank];
    text(find('.ha-rank strong'),A.ranks[rank]);
    text(find('.ha-rank span'),`丹道經驗 ${l.xp} / ${next ?? '圓滿'}`);
    meter(find('.ha-rank + div'),next ? (l.xp-start)/(next-start) : 1);
    const active = l.queue[0];
    find('.ha-hero').classList.toggle('ha-lit',!!active);
    text(find('.ha-current strong'),active ? `煉製中 · ${A.recipes[active.id].name}` : '丹爐待火');
    text(find('.ha-current span'),active ? `餘 ${time(l.remaining)}` : '尚未排爐');
    meter(find('.ha-current + div'),active && l.total ? 1-l.remaining/l.total : 0);
    while(queue.children.length > l.queue.length) queue.lastElementChild.remove();
    l.queue.forEach(({id,count},i)=>{
      if (!queue.children[i]) queue.insertAdjacentHTML('beforeend',button('cancel',i,''));
      const label = `${A.recipes[id].name} ×${count}`;
      text(queue.children[i],label+'　×');
      queue.children[i].title = '取消'+label;
    });
    if (lastKiln !== l.kiln) kiln.value = lastKiln = l.kiln;
    const id = +kiln.value, k = A.kilns[id], btn = find('[data-do=kiln]');
    btn.dataset.id = id;
    text(btn,id===l.kiln ? '使用中' : l.owned[id] ? '換爐' : `購置 ${k.price} 靈石`);
    btn.disabled = id===l.kiln || (!l.owned[id] && (s.level<k.level || s.stones<k.price));
    text(find('.ha-note'),`${Data.realms[k.level]} · ${k.desc}`);
  }

  function book(s,l,rank) {
    const r = A.recipes[recipe], info = A.info(s,recipe), known = l.known[recipe];
    text(find('.ha-heading span'),`已習 ${l.known.filter(Boolean).length} / ${recipes.length}`);
    recipes.forEach((btn,i)=>{
      btn.setAttribute('aria-pressed',i===recipe);
      text(btn.lastElementChild,l.known[i] ? '已習' : '未習');
    });
    if (+detail.dataset.recipeId !== recipe) {
      detail.dataset.recipeId = recipe;
      detail.innerHTML = `<div class="ha-line"><strong>${r.name}</strong><span>${Data.realms[r.level]} · ${A.ranks[r.rank]}</span></div>
        <p>${r.desc}</p><div class="ha-line ha-stats"></div>
        ${r.needs.map(([id])=>`<div class="ha-line ha-need">${herbArt(id)}${A.materials[id].name}<b></b></div>`).join('')}`;
    }
    text(find('.ha-stats'),`成丹率 ${+info.chance.toFixed(1)}%　每爐 ${time(info.time)}　可煉 ${info.max} 爐`);
    all('.ha-need b').forEach((el,i)=>{
      const [id,n] = r.needs[i], need = n*batch;
      text(el,`${l.mats[id]} / ${need}`);
      el.classList.toggle('ha-short',l.mats[id]<need);
    });
    all('[data-batch]').forEach(btn=>btn.setAttribute('aria-pressed',+btn.dataset.batch===batch));
    const brew = find('[data-do=brew]'), learn = find('[data-do=learn]');
    brew.dataset.id = learn.dataset.id = recipe;
    brew.dataset.n = batch;
    brew.hidden = !known;
    learn.hidden = !!known;
    brew.disabled = batch>info.max;
    learn.disabled = s.level<r.level || rank<r.rank || s.stones<r.price;
    text(learn,`研習丹方 · ${r.price} 靈石`);
    text(brew,`排入丹爐 · ${batch} 爐`);
  }

  function inventory(s,l) {
    const shop = tab==='shop', query = search.value.trim();
    if (shop){
      text(find('.ha-shop span'),`補貨倒數 ${time(l.refresh)}`);
      all('.ha-special button').forEach(b=>{
        const i=+b.dataset.id,book=b.dataset.do==='learn',item=book?A.recipes[i]:A.kilns[i];
        const owned=book?l.known[i]:l.owned[i];
        text(b,owned?'已持有':`${book?'研習':'購置並換用'} · ${item.price} 靈石`);
        b.disabled=owned||s.stones<item.price||s.level<item.level||(book&&A.rank(s)<item.rank);
      });
    }
    const ids = A.materials.map((_,i)=>i);
    if (!shop) {
      ids.sort((i,j)=>{
        const a = A.materials[i], b = A.materials[j];
        if (+sort.value===2) return a.name.localeCompare(b.name,'zh-Hant');
        if (+sort.value===1) return b.zone-a.zone || b.price-a.price;
        return l.mats[j]-l.mats[i];
      });
    }
    let visible = 0;
    ids.forEach((i,index)=>{
      const m = A.materials[i], card = (shop ? goods : mats)[i];
      const q=Bazaar.quote(s,i);
      text(card.children[1],shop?`${Data.realms[m.level]} · ${q.ask} 靈石／份`:`出處　${Data.zones[m.zone]} · 售 ${q.bid} 靈石／份`);
      card.hidden = !shop && (!l.mats[i] || !m.name.includes(query) ||
        (+kind.value!==0 && m.kind!==kinds[kind.value-1]));
      if (card.hidden) return;
      visible++;
      card.style.order = index;
      text(card.querySelector('b'),shop ? `庫存 ${l.stock[i]}` : `×${l.mats[i]}`);
      card.querySelectorAll('button').forEach(btn=>{
        const n = +btn.dataset.n;
        btn.disabled = shop ? l.stock[i]<n || s.level<m.level || s.stones<q.ask*n : l.mats[i]<n;
      });
    });
    if (!shop) find('[data-page=mats] .ha-empty').hidden = visible>0;
  }

  function apothecary(l) {
    text(find('.ha-tox strong'),`丹毒 ${l.tox} / 100${l.tox>=70?' · 修速降低':''}`);
    text(find('.ha-tox span'),l.cd ? `服丹調息 ${time(l.cd)}` : '可服丹');
    pills.forEach((card,i)=>{
      text(card.querySelector('b'),l.buffs[i] ? `生效中 ${time(l.buffs[i])}` : l.permanent[i]?`已服 ${l.permanent[i]} / 5`:'');
      card.style.order=l.pills[i].some(Boolean)||l.buffs[i]||l.auto[i]?0:1;
      card.querySelectorAll('.ha-dose').forEach((row,q)=>{
        const n = l.pills[i][q];
        row.hidden = !n;
        if (!n) return;
        if(!row.querySelector('.elixir'))row.insertAdjacentHTML('afterbegin',pillArt(i,q));
        text(row.querySelector('em'),n);
        row.querySelector('[data-do=use]').disabled = l.cd>0;
        row.lastElementChild.dataset.n = n;
        row.lastElementChild.disabled = n===1;
      });
      card.querySelector('.ha-empty').hidden = l.pills[i].some(Boolean);
      const rule = card.querySelector('select');
      if (rule && +rule.value!==l.auto[i]) rule.value = l.auto[i];
    });
  }

  function render(s) {
    state = s;
    const l = s.lab;
    text(find('.ha-money'),`${s.stones.toLocaleString('zh-TW')} 靈石`);
    all('[data-tab]').forEach(btn=>btn.setAttribute('aria-pressed',btn.dataset.tab===tab));
    all('[data-page]').forEach(page=>page.hidden = page.dataset.page!==tab);
    if (tab==='brew') {
      const rank = A.rank(s);
      forge(s,l,rank);
      book(s,l,rank);
    } else if (tab==='pills') apothecary(l);
    else inventory(s,l);
  }

  root.addEventListener('click',event=>{
    const btn = event.target.closest('button');
    if (!btn || btn.disabled) return;
    const d = btn.dataset;
    if (d.do) return onAction(d.do,+d.id,+d.n,+d.q);
    if (d.tab) tab = d.tab;
    if (d.batch) batch = +d.batch;
    if (d.recipe!==undefined) recipe = +d.recipe;
    render(state);
  });
  root.addEventListener('change',({target})=>{
    if (target.dataset.do==='rule') onAction('rule',+target.dataset.id,+target.value,0);
    else render(state);
  });
  search.addEventListener('input',()=>render(state));
  return render;
}