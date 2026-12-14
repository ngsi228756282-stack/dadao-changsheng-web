'use strict';
function Travel($,action){
  const map=$('horizon'),side=$('trail'),A=Atlas,J=Journey,R=Relics;
  let state,id=0,page=0,scene='',previous='';
  const tabs=['行程','通天塔','傳承','圖鑑','託管'];
  const button=(key,i,name,v=0,off=false)=>`<button data-trip="${key}" data-id="${i}" data-v="${v}" ${off?'disabled':''}>${name}</button>`;
  const row=(title,desc)=>`<div class="tr-row"><strong>${title}</strong><p>${desc}</p></div>`;
  const elem=i=>Data.roots[i][0];
  const select=(key,title,list,n)=>`<label>${title}<select data-trip="${key}">${list.map(([v,l])=>`<option value="${v}" ${v===n?'selected':''}>${l}</option>`).join('')}</select></label>`;
  const arrayOptions=arr=>arr.map((v,i)=>[i,v]);
  const start=(s,index,mode,name)=>{
    const msg=J.reason(s,index,mode);return button('start',index,name+(msg?' · '+msg:''),mode,!!msg);
  };
  function details(s,x,r,a){
    const m=A.monsters[id],t=x.totals;
    if(page===4)return `<h3>行旅託管</h3>`+['auto','repeat','pause'].map((key,i)=>button(key,0,['自動探索','連續挑戰','稀有奇遇等待'][i]+' · '+(x[key]?'開':'關'))).join('')+
      select('retreat','撤退血線',[0,10,20,30,40,50,60,75,90].map(n=>[n,n+'%']),x.retreat)+
      select('filter','拾取最低品質',arrayOptions(Data.grades),x.filter)+
      select('pill','探索補給',[[-1,'不使用'],...Alchemy.recipes.flatMap((p,i)=>p.auto.length?[[i,p.name]]:[])],x.pill)+
      `<label>整趟上限（連戰共用）<input data-trip="budget" type="number" min="0" max="20" value="${x.budget}"></label><label>材料及各品質丹藥保留<input data-trip="reserve" type="number" min="0" max="1000000000" value="${x.reserve}"></label>
      <p>探索取代一般歷練，暫停原自動服丹。僅用下至上品，低血 65%、低靈 35、丹毒 45 或限時效果結束才服。連戰須開自動探索；撤退或失敗關閉。低品質及滿袋轉妖材。</p>`+
      row('累計戰果',`勝 ${t.wins} · 通關 ${t.clears} · 奇遇 ${t.events}<br>靈石 ${t.stones} · 材料 ${t.materials}<br>裝備 ${t.drops} · 補給 ${t.pills} · 撤退 ${t.retreats}`);
    if(page===1)return `<h3>通天塔</h3><p>最高 ${x.tower} 層 · 下層 ${Clash.affixes[(x.tower+1)%4]}<br>每五層遭遇首領。限時 60 招，失敗停戰，下次續挑未過樓層。</p>`+start(s,id,3,`挑戰第 ${x.tower+1} 層`)+button('repeat',0,'連戰 · '+(x.repeat?'開':'關'));
    if(page===2)return '<h3>上古傳承</h3><p>五片解鎖，選一脈共鳴。適用秘境與通天塔。</p>'+R.schools.map(([name,skill],i)=>row(name,`${skill}<br>${A.areas.filter(a=>a.id%9===i).map(a=>a.name).join('、')}首領<br>`+button('attune',i,`${x.legacy===i?'解除':'共鳴'} · ${x.fragments[i]}/5`,0,x.fragments[i]<5))).join('');
    if(page===3)return `<h3>山海圖鑑</h3>世界 ${J.completion(x)}% · 點地圖選區`+
      row(`${a.name} · ${A.types[a.type]}`,`${m.name} · ${m.species} · ${m.blood}血脈<br>${Data.realms[m.level]} · 抗${elem(m.el)}弱${elem(m.weak)}<br>${a.boss} · ${a.hazard}<br>`+A.kinds.map((v,i)=>(x.seen[id]&(1<<i)?'◆':'◇')+v).join(' ')+'<br>精英每三招強擊，變異換屬附傷，上古血脈轉階召喚。')+
      row('天材與法寶',`${x.treasures&(1<<a.mat)?'◆':'◇'} ${Alchemy.materials[a.mat].name} · ${a.site}<br>${x.relics&(1<<id)?'◆':'◇'} ${a.relic}寶印 · 首領掉落，開戰 8% 護盾<br>本區 ${x.clears[id]} 次 · 隱境 ${a.hidden}`)+
      row(`秘鍛 · ${a.relic} ×${x.shards[id]}`,`需煉器室、${x.legacy===4?3:5} 片、${Alchemy.materials[a.zone*4+2].name} ×3、100 靈石。打造${R.sets[id%5][0]}：<br>`+Data.slots.map((v,i)=>button('forge',id,v,i)).join(''))+
      row('山河珍藏',A.areas.map(v=>`${v.name} ${x.progress[v.id]}% · ${x.relics&(1<<v.id)?'◆':'◇'}${v.relic}印`).join('<br>'))+
      row('天材地寶',Alchemy.materials.flatMap((v,i)=>i%4===3?[`${x.treasures&(1<<i)?'◆':'◇'} ${v.name} · ${Data.zones[v.zone]}`]:[]).join('<br>'))+
      R.sets.map(([name,style,perk],i)=>row(`${name} · ${style}`,Data.slots.map((v,j)=>(x.sets[i]&(1<<j)?'◆':'◇')+v).join(' ')+'<br>兩件：'+perk+'<br>'+A.areas.filter(a=>a.id%5===i).map(a=>a.name).join('、'))).join('')+
      row('奇遇紀錄',Omens.list.map((o,i)=>`${o.name} ×${x.events[i]}`).join('<br>'));
    if(!r)return `<h3>${a.name}</h3>${Data.realms[a.level]} · ${A.types[a.type]}<p>${a.lore}</p><p>${a.boss} · ${a.hazard}<br>抗${elem(a.el)}弱${elem(m.weak)} · ${a.relic}寶印<br>據點 ${a.site} · ${Alchemy.materials[a.mat].name}</p><p>探索 ${x.progress[id]}% · 地望 ${x.reputation[id]}<br>通關 ${x.clears[id]} 次</p>`+
      start(s,id,0,'踏入秘境')+start(s,id,1,a.hidden)+(id===11?start(s,11,4,'問仙試煉 · 雷璽與道心'):'')+(s.guild.id>=0?start(s,s.guild.id,2,Sects.schools[s.guild.id].seal+'門試境'):'')+`<p>${x.reason||'普通通關達 80%，隱境完成最後 20%。'}</p>`;
    const e=r.enemy,o=Omens.list[r.choice];
    return `<h3>${a.name}</h3>${r.floor?'通天塔 · '+Clash.affixes[r.floor%4]:J.modes[r.mode]+' · '+A.types[a.type]}<p>氣血 ${s.hp}/${Game.stats(s).life} · 靈力 ${s.mp}<br>補給餘 ${r.budget} 次 · 血線 ${x.retreat}%</p>`+
      (o?`<strong>${o.name}</strong><p>${o.rare?'珍稀機緣 · ':''}${o.desc}</p>`+button('choice',0,'接受')+(o.alt?button('choice',1,o.alt):''):
      e?row(Clash.name(r),`第 ${e.turn}/60 招 · 抗${elem(e.el)}弱${elem([3,0,4,2,1][e.el])}<br>${e.warning||a.hazard}<br>護盾 ${e.shield} · 援軍 ${e.adds} · 破綻 ${e.weak}`):button('next',0,r.delay?`整備 ${r.delay} 秒`:'探查前路',0,!!r.delay))+
      `<p>戰鬥自動進行，可至功法或裝備調整配置。</p>`;
  }
  function render(s){
    if(state!==s){state=s;page=0;id=0;scene=previous='';}
    const x=s.path,r=x.run;if(r)id=r.id;
    const a=A.areas[id],e=r?.enemy,o=Omens.list[r?.choice];
    const key=r?`${r.id}-${r.node}-${r.choice}-${r.step}-${r.floor}`:'map';
    if(scene!==key){
      scene=key;map.dataset.area=id;
      map.innerHTML=r?`<div class="tr-bg" style="--h:${[0,160,35,65,-15,185,98,23,46,154,128,73][id]}deg;--pos:${8+id*7}%"></div><div class="mist"></div>
        <div class="tr-hud"></div><div class="tr-hero"></div>
        <div class="tr-foe ${r.node>=5?'giant':''}">${e?r.node>=5?`<img src="assets/jade/king${id}.webp" alt="${Clash.name(r)}">`:`<img src="foe${a.art}.svg" alt="${Clash.name(r)}">`:o?art(o.glyph):art('portal')}</div>
        <div class="tr-route"></div>`:
        `<div class="tr-world"></div><div class="mist"></div><div class="tr-title">九州山海錄</div>${A.areas.map(v=>`<button data-region="${v.id}" style="left:${v.x}%;top:${v.y}%"><i></i>${v.name}</button>`).join('')}<div class="tr-route"></div>`;
    }
    if(r){
      map.querySelector('.tr-hud').innerHTML=e?`<strong>${Clash.name(r)} · ${e.phase} 階 ${e.rage?'狂暴':''}</strong><progress max="${e.life}" value="${e.hp}"></progress>${e.hp} / ${e.life}<p class="${e.charge?'danger':''}">${e.warning||a.hazard}</p>`:`<strong>${o?.name||a.hidden}</strong><p>${o?.desc||'空間裂隙 · 靈氣匯聚'}</p>`;
      map.querySelector('.tr-route').innerHTML=`${r.floor?'第 '+r.floor+' 層':Array.from({length:r.length},(_,i)=>i<r.step?'◆':i===r.step?'◉':'◇').join(' ─ ')}<br>氣血 ${s.hp} · 靈力 ${s.mp}`;
    }else{
      map.querySelectorAll('[data-region]').forEach((el,i)=>{el.setAttribute('aria-pressed',i===id);el.classList.toggle('sealedLand',s.level<A.areas[i].level);});
      map.querySelector('.tr-route').textContent=`世界探索 ${J.completion(x)}% · ${a.name} ${x.progress[id]}%`;
    }
    if(side.querySelector('input:focus,select:focus'))return;
    const html=`<div class="tr-tabs">${tabs.map((v,i)=>`<button data-pageid="${i}" aria-pressed="${page===i}">${v}</button>`).join('')}</div>`+
      button('auto',0,'自動 · '+(x.auto?'開':'關'))+(r?button('stop',0,'撤退'):'')+details(s,x,r,a);
    if(previous!==html){const y=side.scrollTop;side.innerHTML=previous=html;side.scrollTop=y;}
  }
  map.onclick=e=>{const b=e.target.closest('[data-region]');if(b){id=+b.dataset.region;if(page!==3)page=0;side.scrollTop=0;render(state);}};
  side.onclick=e=>{const b=e.target.closest('button');if(!b)return;
    if(b.dataset.pageid!==undefined){page=+b.dataset.pageid;side.scrollTop=0;render(state);return;}
    action(b.dataset.trip,+b.dataset.id,+b.dataset.v,b.textContent);
    if(b.dataset.trip==='start'&&state.path.run){page=0;side.scrollTop=0;render(state);}
  };
  side.onchange=e=>{const b=e.target;b.blur();if(b.value!=='')action(b.dataset.trip,Number(b.value),0,'更新探索設定');previous='';render(state);};
  return render;
}