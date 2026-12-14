'use strict';
function Gazette($,act){
  const map=$('societyMap'),side=$('gazette'),C=Chronicle,B=Bazaar,N=Bonds;
  const tabs=['九州','修士','市集','拍賣','勢力','天機','榜單'];
  let query='',sort=0;
  let state,page=0,area=0,person=0,house=0,board=0,filter=0,sub=0,cache='',picture='',conversation='';
  const cmd=(k,id,text,n=0,disabled=false)=>`<button data-realm="${k}" data-i="${id}" data-n="${n}" ${disabled?'disabled':''}>${text}</button>`;
  const select=(k,names,i)=>`<select data-realm="${k}" aria-label="${tabs[page]}選單">${names.map((x,j)=>`<option value="${j}" ${j===i?'selected':''}>${x}</option>`).join('')}</select>`;
  const row=(title,body)=>`<div class="news-row"><b>${title}</b><div>${body}</div></div>`;
  const number=(id,value,max)=>`<input id="${id}" type="number" min="0" max="${max}" value="${value}" aria-label="${id==='reserveCash'?'保留靈石':id.startsWith('lot')?'最高出價':'起拍價'}">`;
  const name=i=>i===-1?'我':i===-2?'無人':C.profile(i).name;
  const sect=i=>Sects.schools[i]?.name||'散修';
  const buttons=(names,n,k)=>names.map((v,i)=>cmd(k,i,v,0,n===i)).join('');
  const ledger=entries=>entries.map(e=>row(C.date(e.at).text,e.msg)).join('')||'<p>尚無紀錄</p>';
  function social(s,w,p){
    const v=C.profile(person),remaining=Math.max(0,p.until-C.time(s)),gear=C.equipment(p);
    const pupils=w.people.flatMap((q,i)=>q.teacher===person?[name(i)]:[]);
    return select('person',w.people.map((q,i)=>name(i)+' · '+Data.realms[q.level]),person)+
      row(`${v.name} · ${N.relation(p)} ${p.bond}`,`${p.age} / ${p.life} 歲 · ${Data.roots[v.root][0]}靈根 · 天賦 ${v.talent}<br>${sect(p.sect)} · ${person<8?'傳法長老':v.style} · ${v.temper}<br>靈石 ${p.cash} · 物資 ${p.goods} · 名望 ${p.rep}<br>${Dao.books[p.book].name} · ${Dao.skills[p.skill].name}<br>${Data.grades[gear.grade]} · ${Data.prefixes[gear.zone]}劍、袍、玉佩<br>友 ${p.friend<0?'無':name(p.friend)} · 師 ${p.teacher<0?'無':name(p.teacher)}<br>弟子 ${pupils.join('、')||'無'}`)+
      `<blockquote>${conversation||v.idea}</blockquote><p>${remaining?`交談間隔 ${remaining} 秒`:'可交談'} · ${w.companion===person?'正在同行':'同行需好感 30'}</p>`+
      N.actions.map((k,i)=>cmd('social',person,i===0?'贈茶 30 石':i===1?`易草 ${p.bond>=60?12:25} 石`:i===3?'助陣 ×3 草':k,i,!!remaining)).join('')+
      '<p>拜師需 35 且對方境界較高；結義、典籍交流需 60，道侶需 80。切磋降低親密。傳功需未滿主修，雙修可悟兩道、去心魔。同行再按可解除。</p>'+row('近況',p.story.map(i=>C.activities[i]).join(' ← ')||'初入江湖');
  }
  function auction(s,w){
    let html=buttons(['競拍','寄售','寄物 '+w.mail.length,'成交'],sub,'sub');
    if(sub===3)return html+ledger(w.sales);
    if(sub===2)return html+'<p>得標與流拍物品都在此領取。重複典籍、滿級心得及已有獸蛋轉為悟道。</p>'+w.mail.map((id,i)=>row(B.items[id][0],cmd('claim',i,'領取'))).join('');
    if(sub===1)return html+'<p>每次寄售一件，最多三件。起價 1–10 倍，直購為起價三倍。成交扣 10%，流拍退至寄物。</p>'+[3,4,6,7,8].map((i,j)=>{
      const [title,price,level]=B.items[i],n=[s.lab.pills[0][3],s.lab.mats[3],s.path.fragments[0],s.lab.mats[23],s.path.shards[11]][j];
      return row(`${title} ×${n}`,`起價 ${number('sell'+i,price,price*10)}${cmd('list',i,'寄售',0,!n||s.level<level)}`);
    }).join('');
    return html+`<p>競價上限全額預扣，超價退回；離線只用預扣款。每世界月開新場，餘 ${300-C.time(s)%300} 秒。保留至少 ${B.reserve(s)} 石。</p>`+
      number('reserveCash',w.reserve,Alchemy.limit)+cmd('reserve',0,'保留靈石')+
      `<label>搜尋拍品 <input type="search" id="lotFind" placeholder="輸入名稱後按 Enter"></label>`+select('sort',['原序','直購價低至高','即將結標','珍寶優先'],sort)+
      (w.lots.filter(l=>B.items[l.item][0].includes(query)).sort((a,b)=>[0,a.buy-b.buy,a.end-b.end,Number(b.rare)-Number(a.rare)][sort]).map(l=>{
        const [title,,level]=B.items[l.item],min=B.minimum(l);
        return row(`${l.rare?'◆ 珍寶 · ':''}${title}`,`${name(l.seller)} 寄售 · ${Data.realms[level]}<br>起 ${l.start} · 最高 ${l.price}（${name(l.leader)}）<br>剩 ${l.end-C.time(s)} 秒 · 預扣 ${l.escrow}`+
          (l.seller===-1?'':`<br>上限 ${number('lot'+l.id,Math.min(l.buy,Math.max(l.escrow+1,min)),l.buy)}${cmd('bid',l.id,'競價',0,s.level<level)}${cmd('instant',l.id,`直購 ${l.buy}`,0,s.level<level)}`));
      }).join('')||'<p>目前沒有符合的拍品。</p>');
  }
  function info(s,w,p,a){
    const at=C.time(s),e=C.events[w.event],current=Atlas.areas[w.region];
    if(page===0)return row(`${a.name} · ${sect(w.land[area])}`,`${a.lore}<br>危險 ${C.danger(s,area)} · ${Data.realms[a.level]}<br>${a.boss} · ${Alchemy.materials[a.mat].name}`)+
      row('在地修士',w.people.flatMap((q,i)=>q.zone===a.zone?[cmd('person',i,name(i))]:[]).join('')||'暫無')+row('時局',e?`${current.name} · ${e.name}<br>${e.desc} · 餘 ${w.end-at} 秒`:`飛書將至 · ${w.next-at} 秒`)+
      '<p>世界每 10 秒一日，30 日一月，12 月一年。閉關與離線同速，壽盡休眠時暫停。</p>';
    if(page===1)return social(s,w,p);
    if(page===2)return select('market',Data.zones.slice(0,Data.zoneCap(s.level)+1),w.market)+`<p>選擇交割地後至煉丹 → 坊市購買、材料頁出售。收購價為當地售價 48% 取整（至少 1）。正數為上月淨需求。</p>`+
      Alchemy.materials.map((m,i)=>{const q=B.quote(s,i);return row(`${m.name} · ${q.factor}%`,`基準 ${m.price} · 買 ${q.ask} / 賣 ${q.bid}<br>店存 ${s.lab.stock[i]} · 上月 ${w.trend[i]}`);}).join('');
    if(page===3)return auction(s,w);
    if(page===4){const b=w.houses[house],m=C.power(s,house);return select('house',Sects.schools.map(v=>v.name),house)+row(`實力 ${m.value} · 庫銀 ${b.cash}`,`弟子 ${m.count} · 高修 ${m.high}<br>領地：${Atlas.areas.filter(a=>w.land[a.id]===house).map(a=>a.name).join('、')||'無'}`)+
      Sects.schools.flatMap((x,i)=>{const v=w.pact[house*8+i];return i===house?[]:[`${x.name} · ${v>=25?'結盟':v<=-20?'敵對':'中立'} ${v}`];}).join('<br>')+ledger(b.record);}
    if(page===5)return select('filter',['即時消息','重大歷史',...C.categories],filter)+row('天機預告',`下一場拍賣：${300-at%300} 秒後<br>${e?e.name+' · '+e.desc:'下次異象 '+(w.next-at)+' 秒後'}`)+ledger(filter===1?w.history:w.news.filter(n=>!filter||n.kind===filter-2));
    return select('board',C.board,board)+`<p>依當前存檔排序。戰力為裝備及境界的估算，不代表必勝。</p>`+N.rank(s,board).map(([who,v],i)=>`<div class="rankline"><span>${i+1} · ${who}</span><b>${board===0?Data.realms[v]:v}</b></div>`).join('');
  }
  function render(s){
    if(state!==s){state=s;cache=picture=conversation='';page=0;}
    const w=s.realm,at=C.time(s),dt=C.date(at),p=w.people[person],a=Atlas.areas[area];
    const sig=[page,area,person,house,w.event,w.region,w.land,w.lots.map(l=>l.id)].join('|');
    if(sig!==picture){
      picture=sig;const land=page===0||page===4;
      map.className=land?'geo':page===3?'auctionRoom':'libraryRoom';
      map.dataset.page=page;
      map.innerHTML=`<div class="landscape"></div><div class="mist"></div><div class="chronos"></div>`+(land?Apoints(w):
        `<div class="worldScene">${page===1?Collection.elder(C.profile(person).portrait):page===3?pavilion(0,7):art(['','book','stone','','sect','book','lotus'][page])}</div>`)+
        `<div class="realm-caption"></div>`;
    }
    map.classList.toggle('night',dt.night);map.dataset.season=dt.season;
    map.querySelector('.chronos').textContent=dt.text;
    map.querySelector('.realm-caption').textContent=page===1?`${name(person)} · ${C.activities[p.act]} · ${Data.zones[p.zone]}`:page===3?`萬寶樓 · ${w.lots.length} 件競拍 · ${w.mail.length} 件待領`:page===0?a.name:page===4?sect(house):tabs[page];
    if(side.querySelector('input:focus,select:focus'))return;
    const html=`<div class="realm-tabs">${buttons(tabs,page,'tab')}</div>`+info(s,w,p,a);
    if(cache!==html){const y=side.scrollTop;side.innerHTML=cache=html;side.scrollTop=y;if($('lotFind'))$('lotFind').value=query;}
  }
  function Apoints(w){return Atlas.areas.map(v=>`<button data-map="${v.id}" style="left:${v.x}%;top:${v.y}%;--flag:${Sects.schools[w.land[v.id]].color}"><i>${Sects.schools[w.land[v.id]].seal}</i>${w.event>=0&&v.id===w.region?'✦':''}${v.name}</button>`).join('');}
  map.onclick=e=>{const b=e.target.closest('[data-map]');if(b){area=+b.dataset.map;house=state.realm.land[area];side.scrollTop=0;render(state);}};
  function handle(b){
    const k=b.dataset.realm,i=Number(b.dataset.i??b.value);let n=Number(b.dataset.n??b.value);
    if(k==='tab')page=i;
    else if(k==='sort')sort=i;
    else if(k==='person'){person=i;page=1;conversation='';}
    else if(k==='board')board=i;
    else if(k==='filter')filter=i;
    else if(k==='house')house=i;
    else if(k==='sub')sub=i;
    else{
      const field=k==='bid'?$('lot'+i):k==='list'?$('sell'+i):k==='reserve'?$('reserveCash'):null;
      if(field)n=field.valueAsNumber;
      if(act(k,i,n,k==='market'?'切換坊市':b.textContent)&&k==='social')conversation=`${C.profile(person).name}：${state.realm.people[person].bond<0?'今日之事，我記下了。':n===10?'心意相通，且共參天地。':n===9?'凝神，聽我傳你一訣。':C.profile(person).idea}`;
      cache='';render(state);return;
    }
    side.scrollTop=0;render(state);
  }
  side.onclick=e=>{const b=e.target.closest('button');if(b)handle(b);};
  side.onchange=e=>{if(e.target.matches('select')){e.target.blur();handle(e.target);}else if(e.target.id==='lotFind'){query=e.target.value.trim();e.target.blur();cache='';render(state);}};
  side.onkeydown=e=>{if(e.key==='Enter'&&e.target.id==='lotFind')e.target.blur();};
  return render;
}