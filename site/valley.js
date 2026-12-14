'use strict';
function Valley($,act){
  const E=Estate,W=Workshop,A=Alchemy,map=$('valley'),side=$('land');
  const points=[[27,30],[20,72],[35,53],[53,47],[72,30],[85,51],[12,48],[72,72],[65,90],[34,90],[46,72]];
  let selected=1,state,signature='',status=[],last,flags='';
  const mat=id=>A.materials[id].name;
  const button=(group,key,id,label,off=false)=>`<button data-group="${group}" data-key="${key}" data-index="${id}" ${off?'disabled':''}>${label}</button>`;
  const select=(group,key,value,options,title)=>`<label>${title}<select data-group="${group}" data-key="${key}">${options.map(([id,name])=>`<option value="${id}" ${id===value?'selected':''}>${name}</option>`).join('')}</select></label>`;
  const options=arr=>arr.map((v,i)=>[i,v]);
  map.innerHTML=`<div class="mountain"></div><div class="fall"></div><div class="mist"></div><div class="ripple"></div><div class="current"></div>
    <div class="chapters"><button data-site="11"></button><button data-site="12">靈脈</button><button data-site="13">託管</button></div>
    ${points.map(([x,y],id)=>`<button data-site="${id}" class="site" style="left:${x}%;top:${y}%"><i></i><span></span></button>`).join('')}
    <div class="sprouts"></div><div class="animal"></div><div class="buildtime"></div>`;
  const sites=[...map.querySelectorAll('.site')];
  function farm(s,h){
    const seeds=E.herbs.flatMap((m,i)=>A.materials[m].level<=s.level?[[i,`${mat(m)} ×${h.seeds[i]}`]]:[]);
    return select('farm','chosen',h.chosen,seeds,'草種')+button('farm','seed',h.chosen,`購種 · ${E.price(h.chosen)} 靈石`)+
      select('farm','age',h.age,options(E.ages.slice(0,h.tier+1)),'藥齡')+
      `<p>泉水 ${h.water} · 基礎生長 ${E.duration({seed:h.chosen,age:h.age})/100} 秒。成熟收穫返種。變異額外獲稀材；千年、萬年加收晶材。</p>`+
      ['sow','water','harvest'].map((v,i)=>button('farm',v,99,['全播','灌溉','全收'][i])).join('')+
      h.plots.slice(0,E.capacity(h)).map((p,i)=>{
        if(!p)return `<div class="parcel">第 ${i+1} 畦 ${button('farm','sow',i,'播種')}</div>`;
        const percent=Math.floor(100*p.growth/E.duration(p));
        return `<div class="parcel">${herbArt(E.herbs[p.seed])}${mat(E.herbs[p.seed])} · ${E.ages[p.age]}<progress value="${percent}" max="100"></progress>${percent}% ${percent===100?button('farm','harvest',i,'收穫'):p.wet?'已灌溉':button('farm','water',i,'灌溉')}</div>`;
      }).join('');
  }
  function spirit(h){
    return `<p>靈脈 ${(Dao.tiers[h.tier]||E.tiers[h.tier])}階 · ${E.vein(h)} 級<br>濃度 ${E.concentration(h)}% · 靈氣 ${h.qi}/${E.storage(h)}<br>每十秒 +${E.income(h)} ／ 上輪耗 ${h.spent}</p>
      <p>點選移至首位。缺氣時維持基礎吐納與生長。</p>`+
      h.priority.map(i=>button('farm','priority',i,E.uses[i]+(h.power[i]?' · 通':' · 待'))).join('')+
      (h.levels[2]?select('farm','mode',h.mode,options(E.arrays),'陣法')+'<p>吐納增修速、催生增長速、百工加速採礦與煉器。</p>':'<p>建造聚靈陣可切換陣式。</p>');
  }
  function policy(s,h){
    const toggles=['sow','water','harvest','brew','forge','feed'].map((key,i)=>{
      const req=[1,3,1,4,5,7][i],name=['播種','灌溉','收穫','補丹','打造','餵養'][i];
      return button('policy',key,0,name+' · '+(h.levels[req]?(h.auto[key]?'開':'關'):'鎖'),!h.levels[req]);
    });
    const input=(key,label)=>`<label>${label}<input type="number" data-key="${key}" min="${key==='target'?1:0}" max="${key==='target'?999:100000000}" value="${h[key]}"></label>`;
    const t=h.totals;
    return `<p>建造對應設施解鎖。每 10 秒依序重試，缺料時暫停。沿用靈田種子、煉器圖譜及出戰靈獸。</p>${toggles.join('')}`+
      select('policy','recipe',h.recipe,A.recipes.flatMap((r,i)=>s.lab.known[i]?[[i,r.name]]:[]),'補丹')+
      input('target','丹藥目標')+input('reserve','每種材料保留')+input('bank','靈石保留')+
      '<p>手動操作不受保留限制。點選工作移至首位。</p>'+h.order.map(i=>button('policy','order',i,E.jobs[i])+(h.auto[['brew','forge','feed'][i]]?status[i]||'待結算':'關閉')+'<br>').join('')+
      `<p>累計 · 礦石 ${t.mine} ／ 泉水 ${t.water}<br>收成 ${t.harvest} 畦 · 變異 ${t.mutant}<br>珍材 ${t.gems} · 採集 ${t.collect}<br>補丹 ${t.brew} · 打造 ${t.forge} · 餵養 ${t.feed}</p>`;
  }
  function beasts(h){
    return '<p>每隻孵化 60 秒，餵食消耗任一妖材 ×1，增長血脈與 30 飽食。出戰每十秒消耗 1。</p>'+W.pets.map((x,i)=>{
      const p=h.animals[i];
      return `<div class="parcel"><img src="foe${x.art}.svg" alt="">${x.name} · ${x.type}<p>${x.blood}血脈 · ${x.skill}</p>`+
        (!p.stage?button('work','egg',i,'購蛋 · 150 靈石'):p.stage===1?button('work','hatch',i,'孵化',!!h.hatch):p.stage===3?`孵化中 · ${h.petClock} 輪`:
          `${Data.grades[W.grade(p)]} ${W.level(p)} 級 · 飽食 ${p.food}<br>`+button('work','feed',i,'餵養',p.food>90)+button('work','pet',i,h.pet===i?'已出戰':'出戰',h.pet===i))+'</div>';
    }).join('');
  }
  function forge(s,h){
    const b=W.blueprint(h),f=h.forge;
    return `<p>煉器 ${W.smith(h)} 級 · 熟練 ${h.smith}/500</p>`+
      select('work','zone',h.zone,options(Data.prefixes.slice(0,Data.zoneCap(s.level)+1)),'材階')+
      select('work','slot',h.slot,options(W.patterns),'圖譜')+
      `<p>每件 ${b.cost} 靈石<br>${b.needs.map(([m,n])=>mat(m)+' '+s.lab.mats[m]+'/'+n).join(' · ')}<br>${f?`${Data.prefixes[f.zone]}${W.patterns[f.slot]} ×${f.count} · ${s.bag.length>=Data.capacity?'滿袋暫停':`剩 ${f.left} 輪`}`:`需 ${b.time} 輪 · 供氣加速`}</p>`+
      [1,5,10].map(n=>button('work','craft',n,`造 ×${n}`,!!f)).join('')+
      '<p>每輪 10 秒。背包裝備每強化一級加 8% 基值，消耗同區妖材（件數等於新等級）。分解回收一份。</p>'+
      s.bag.map((x,i)=>`<div class="parcel">${Data.grades[x.grade]} · ${Equipment.name(x)} +${x.plus||0}<br>`+
        button('work','plus',i,`強化 · ${10*(1+(x.plus||0))*3**x.zone} 石`,(x.plus||0)>=Math.min(5,h.levels[5]+1))+button('work','break',i,Equipment.protectedItem(s,x)?'保護中':'分解',Equipment.protectedItem(s,x))+'</div>').join('');
  }
  function panel(s,h){
    if(selected===12)return '<h3>靈脈調度</h3>'+spirit(h);
    if(selected===13)return '<h3>洞府託管</h3>'+policy(s,h);
    const b=E.buildings[selected],n=h.levels[selected],p=E.plan(s,selected);
    const title=b?`${b.name} · ${n} 級`:E.tiers[h.tier];
    const extra=[`供氣時每級修速 +${E.array(h,0)?8:5}% × 濃度`,`${E.capacity(h)} 畦`, '',`${(Dao.tiers[h.tier]||E.tiers[h.tier])}階 · 泉水 ${h.water} ／ ${50+50*n}，每輪 +${n+h.tier}`,`煉製加速 +${6*n}% · 在託管設定自動補丹`,'',`每輪每本熟練 +${n}`,'',`供氣每輪 +${n*(1+h.tier+E.array(h,2)+h.levels[10])} 靈石`,`凝聚進度 ${h.gem}/90 · 每輪 +${n*(1+E.array(h,2))}`,`減傷 +${n*2}%`];
    const description=b?b.desc:`總建設 ${E.sum(h)} · 建築上限 ${E.max(h)} 級<br>`+(h.tier===7?'洞府圓滿':`下一階 ${E.tiers[h.tier+1]} · 需建設 ${E.targets[h.tier+1]}`);
    return `<h3>${title}</h3><p>${description}</p>`+(p.level>=Data.realms.length?'':
      `<p>${Data.realms[p.level]} · ${p.time} 秒<br>${mat(p.mat)} ${s.lab.mats[p.mat]}/${p.count} · ${p.cost} 靈石</p>`+
      button('build','build',selected,p.reason||(!b?'升階':n?'升級':'建造'),!!p.reason))+
      (n?`<p>${extra[selected]}</p>`+({1:()=>farm(s,h),2:()=>spirit(h),5:()=>forge(s,h),7:()=>beasts(h)}[selected]?.()||''):'');
  }
  function render(s,t){
    state=s;const h=s.home;
    if(!map.querySelector('.leaveForge')){
      const back=document.createElement('button');back.className='leaveForge';back.textContent='返回洞府';back.onclick=()=>{selected=1;render(state);};map.append(back);
    }
    if(last!==h){last=h;status=[];signature='';flags='';}
    if(t?.home.status.length)status=t.home.status;
    map.dataset.mode=selected===5&&h.levels[5]?'forge':'valley';
    map.dataset.tier=h.tier;map.classList.toggle('uncultivated',!h.levels[1]||!h.plots.some(Boolean));
    const key=JSON.stringify([s.level,h.levels,h.pet,h.work?.id,h.plots.map(p=>p&&[p.seed,Math.floor(p.growth/E.duration(p)*3)])]);
    if(key!==flags){
      flags=key;
      sites.forEach((node,i)=>{
        const n=h.levels[i];if(node.dataset.lv!==String(n)){
          node.dataset.lv=n;node.firstChild.innerHTML=pavilion(i,n);
          node.lastChild.textContent=E.buildings[i].name+(n?' '+n:'');
          node.title=E.buildings[i].desc;
        }
        node.classList.toggle('locked',s.level<E.buildings[i].level);
        const status=s.level<E.buildings[i].level?'未開':h.work?.id===i?n?'升級中':'施工中':n>=5?'高階':n?'已建':'未建';
        node.dataset.build=status;node.lastChild.textContent=E.buildings[i].name+(n?' '+n:'');
        node.title=E.buildings[i].name+' · '+status+' · '+E.buildings[i].desc;
        node.setAttribute('aria-label',node.title);
      });
      map.querySelector('.sprouts').innerHTML=h.plots.filter(Boolean).slice(0,6).map(p=>`<i style="scale:${.35+.65*p.growth/E.duration(p)}">${herbArt(E.herbs[p.seed])}</i>`).join('');
      map.querySelector('.animal').innerHTML=h.pet<0?'':`<img src="foe${W.pets[h.pet].art}.svg" alt="${W.pets[h.pet].name}">`;
    }
    map.querySelector('[data-site="11"]').textContent=E.tiers[h.tier]+' ◇';
    map.querySelector('.buildtime').textContent=h.work?`施工 · ${E.buildings[h.work.id]?.name||'升階'} ${h.work.left} 秒`:`靈氣 ${h.qi}/${E.storage(h)} · 泉水 ${h.water}`;
    const sig=JSON.stringify([selected,s.level,h.tier,h.levels,h.work?.id,s.stones>=E.plan(s,Math.min(selected,11)).cost,s.lab.mats,h.auto,h.recipe,h.target,h.bank,h.reserve,h.chosen,h.age,h.seeds,h.order,h.priority,h.mode,h.slot,h.zone,h.animals,h.pet,h.petClock,h.forge,h.plots,h.totals,h.power,h.qi,h.water,h.gem,status,s.lab.known,selected===5?s.bag:null]);
    if(signature===sig||side.querySelector('input:focus,select:focus'))return;
    signature=sig;const scroll=side.scrollTop;side.innerHTML=panel(s,h);side.scrollTop=scroll;
    map.querySelectorAll('[data-site]').forEach(el=>el.setAttribute('aria-pressed',Number(el.dataset.site)===selected));
  }
  map.onclick=e=>{const b=e.target.closest('[data-site]');if(!b)return;selected=Number(b.dataset.site);side.scrollTop=0;render(state);};
  side.onclick=e=>{const b=e.target.closest('button');if(b)act(b.dataset.group,b.dataset.key,+b.dataset.index,b.textContent);};
  side.onchange=e=>{const b=e.target;b.blur();if(b.value!=='')act(b.dataset.group||'policy',b.dataset.key,Number(b.value),'調整 · '+b.parentNode.firstChild.textContent);signature='';render(state);};
  return render;
}