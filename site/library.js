'use strict';

function Library($, onAction) {
  const root = $('library');
  const find = selector => root.querySelector(selector);
  const text = (node, value) => {
    if (node.textContent !== String(value)) node.textContent = value;
  };
  const pressed = (node, value) => node.setAttribute('aria-pressed', value);
  const realm = level => Data.realms[level];
  const slots = ['主修', '輔修'];
  const priorities = ['壹', '貳', '參', '被動'];
  const number = n => String(+n.toFixed(2));
  const stats = [
    ['attack','攻擊'], ['defense','防禦'], ['life','氣血'], ['rate','修為／秒'],
    ['crit','暴擊率', n => number(n*100)+'%'], ['spell','術法威力', n => '×'+number(n)],
    ['regen','回靈／秒'], ['healing','治療效果', n => '×'+number(n)],
    ['guard','減傷',n=>number(n*100)+'%'],['alchemy','丹力助破',n=>number(n)+'%']
  ];
  let state, mode = 'books';
  const selected = {books: 0, skills: 0};
  const isBook = () => mode === 'books';
  const stamp = item => `<span class="lb-stamp" style="--el:${Data.roots[item.element][2]}">${icon(item.element)}</span>`;
  const picture = item => {
    const skill=Dao.skills.indexOf(item);
    return Collection.token(skill<0?(item.tier>=3?31:30):16+(skill%8),'folio');
  };
  const action = (key, label) => `<button type="button" data-do="${key}" data-id="0">${label}</button>`;

  // The catalogue and controls stay mounted across ticks, including when XP changes rank.
  root.innerHTML = `
    <div class="lb-top">
      <button type="button" data-tab="books">${art('book')}功法</button>
      <button type="button" data-tab="skills">${art('fight')}神通</button>
      <span class="lb-count"></span>${action('auto','')}
    </div>
    <div class="lb-loadout">${priorities.map((_,i) => `<button type="button" data-slot="${i}"><small></small><b></b></button>`).join('')}</div>
    <button type="button" class="lb-back">‹ 返回目錄</button>
    <div class="lb-body">
      <div class="lb-shelf">
        ${['books','skills'].map(key => `<div data-list="${key}">${Dao[key].map((item,i) => `
          <button type="button" data-pick="${i}" style="--el:${Data.roots[item.element][2]}">
            <span class="lb-emblem">${key==='books' ? icon(item.element) : picture(item)}</span>
            <span><b>${item.name}</b><small><span>${key==='books' ? Dao.tiers[item.tier]+'階' : item.passive?'被動':'主動'}</span> · <span class="lb-status"></span></small></span>
          </button>`).join('')}</div>`).join('')}
      </div>
      <div class="lb-detail">
        <div class="lb-heading"><div class="lb-art"></div><div><h2></h2><div class="lb-tags"></div></div></div>
        <div class="lb-xp"><div><b></b><span></span></div><div class="lb-track"><i></i></div></div>
        <div class="lb-desc"></div><div class="lb-bonus"></div>
        <div class="lb-require"></div>
        <div class="lb-actions">${action('buy','')}${action('learn','免費參悟')}${action('main','設為主修')}${action('sub','設為輔修')}${action('unbook','卸下')}${action('toggle','')}${action('first','優先施放')}</div>
        <div class="lb-hint"></div>
        <div class="lb-compare">
          <table><caption>裝備預覽</caption><thead><tr><th>屬性</th><th>目前</th><th>主修</th><th>輔修</th></tr></thead>
          <tbody>${stats.map(([,label]) => `<tr><th scope="row">${label}</th><td></td><td></td><td></td></tr>`).join('')}</tbody></table>
        </div>
      </div>
    </div>`;
  const shelf = find('.lb-shelf'), detail = find('.lb-detail');
  const actions = Object.fromEntries([...root.querySelectorAll('[data-do]')].map(b => [b.dataset.do,b]));
  const lists = {books:find('[data-list=books]'),skills:find('[data-list=skills]')};
  const rowCells = [...find('tbody').rows].map(row => row.cells);

  function compare(s, id) {
    const current = Game.stats(s);
    // Preview an unlearned book at 入門, without changing the player's collection.
    const target = s.books[id]<0 ? {...s,books:s.books.map((xp,i)=>i===id?0:xp)} : s;
    const values = [current, Dao.preview(target,id,0), Dao.preview(target,id,1)];
    stats.forEach(([key,,format=number],i) => {
      values.forEach((v,j) => {
        const cell = rowCells[i][j+1];
        const delta = v[key]-current[key];
        text(cell,format(v[key]));
        cell.className = format(v[key])===format(current[key]) ? '' : delta>0 ? 'lb-up':'lb-down';
      });
    });
  }

  function describe(s,id) {
    const book = isBook(), item = Dao[mode][id], xp = s[mode][id];
    const unlocked = s.level >= item.level && Legacy.owns(s,item,book?1:2);
    const levels = book ? Dao.bookXp : Dao.skillXp;
    const rank = Dao.rank(Math.max(0,xp),levels);
    const next = levels[rank+1];
    const learned = book ? xp>=0 : unlocked;
    if (detail.dataset.item !== mode+id) {
      detail.dataset.item = mode+id;
      detail.dataset.tier=book?item.tier:'skill';
      find('.lb-art').innerHTML = picture(item);
      if(!document.body.classList.contains('quiet')&&!matchMedia('(prefers-reduced-motion: reduce)').matches)find('.lb-art').animate([{transform:'perspective(200px) rotateY(80deg)'},{transform:'none'}],320);
      detail.style.setProperty('--el',Data.roots[item.element][2]);
      text(find('h2'),item.name);
      find('.lb-tags').innerHTML = `${stamp(item)}${Data.roots[item.element][0]} · ${book ? Dao.tiers[item.tier]+'階 · '+item.school : item.passive ? '被動技能' : '主動技能'}`;
      text(find('.lb-desc'),'基礎效果　'+item.desc);
    }
    find('.lb-xp').hidden = !learned;
    text(find('.lb-xp b'),Dao.steps[rank]);
    text(find('.lb-xp span'),next ? `熟練度 ${xp} / ${next}` : '熟練度已滿');
    find('.lb-track i').style.width = (next ? 100*(xp-levels[rank])/(next-levels[rank]) : 100)+'%';
    const show = (key, visible, label, disabled=false) => {
      const b = actions[key];
      b.hidden = !visible;
      b.dataset.id = id;
      b.disabled = disabled;
      if (label) text(b,label);
    };
    const require = find('.lb-require');
    require.classList.toggle('lb-down', !unlocked || (book && !Dao.eligible(s,id)));
    find('.lb-compare').hidden = !book;
    if (book) {
      const affinity = Dao.affinity(s,id), equipped = s.manuals.indexOf(id);
      const relation = Dao.element(s.root)===item.element ? '同屬' : affinity>1 ? '相生' : '無加成';
      text(find('.lb-bonus'),`靈根${relation} · 功效 ×${number(affinity)}`);
      text(require,`參悟條件：${realm(item.level)}${item.tier>=3?' · 靈根同屬或相生':''}`);
      show('buy',xp===-2,`購買 · ${item.price} 靈石`,!Dao.eligible(s,id) || s.stones<item.price);
      show('learn',xp===-1,'',!Dao.eligible(s,id));
      show('main',learned && equipped!==0,equipped===1?'轉為主修':'設為主修');
      show('sub',learned && equipped!==1,equipped===0?'轉為輔修':'設為輔修');
      show('unbook',equipped>=0);
      actions.toggle.hidden = actions.first.hidden = true;
      text(find('.lb-hint'),xp===-2 ? `${!unlocked?'境界不足，尚不可購買。':!Dao.eligible(s,id)?'靈根不合，無法購買或參悟。':s.stones<item.price?'靈石不足。':''}歷練「${Data.zones[item.tier]}」也有機會掉落。` :
        xp===-1 ? '已收藏，符合條件即可免費參悟。' : '主修發揮全部功效，輔修減半。兩者每秒各獲 1 點熟練度。');
      compare(s,id);
      if(item.sect!==undefined){actions.buy.hidden=true;actions.learn.hidden=true;if(!learned)text(find('.lb-hint'),`至${Sects.schools[item.sect].name}藏經閣兌換。`);}
      if(id>=24&&!learned){actions.buy.hidden=true;text(find('.lb-hint'),`突破至${realm(item.level)}時自動領悟。`);}
    } else {
      const index = s.order.indexOf(id), equipped = item.passive ? s.passive===id : index>=0;
      const full = !item.passive && !equipped && s.order.length>=3;
      const damage = item.mult ? `傷害 ${number(item.mult*(100+10*rank))}% · ` : '';
      text(find('.lb-bonus'),`${item.passive?'':`耗靈 ${item.cost} · 冷卻 ${item.cd} 秒　`}${damage}效果 ×${number(1+rank/10)}`);
      text(require,`解鎖境界：${realm(item.level)}${full && unlocked?' · 請先卸下一個主動技能':''}`);
      if(item.sect!==undefined&&!unlocked)text(require,`${Sects.schools[item.sect].name} · 須通過傳承考核`);
      for (const key of ['buy','learn','main','sub','unbook']) actions[key].hidden = true;
      show('toggle',true,equipped?'卸下技能':item.passive && s.passive>=0?'替換被動':'裝備技能',!unlocked || full);
      show('first',index>0);
      text(find('.lb-hint'),(item.passive?'被動僅能裝備一項，戰鬥中每秒':'主動依壹、貳、參順序自動施放，每次施放')+'獲 1 點熟練度。每升一階，傷害與效果增加基礎值的 10%。');
    }
  }

  function render(s) {
    state = s;
    const book = isBook(), ids = book ? s.manuals : [...s.order];
    if (!book) ids[3] = s.passive;
    for (const key of ['books','skills']) {
      pressed(find(`[data-tab=${key}]`), key===mode);
      lists[key].hidden = key!==mode;
    }
    actions.auto.hidden = book;
    pressed(actions.auto,s.auto);
    text(actions.auto,`自動施法 · ${s.auto?'開':'關'}`);
    find('.lb-count').hidden = !book;
    text(find('.lb-count'),`已參悟 ${s.books.filter(x=>x>=0).length} / ${Dao.books.length}`);
    [...find('.lb-loadout').children].forEach((node,i) => {
      const id = ids[i] ?? -1;
      node.hidden = i>=ids.length;
      node.disabled = id<0;
      text(node.firstChild,book ? slots[i]+(i?' · 50%':' · 100%') : priorities[i]);
      text(node.lastChild,id<0?'未裝備':Dao[mode][id].name);
    });
    [...lists[mode].children].forEach((node,i) => {
      const item = Dao[mode][i], xp = s[mode][i], slot = ids.indexOf(i);
      const locked = s.level<item.level||!Legacy.owns(s,item,isBook()?1:2);
      const status = slot>=0 ? (book?slots:priorities)[slot] : locked ? realm(item.level) :
        xp===-2 ? '未收藏' : xp===-1 ? Dao.eligible(s,i)?'可參悟':'已收藏' : Dao.steps[Dao.rank(xp,book?Dao.bookXp:Dao.skillXp)];
      pressed(node,i===selected[mode]);
      node.classList.toggle('lb-locked',locked);
      node.classList.toggle('lb-ready',slot>=0 || status==='可參悟');
      text(node.querySelector('.lb-status'),status);
    });
    describe(s,selected[mode]);
  }

  root.addEventListener('click',e => {
    const b = e.target.closest('button');
    if (!b || b.disabled) return;
    const {do:key,id,tab,pick,slot} = b.dataset;
    if (key) return onAction(key,Number(id));
    if (tab || b.matches('.lb-back')) {
      root.classList.remove('lb-open');
      if (tab) {
        mode = tab;
        render(state);
        shelf.scrollTop = detail.scrollTop = 0;
      } else lists[mode].children[selected[mode]].focus({preventScroll:true});
      return;
    }
    selected[mode] = slot===undefined ? Number(pick) : isBook() ? state.manuals[slot] : slot==='3' ? state.passive : state.order[slot];
    root.classList.add('lb-open');
    render(state);
    detail.scrollTop = 0;
    if (find('.lb-back').offsetWidth) find('.lb-back').focus({preventScroll:true});
    else if (slot!==undefined) lists[mode].children[selected[mode]].scrollIntoView({block:'nearest'});
  });
  return render;
}