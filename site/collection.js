'use strict';
const Collection=(()=>{
  const draft=Data.look(),origins=['山村採藥人','雲遊劍客','古院抄經人'];
  let edit,active;
  const name=sex=>sex?'沈清荷':'林長風';
  const robes=[['初行','青玉道袍','金紋法袍','無塵仙袍'],['初行','青蓮仙裙','流金霓裳','琉璃仙衣']];
  const outfit=p=>p.robe?`robe${p.sex}${p.robe-1}`:p.sex?'qing':'stand';
  const gates=Data.robeLevels;
  const src=(sex,k)=>`assets/jade/${({stand:['stand','qing'],portrait:['portrait','portrait1'],cult:['lin','lotus'],battle:['duel','rapier']})[k][sex]}.webp`;
  function panel(host,p,level){
    const options=(k,label,items)=>`<label>${label}<select data-look="${k}">${items.map((v,i)=>`<option value="${i}" ${p[k]===i?'selected':''} ${k==='robe'&&level<gates[i]?'disabled':''}>${v}${k==='robe'&&level<gates[i]?' · '+Data.realms[gates[i]]:''}</option>`).join('')}</select></label>`;
    host.innerHTML=`<div class="persona"><div class="lookStage"><div class="paperDoll"></div></div><div class="personInfo"><div class="pickSex">${[0,1].map(i=>`<button type="button" data-sex="${i}" aria-pressed="${i===p.sex}"><img src="${src(i,'portrait')}" alt="">${i?'女':'男'} · ${name(i)}</button>`).join('')}</div><div class="lookInputs">${options('origin','出身',origins)}${options('style','髮飾',['本命冠','流蘇玉簪'])}${options('aura','護體',['無','青蓮','流金','紫霄'])}${options('ornament','隨身',['無','玉佩','神鼎','寶鏡'])}${level?options('robe','衣藏',robes[p.sex]):''}</div><small>外觀與出身不加屬性，靈根決定天賦。${level?'境界解鎖配飾可自由切換。':'初始凡體 · 初行裝'}</small></div></div>`;
    const doll=host.querySelector('.paperDoll');
    const paint=()=>{for(const k of Object.keys(p))doll.dataset[k]=p[k];JadeArt.pose(doll,outfit(p));};paint();
    host.onclick=e=>{const b=e.target.closest('[data-sex]');if(!b)return;p.sex=+b.dataset.sex;panel(host,p,level);};
    host.onchange=e=>{const k=e.target.dataset.look;if(Object.hasOwn(Data.lookLimits,k)){p[k]=+e.target.value;paint();}};
  }
  function apply(s){
    active=s.look;const body=document.body;
    for(const k of Object.keys(Data.lookLimits))if(body.dataset[k]!==String(active[k]))body.dataset[k]=active[k];
    const tier=Math.ceil(s.level/3);if(body.dataset.tier!==String(tier))body.dataset.tier=tier;
    const bio=origins[active.origin]+' · '+(s.tao.style?['','劍胎','靈胎'][s.tao.style]:'凡體');
    if($('birth').textContent!==bio)$('birth').textContent=bio;
  }
  function init(){
    panel($('person'),draft,0);
    $('dress').onclick=()=>{edit={...state.look};panel($('editor'),edit,state.level);$('closet').showModal();};
    $('defaultLook').onclick=()=>{edit={...Data.look(),sex:edit.sex};panel($('editor'),edit,state.level);};
    $('leaveLook').onclick=()=>$('closet').close();
    $('applyLook').onclick=()=>change(()=>{if(state.level<gates[edit.robe])return;state.look={...edit};apply(state);$('closet').close();toast('外觀已套用，裝備不變');});
  }
  const elder=id=>`<img class="masterArt" src="assets/jade/elder${id%8}.webp" alt="${Sects.schools[id%8].npc}">`;
  const token=(id,cls='')=>`<span aria-hidden="true" class="atlasToken ${cls}" style="background-position:${(id%4)*100/3}% ${Math.floor(id/4)*100/7}%"></span>`;
  return {init,apply,elder,token,outfit,creation:()=>({...draft}),src,sex:()=>active?.sex??draft.sex};
})();