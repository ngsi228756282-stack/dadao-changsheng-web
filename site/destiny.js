'use strict';
function playVision(kind,label,waves=[]){
  const d=$('vision');clearTimeout(d.timer);d.className=kind;
  const reduced=document.body.classList.contains('quiet')||matchMedia('(prefers-reduced-motion: reduce)').matches;
  Score.cue(kind==='storm'?'thunder':kind);
  if(reduced)return toast(label);
  Score.vision(kind);Cinema.vision(d,kind);
  let i=0;
  function next(){
    const w=waves[i++];$('omens').textContent=w?`第 ${i} 重 · ${w.kind} · ${w.pass?'渡過':'失守'}`:label;
    $('bolts').style.transform=`translateX(${i%2?5:-5}%)`;
    d.timer=setTimeout(w?next:()=>d.close(),w?540:1800);
  }
  $('skip').onclick=()=>d.close();d.onclose=()=>{if(!d.open){clearTimeout(d.timer);Score.vision('');}};d.showModal();next();
}
function Destiny($,act){
  const H=Heaven,stage=$('summit'),side=$('oracle');
  let page=0,state,root=0,vow=false,last='';
  const tabs=['命元','天劫','心魔','大道','仙界','輪迴','稱號','託管'];
  const btn=(key,name,index=0,off=false)=>`<button data-tao="${key}" data-index="${index}" ${off?'disabled':''}>${name}</button>`;
  const select=(key,name,values,value)=>`<label>${name}<select data-tao="${key}">${values.map((v,i)=>`<option value="${i}" ${value===i?'selected':''}>${v}</option>`).join('')}</select></label>`;
  const row=(name,sub)=>`<div class="dao-row"><strong>${name}</strong><p>${sub}</p></div>`;
  const marks=['創建角色','本世百日內築基','金丹','元嬰','化神','本世渡過九劫','持劍且通關仙山','丹道經驗 3400','孵化三獸','抵達真仙','輪迴百次','任一道感悟 200'];
  stage.innerHTML=`<div class="cloudgate"></div><div class="mist"></div><div class="dao-wheel">${H.paths.map(([n],i)=>`<i style="--r:${i*40}deg">${n[0]}</i>`).join('')}</div><div class="immortal"></div><div id="skyBeast"></div><div id="destitle"></div><div id="desfoot"></div>`;
  $('bolts').innerHTML='<svg viewBox="0 0 500 400"><path d="M214 0L244 76L222 104L272 170L243 201L266 273M244 76L291 34L283 15L316 1M272 170L345 144L375 91L413 83M243 201L204 161L160 155L117 91" fill="none" stroke="#f4fffc" stroke-width="4"/></svg>';
  function render(s,tick){
    const t=s.tao,g=Game.gate(s),a=Game.stats(s),sky=H.skies[t.sky-1];
    if(state!==s){state=s;root=s.root;vow=false;page=0;last='';}
    stage.dataset.theme=page===2?'shadow':page===1?'storm':page===5?'cycle':page===4?'cloud':'normal';
    $('destitle').textContent=page===1?g.trial?.name||'破境準備':page===4?sky?.[0]||'九天仙門':page===2?H.mood(s):page===5?'三生輪迴':H.paths[t.main][0]+' · '+Data.realms[s.level];
    $('desfoot').textContent=t.sleep?'壽盡休眠 · 進度保留':sky?`敵血 ${t.target||'待戰'} · 氣血 ${s.hp} · 靈力 ${s.mp} · 勝 ${t.victories}`:`${H.age(s)} 歲 · 餘壽 ${H.remaining(s)} 年 · 道心 ${t.mind} · 心魔 ${t.demon}`;
    const beast=$('skyBeast');if(beast.dataset.id!==String(t.sky)){beast.dataset.id=t.sky;beast.innerHTML=sky?`<img src="assets/jade/king${6+t.sky}.webp" alt="仙路守將">`:'';}
    JadeArt.pose(stage.querySelector('.immortal'),(sky?'guard':page===1?'trial':page===2?'cast':'fly')+s.look.sex);
    stage.classList.toggle('skybattle',!!sky);if(tick?.skyHit&&!document.body.classList.contains('quiet')&&!matchMedia('(prefers-reduced-motion:reduce)').matches)beast.animate([{opacity:.35},{opacity:1}],350);
    if(side.querySelector('input:focus,select:focus'))return;
    let html=`<div class="dao-tabs">${tabs.map((v,i)=>btn('tab',v,i,i===page)).join('')}</div>`;
    if(t.sleep)html+=btn('wake','甦醒 · 續命五年');
    switch(page){
      case 0:html+=row('命元 · '+H.age(s)+' / '+H.span(s)+' 歲','每小時一歲，壽盡休眠不刪角。閉關暫停歷練，修速 ×1.2。延壽累計上限 5000 年。')+
        btn('quiet',t.quiet?'出關':'閉關靜修')+row(`延壽丹 ×${t.remedy}`,'丹道經驗 10、月露花 ×3、100 靈石')+btn('make','調製延壽丹')+btn('elixir','服用 · +30 年',0,!t.remedy)+btn('fruit','太初靈髓 ×1 · +50 年');break;
      case 1:html+=row(g.trial?.name||'修行進度',g.trial?`${g.trial.waves.length} 重 · 成功率 ${g.chance}% · ${g.chance<65?'高危':g.chance<90?'慎行':'低危'}<br>${g.reason||'調整神通、玉佩、靈獸及陣勢提高抗劫。'}`:`${Data.realms[s.level]} · 大境界後期可試劫`)+
        select('stance','應劫策略',H.stances,t.stance)+btn('ward',t.ward?'護陣已備':'聚靈陣 · 耗氣 15',0,t.ward)+btn('seal',t.seal?'避雷印已佩':'煉器室 · 霜蛇膽 ×3＋500 石',0,t.seal)+btn('pill',t.incense?'渡劫丹已服':'化神後期 · 渡劫丹 +12%',0,!!t.incense)+
        '<p>渡劫丹：丹道經驗 30、太初靈髓 ×1、丹毒 +15。避雷印永久生效。護陣與丹藥僅限下次嘗試。</p>'+btn('gate','查看渡劫預演',0,!g.trial);break;
      case 2:html+=row('心境 · '+H.mood(s),`悟性 ${t.insight} · 意志 ${t.will} · 執念 ${t.grip}<br>魔念 ${t.demon} / 100 · 試心冷卻 ${t.mirror} 秒`)+
        ['守心 · 道心 +5、意志 +2、魔 −12','求知 · 悟性 +3、執 +5、魔 +6','放下 · 執 −20、魔 −20、道心 −2'].map((v,i)=>btn('mirror',v,i,!!t.mirror)).join('')+btn('zen','靜心陣 · '+(t.zen?'開':'關'),0,!s.home.levels[2])+'<p>每分鐘以 1 靈氣化解 3 心魔。可另用清心丹、長老請教或閉關化解。</p>';break;
      case 3:html+=`<p>主道雙效，輔道單效。感悟階位：10／50／200／800／2400。</p>`+H.paths.map(([n,v],i)=>row(`${n} · ${H.stage(t.laws[i])} 階`,`${v} · ${t.laws[i]}<br>`+btn('main',t.main===i?'主道':'主修',i,t.main===i)+btn('sub',t.sub===i?'輔道':'輔修',i,t.sub===i))).join('');break;
      case 4:html+=row('仙門歷練','取代普通歷練，勝利得靈石、悟道，有機會獲得雲闕仙佩與太初靈髓。敗退自動返回。渡劫期可在秘境 → 通天仙山挑戰問仙試煉。')+btn('sky','返回凡界',0,!t.sky)+H.skies.map(([name,n],i)=>btn('sky',name+' · '+Data.realms[n],i+1,n>s.level||i+1===t.sky)).join('')+
        row(`仙靈 ${t.spirit} · 仙體 ${t.temper} 品`,s.level===28?H.bodies[t.body][2]:'飛升後每秒累積仙靈，閉關加倍。需道心 75、心魔 ≤40、主道 200、通天仙山通關及雷璽碎片 ×3。');
        if(s.level===28)html+=select('body','仙體',H.bodies.map(v=>v[0]),t.body)+btn('temper',t.temper===9?'九品圓滿':`淬鍊 · ${H.cost(s)} 仙靈`,0,t.temper>=9||t.spirit<H.cost(s));break;
      case 5:html+=row(`第 ${t.lives+1} 世 · 輪迴點 ${t.points}`,`築基可重修，本次 +${s.level>=4?H.reward(s):0} 點（上限 9999）。永久加成：修速 +${4*t.talents[0]}%、防禦 +${3*t.talents[1]}%、抗劫 +${t.talents[2]}。保留天賦、稱號、收藏發現及各道 25% 感悟。<br>重置境界、壽元、物資、裝備、功法神通、洞府、靈獸、丹道、宗門、秘境進度與仙體。`)+
        select('root','來世靈根',Data.roots.map(r=>r[0]),root)+btn('vow','逆修誓 · '+(vow?'開':'關'))+'<p>逆修：來世修速加成 −15，金丹時返還並得 3 點。下次輪迴前請另匯出舊備份。</p>'+btn('rebirth','轉世重修 · 二次確認',0,s.level<4)+btn('archive','匯出上次輪迴備份')+
        H.talents.map((name,i)=>btn('talent',`${name} · ${t.talents[i]}/10`,i,!t.points||t.talents[i]>=10)).join('');
        if(t.lives)html+=select('style','前世體質',['凡體','劍胎 · 暴 +12 術 −15','靈胎 · 術 +25 攻 −10'],t.style);
        html+=t.history.map(v=>`<p>${Data.realms[v.level]} · ${Data.roots[v.root][0]} · ${v.age} 歲 · +${v.gain} 點</p>`).join('');break;
      case 6:html+=`<p>山海圖鑑 ${Journey.completion(s.path)}% · 每項初得悟性 +1</p>`+H.titles.map((name,i)=>btn('title',`${t.title===i?'◆ ':''}${name} · ${marks[i]}`,i,!(t.badges&(1<<i)))).join('');break;
      case 7:html+=H.settings.map((k,i)=>btn(k,['自動小突破','自動閉關','每分鐘降魔','準備突破丹','十秒回復'][i]+' · '+(t[k]?'開':'關'))).join('')+`<p>僅使用已有下至上品突破丹，每關限一次。大劫、飛升、輪迴永不自動。低於風險門檻會額外確認。</p>`+
        ['reserve','risk'].map((k,i)=>`<label>${i?'最低期望成功率 %':'靈石及各品質突破丹保留'}<input data-tao="${k}" type="number" min="0" max="${i?100:1e8}" value="${t[k]}"></label>`).join('');break;
    }
    if(last!==html){const top=side.scrollTop;side.innerHTML=last=html;side.scrollTop=top;}
  }
  function input(el){const k=el.dataset.tao,i=Number(el.dataset.index??el.value);if(k==='tab'){page=i;side.scrollTop=0;}else if(k==='root')root=i;else if(k==='vow')vow=!vow;else act(k,i,root,vow);last='';render(state);}
  side.onclick=e=>{const b=e.target.closest('button');if(b)input(b);};
  side.onchange=e=>{e.target.blur();input(e.target);};return render;
}