'use strict';
if('serviceWorker' in navigator&&isSecureContext){
  navigator.serviceWorker.register('./sw.js',{scope:'./',updateViaCache:'none'}).then(reg=>{
    const announce=()=>{if(reg.waiting&&navigator.serviceWorker.controller){
      const el=document.getElementById('notice');el.hidden=false;el.textContent='新版已備妥，請存檔並關閉所有遊戲視窗後重開。';
    }};
    announce();reg.addEventListener('updatefound',()=>reg.installing?.addEventListener('statechange',announce));
  }).catch(()=>console.warn('離線安裝未完成，請保持連線並重新開啟遊戲。'));
}