'use strict';
// Decoded plates replace the original rig atomically. No account or network dependency.
const JadeArt=(()=>{
  const layers={lin:['hair','silk'],jiao:['wing','head'],wolf:['head','tail'],stand:['hair','silk'],duel:['hair','blade']};
  Object.assign(layers,{qing:['hair','silk'],lotus:['hair','silk'],rapier:['hair','blade'],fly0:['hair','silk'],fly1:['hair','silk']});
  const wild=['wolf','beast1','beast2','beast3','beast4','jiao'];
  Object.assign(layers,{beast1:['head'],beast2:['wing'],beast3:['tail'],beast4:['head']});
  const pending=new WeakMap(),images=new Map();
  const action=new WeakMap();
  function cancel(host){
    if(!host)return;
    action.delete(host);host.querySelector('.actionPose')?.remove();
  }
  function reset(){for(const host of document.querySelectorAll('#duelist,.tr-hero,#summit .immortal'))cancel(host);}
  document.addEventListener('visibilitychange',()=>{if(document.hidden)reset();});
  function perform(host,poseName,sex,duration){
    const key=poseName+sex,mark={};cancel(host);action.set(host,mark);
    load(key).then(async img=>{
      const node=img.cloneNode();node.className='actionPose';node.dataset.stance=poseName;
      await node.decode();
      if(action.get(host)!==mark||!host.isConnected||Collection.sex()!==sex||document.hidden||!host.offsetWidth)return;
      if(document.body.classList.contains('quiet')||!host.querySelector('.painted'))return;
      host.append(node);
      if(!node.offsetWidth||!node.offsetHeight){node.remove();return;}
      const animation=node.animate([{opacity:.9},{opacity:1,offset:.15},{opacity:1}],duration);
      animation.onfinish=animation.oncancel=()=>node.remove();
    }).catch(()=>{if(action.get(host)===mark)cancel(host);});
  }
  function load(key){
    if(!images.has(key)){
      const img=new Image();img.alt='';img.decoding='async';img.src=`assets/jade/${key}.webp`;
      const promise=img.decode().then(()=>img).catch(err=>{if(images.get(key)===promise)images.delete(key);throw err;});
      images.set(key,promise);
      if(images.size>10)images.delete(images.keys().next().value);
    }
    return images.get(key);
  }
  function pose(host,key){
    if(!host||pending.get(host)===key)return;
    pending.set(host,key);
    cancel(host);
    const prior=host.querySelector(':scope > .painted');
    if(prior?.dataset.actor===key&&key)return;
    prior?.remove();host.classList.remove('illustrated');
    if(!key)return;
    const parts=['body',...(layers[key]||[])];
    Promise.all(parts.map((p,i)=>load(i?key+'-'+p:key))).then(list=>{
      if(pending.get(host)!==key||!host.isConnected)return;
      const frame=document.createElement('div');frame.className='painted';frame.dataset.actor=key;
      frame.style.aspectRatio=list[0].naturalWidth+'/'+list[0].naturalHeight;
      frame.style.setProperty('--ratio',list[0].naturalWidth/list[0].naturalHeight);
      list.forEach((asset,i)=>{const node=asset.cloneNode();node.dataset.layer=parts[i];frame.append(node);});
      host.append(frame);host.classList.add('illustrated');delete host.dataset.failed;
    }).catch(()=>{if(pending.get(host)===key){host.dataset.failed=key;setTimeout(()=>{if(pending.get(host)===key&&host.dataset.failed===key)pending.delete(host);},10000);}});
  }
  function show(view,s){
    const q=sel=>document.querySelector(sel);
    Collection.apply(s);
    const sex=s.look.sex,blade=sex?'rapier':'duel';
    if(view==='cult')pose(q('#hero'),sex?'lotus':'lin');
    if(view==='items')pose(q('#outfitLayer'),Collection.outfit(s.look));
    if(view==='battle'){
      pose(q('#duelist'),blade);pose(q('#beast'),wild[s.zone]);
    }
    if(view==='trip'){
      pose(q('.tr-hero'),blade);const foe=q('.tr-foe:not(.giant)'),src=foe?.querySelector(':scope > img')?.getAttribute('src');
      if(src)pose(foe,wild[Number(src.charAt(3))]);
    }
  }
  return {show,pose,perform,reset};
})();