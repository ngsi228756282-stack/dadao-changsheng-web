'use strict';
function Mount($,act){
  const B=Sects,T=Duties,map=$('mount'),panel=$('court');
  const rooms=[['主殿',50,29,0],['長老殿',20,45,6],['藏經閣',80,45,6],['任務大殿',27,72,4],['演武場',72,72,2],['弟子居',50,56,7],['山門',50,87,10]];
  let state,tab=6,id=0,last='',cached='',timer,line='';
  const btn=(key,label,i=0,off=false)=>`<button data-cmd="${key}" data-num="${i}" ${off?'disabled':''}>${label}</button>`;
  const heading=t=>`<h3>${t}</h3>`;
  const room=(i,name)=>`<button data-room="${i}">${name}</button>`;
  const hint=(s,q)=>['歷練擊殺','收割靈田','丹房成功出爐','煉器室完成玉佩',`交 ${Alchemy.materials[q.mat].name}（持有 ${s.lab.mats[q.mat]}）`,`${Data.zones[q.zone]} 或本門試境擊殺`,'建修煉室，在最高區擊殺','贏得大比','替師父煉成丹藥','成功突破一次'][q.id];
  map.innerHTML=`<div class="peak"></div><div class="mist"></div><div class="ward"></div><div class="banners"></div>
    ${rooms.map(([name,x,y,p],i)=>`<button class="temple" data-room="${i}" style="left:${x}%;top:${y}%">${pavilion(p,i?4:7)}<span>${name}</span></button>`).join('')}
    <div class="sg-top">${room(7,'坊市')}${room(8,'風聞')}${room(9,'託管')}</div><div class="sg-msg"></div><div class="sg-fight" hidden></div>`;
  function tasks(s,r){
    const q=r.quest;
    if(q)return heading(T.types[q.id].name)+`<p>${hint(s,q)} × ${q.need}<br>進度 ${q.progress}/${q.need} · 剩 ${q.left} 秒</p><progress value="${q.progress}" max="${q.need}"></progress><p>貢獻 +${q.points} · 聲望 +${q.difficulty*8} · 靈石 +${q.points*3**q.zone}</p>`+
      btn('claimTask',q.id===4?'上繳並領賞':'領賞',0,q.id!==4&&q.progress<q.need)+btn('cancel','放棄 · 休整 30 秒');
    return r.wait?`休整 ${r.wait} 秒`:`<p>每次限接一件。各得靈石、修為、稀草與信物，考核另尋功法。</p>`+T.types.map((t,i)=>{
      const o=T.offer(s,i);return `<div class="sg-row">${o.special?'◆ ':''}${t.name} · ${'★'.repeat(o.difficulty)}<small>${hint(s,o)} ×${o.need} · ${o.left/60} 分</small>${btn('accept',o.reason||`接取 · ${o.points} 貢獻`,i,!!o.reason)}</div>`;
    }).join('');
  }
  function contents(s,b,r){
    const g=s.guild,master=Relations.npc(id,s),title=B.titles[r.rank];
    if(tab===6||g.id<0)return `<div class="roster">${B.schools.map(v=>btn('browse',v.name,v.id,v.id===id)).join('')}</div>`+
      heading(b.name)+`<p>${B.factions[b.side]} · ${b.style}<br>${b.lore}</p><p>${b.trait}</p><p>入門：${Data.realms[b.level]} · 擊敗 ${b.kills} 隻<br>履歷：${title} · 聲望 ${r.rep}</p>`+
      (g.id<0?btn('join','拜入山門',id,s.level<b.level||s.kills<b.kills)+'<p>不入門即為散修，仍可自由歷練。</p>':g.id===id?btn('leave','退出宗門 · 扣餘額 20%'):btn('browse','回本門',g.id)+'<p>轉投需先回本門退出。</p>');
    const info=`<div class="sg-info">${s.level>=22&&r.legacy===2?'護道真人 · ':''}${title} · ${r.points} 貢獻<br>聲望 ${r.rep} · ${b.token} ×${r.token}</div>`;
    let html=info+heading(rooms[tab]?.[0]||['百寶庫','山河風聞','宗門託管'][tab-7]);
    if(tab===0){
      const n=B.ranks[r.rank+1];
      return html+`<p>${b.lore}<br>${b.trait}</p>`+(n?`<strong>晉升 · ${n.title}</strong><p>${Data.realms[n.level]} · 貢獻 ${n.points}<br>聲望 ${r.rep}/${n.rep} · 任務 ${r.tasks}/${n.tasks}<br>大比勝場 ${r.wins}/${n.wins}</p>`+
        btn('exam',Arena.target(s,'exam').reason||'晉升考核',0,!!Arena.target(s,'exam').reason)+btn('promote','晉升',0,!B.ready(s)||!r.exam):'<p>已掌宗印。世界勢力管理未開放。</p>')+room(3,'接取任務')+room(4,'參加大比');
    }
    if(tab===1)return html+`<div class="portrait">${Collection.elder(id)}</div><strong>${b.npc} · ${master.role}</strong><p>${master.realm} · ${b.temper} · ${b.style}<br>${b.bio}</p><blockquote>${line||b.line}</blockquote><p>好感 ${r.favor} / 100</p>`+
      btn('gift','贈茶 · 30 靈石',0,r.favor===100)+btn('master',r.master?'已拜師':'拜師 · 好感 20',0,r.master||r.favor<20)+btn('lesson',r.lesson?`請教 ${r.lesson} 秒`:'請教主修',0,!r.master||!!r.lesson)+btn('teach',r.taught?'已傳功':'傳功 · 好感 50',0,!r.master||r.taught||r.favor<50)+'<p>請先裝備未滿級主修。師門委託可至任務大殿接取。</p>';
    if(tab===2){
      const m=Legacy.books[id],k=Legacy.skills[id];
      return html+`${art('book')} ${m.name}<p>${m.desc} · ${Data.roots[m.element][0]}系<br>適性 ×${Dao.affinity(s,16+id)} · 熟練 ${Math.max(0,s.books[16+id])}</p>${art(k.glyph)} ${k.name}<p>${k.desc}</p>`+
        (r.legacy===0?btn('legacy','外門 · 25 貢獻＋2 信物',0,!r.rank||r.points<25||r.token<2):r.legacy===1?btn('trial',Arena.target(s,'trial').reason||'傳承考核',0,!!Arena.target(s,'trial').reason)+btn('legacy','神通 · 80 貢獻＋5 信物',0,!r.trial||r.points<80||r.token<5):'本門傳承已全數習得')+'<p>兌換後至功法頁配置。核心弟子、心法熟練 60 可試煉。</p>';
    }
    if(tab===3)return html+`<strong>${b.mission}</strong>`+tasks(s,r);
    if(tab===4){const t=Arena.target(s,'match');return html+`<p>宗門排名 · 第 ${10-r.wins} 名<br>外門、內門、真傳各三戰。每三勝加獎信物。</p>`+(r.wins<9?`<strong>${t.title} · ${t.name}</strong><p>${Data.realms[t.level]} · ${t.style}<br>${t.desc} · 25 招為限</p>`+btn('match',t.reason||'登臺切磋',0,!!t.reason):'九戰登頂')+r.history.map(v=>`<div class="sg-row">${v}</div>`).join('');}
    if(tab===5)return html+`<p>每日俸祿 · UTC 零時更新<br>${50*(r.rank+1)**2} 靈石 · ${5+2*r.rank} 貢獻 · ${1+r.rank} 信物</p>`+btn('salary',g.payDay>=T.day(s)?'今日已領':'領取俸祿',0,g.payDay>=T.day(s))+heading(b.place)+`<p>修速 +${15+3*r.rank}% · ${300+60*r.rank} 秒</p>`+btn('train',r.training?`修行中 ${r.training} 秒`:'閉關 · 1 信物',0,!!r.training||!r.token);
    if(tab===7)return html+T.goods.map(([name,cost,rank],i)=>{
      const left=T.quota(s,i)-(r.day===T.day(s)?r.spent[i]:0);
      const label=[`靈草束 ×8`,`極品${Alchemy.recipes[[6,4,3,1,5,1,6,2][id]].name}`,`${b.seal}印玉佩`,`${b.token} ×2`,name,`秘丹 · ${T.elixirs[id]}（立即服用 300 秒，丹毒 +10）`][i];
      return `<div class="sg-row">${label} · 餘 ${left}<br>${btn('buy',r.rank<rank?B.titles[rank]+'解鎖':`兌換 · ${cost} 貢獻`,i,r.rank<rank||r.points<cost||!left)}</div>`;
    }).join('');
    if(tab===8){const event=Society.events[r.event];return html+(event?`<strong>${event[0]}</strong><p>${b.name} · ${event[1]||B.stories[id]}</p>`+btn('event',event[2],0)+btn('event',event[3],1):`下封飛書 · ${r.next} 秒`)+heading('勢力外交')+
      `<p>${B.factions.map((x,i)=>x+' '+g.camp[i]).join(' · ')}<br>${Data.zones[s.zone]}地望 ${g.regions[s.zone]}</p>`+B.schools.filter(v=>v.id!==id).map(v=>`<div class="sg-row">${v.name} · ${Relations.disposition(g.ties[v.id])} ${g.ties[v.id]}<br>${btn('diplomacy',r.visit?`出使冷卻 ${r.visit} 秒`:'出使 · 10 貢獻',v.id,r.visit>0||r.points<10)}</div>`).join('');}
    const select=(key,list,value)=>`<select data-setting="${key}" aria-label="${key==='mat'?'指定物資':'任務優先'}">${list.map(([i,v])=>`<option value="${i}" ${i===value?'selected':''}>${v}</option>`).join('')}</select>`;
    return html+Object.entries(Society.limits).map(([key,n],i)=>btn(key,['自動領賞','自動接取','自動俸祿','指定上繳'][i]+' · '+(r.rank<n?B.titles[n]:g[key]?'開':'關'),0,r.rank<n)).join('')+`<p>自動接取略過切磋與突破。指定上繳需搭配自動領賞。保留量取洞府與本頁較高值。</p>指定物資`+
      select('mat',Alchemy.materials.flatMap((m,i)=>i%2?[]:[[i,m.name]]),g.mat)+`<label>保留份數<input type="number" min="0" max="1000000000" data-setting="reserve" value="${g.reserve}"></label>優先任務（移至首位）`+select('priority',g.priority.map(i=>[i,T.types[i].name]),g.priority[0])+`<p>總貢獻 ${r.total} · 任務 ${r.tasks}</p>`;
  }
  function render(s){
    if(state!==s){tab=6;id=Math.max(0,s.guild.id);last='';cached='';line='';stop();}state=s;
    const g=s.guild,b=B.schools[id],r=g.records[id];
      if(last!==id){last=id;map.dataset.order=id;map.style.setProperty('--banner',b.color);panel.style.setProperty('--banner',b.color);
      map.querySelector('.banners').innerHTML=`<i>${b.seal}</i><strong>${b.name}</strong><i>${b.seal}</i>`;}
    map.querySelector('.sg-msg').textContent=g.id<0?'散修 · 於山門選擇傳承':`${B.titles[g.records[g.id].rank]} · ${g.records[g.id].event>=0?'風聞有新信':'點選殿宇'}`;
    if(panel.querySelector('input:focus,select:focus'))return;
    const sig=JSON.stringify([id,tab,g.id,r.rank,r.rep,r.points,r.tasks,r.wins,r.token,r.training,r.exam,r.trial,r.legacy,r.quest,r.wait,r.duel,r.history,r.favor,r.master,r.taught,r.lesson,r.visit,r.event,tab===8?r.next:0,g.camp,g.ties,g.regions,g.payDay,g.auto,g.claim,g.pay,g.submit,g.reserve,g.mat,g.priority,s.zone,s.level,s.stones<30,s.kills<20?s.kills:20,s.books[16+id],r.quest?.id===4?s.lab.mats:null,T.day(s),line]);
    if(sig===cached)return;cached=sig;const scroll=panel.scrollTop;
    panel.innerHTML=contents(s,b,r);panel.scrollTop=scroll;
  }
  function click(e){
    const el=e.target.closest('button');if(!el)return;
    const {room:dest,cmd,num}=el.dataset;
    if(dest!==undefined||cmd==='browse'){
      if(cmd==='browse'){id=+num;tab=6;}
      else {if(state.guild.id<0&&+dest!==6)return toast('散修可先在山門選擇宗門');tab=+dest;if(state.guild.id>=0)id=state.guild.id;}
      panel.scrollTop=0;line='';render(state);return;
    }
    if(!cmd)return;
    const result=act(cmd,+num,el.textContent);
    if(result&&cmd==='join')tab=0;
    if(typeof result==='string')line=result;
    render(state);
  }
  map.onclick=panel.onclick=click;
  panel.onchange=e=>{const el=e.target;el.blur();if(el.value!=='')act(el.dataset.setting,+el.value,'託管設定');cached='';render(state);};
  const stage=map.querySelector('.sg-fight');
  function stop(){clearTimeout(timer);stage.hidden=true;}
  function replay(t){
    stop();stage.hidden=false;let i=0;
    stage.innerHTML=`<h2>${t.title} · ${t.name}</h2><div><img src="${Collection.src(state.look.sex,'battle')}" alt="自身">${Collection.elder(t.index%8)}</div><p></p><button>結束回放</button>`;
    stage.querySelector('button').onclick=stop;
    const frame=()=>{const f=t.frames[i++];stage.querySelector('p').textContent=`第${i}招 ${f.move}${f.crit?' · 暴擊':''}${f.assist?' · 追擊':''} ｜ ${f.hp} 對 ${f.enemy}`;
      if(i<t.frames.length)timer=setTimeout(frame,300);else stage.querySelector('p').append(t.win?' · 勝':' · 敗');};frame();
  }
  return {render,stop,replay};
}