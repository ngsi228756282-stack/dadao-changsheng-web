'use strict';
// Original silhouettes, reused through the local SVG symbol bank.
const regalia=(()=>{
  const outlines=[
    ['M8 55L20 39L16 32L25 35L51 6L58 5L56 15L29 40L33 49L24 45Z','M4 50L21 33L14 28L27 30L44 9L60 4L54 18L33 36L35 50L27 43L15 57Z','M9 58L27 29L26 10L38 18L52 3L59 20L36 31L16 60Z'],
    ['M19 6L31 17L44 6L61 18L52 39L45 33L50 58L14 58L18 32L9 40L3 19Z','M21 6L32 12L43 6L60 12L60 25L48 24L46 42L54 51L32 60L10 51L18 42L16 24L4 25L4 12Z','M21 6L32 15L44 6L57 16L62 45L48 48L45 32L49 59L15 59L19 32L15 48L2 45L7 16Z'],
    ['M32 4L41 12Q67 22 50 43L32 56L14 43Q-3 22 23 12Z','M12 13H52L59 32L40 51H24L5 32Z','M32 4Q59 28 50 45L32 58L14 45Q5 28 32 4Z'],
    ['M5 55L29 30Q27 1 60 5Q44 10 52 23L36 36L11 60Z','M31 58L3 20Q32-4 61 20Z','M7 54L22 34L17 23L27 30L57 7Q55 31 31 39L30 50L24 43L13 59Z'],
    ['M6 48L4 20L19 33L32 5L45 33L60 20L58 48L32 54Z','M6 56L33 24L28 9L42 17L56 6L55 22L43 31L37 27Z','M10 52L8 27L20 9L32 5L44 9L56 27L54 52L41 56L41 36L32 44L23 36L23 56Z'],
    ['M11 16L43 5L52 47L20 58Z','M13 18L21 7L43 7L54 20L48 34L52 48L25 58L9 31Z','M9 30L13 12L20 21L22 4L30 19L36 5L39 23L51 11L48 36L55 46L24 59Z'],
    ['M4 15Q32 29 60 15L59 39L32 49L5 39Z','M4 13L32 20L60 13L53 41L32 55L11 41Z','M4 20L32 29L60 20L56 33L32 50L8 33Z'],
    ['M17 5H45L42 37L57 46L60 55L38 57L14 53L19 35Z','M6 39L25 28L42 30L59 43L57 53L18 55L5 48Z','M9 10L42 5L38 33L56 43L61 37L58 53L10 57Z'],
    ['M5 10L14 12Q32 55 50 12L59 10Q55 45 32 59Q9 45 5 10Z','M5 16L12 6Q32 54 52 6L59 16Q55 48 32 53Q9 48 5 16Z','M4 12L15 16L32 35L49 16L60 12L52 35L32 59L12 35Z'],
    ['M12 16L23 8L32 2L41 8L52 16L46 24Q61 55 32 59Q3 55 18 24Z','M7 13L32 6L57 13L45 24Q65 55 32 58Q-1 55 19 24Z','M12 8L32 17L52 8L48 27Q59 56 32 58Q5 56 16 27Z'],
    ['M12 8Q34 24 49 5L54 20L47 26Q60 56 32 58Q4 56 17 26Z','M8 19L23 8L34 14L51 3L53 22L46 28Q58 56 32 58Q5 56 17 27Z','M5 6L32 17L59 6L50 24Q60 55 32 59Q4 55 14 24Z'],
    ['M8 21L3 9L18 16L32 5L46 16L61 9L56 21L51 26Q59 44 44 48L49 58L39 55L32 49L25 55L15 58L20 48Q5 44 13 26Z','M32 3L39 14L51 17L43 22L54 31L46 36L59 45L48 48L49 58H15L16 48L5 45L18 36L10 31L21 22L13 17L25 14Z','M32 3A24 24 0 1 1 31 51L36 60H28L31 51A24 24 0 0 1 32 3Z']
  ];
  const trim=['M21 37L48 12M16 38L27 48','M20 7L38 33M44 7L24 35L26 56M16 33H47','M32 47V60M26 57L32 50L38 57','M14 19L31 48L48 19M32 12V39','M10 40L32 46L54 40','M15 23L45 13M22 49L48 40','M7 27L32 35L57 27','M15 16L40 14M13 47L54 50','M13 22L32 43L51 22','M15 16H49','M16 18L32 24L48 18','M12 25H52M15 40L32 46L49 40'];
  const cache=new Map();
  const polished=[[null,0,1],[null,2,3],[null,4,29],[25,null,27],[null,26,7],[null,8,9],[null,10,33],[null,11,12],[null,13,14],[null,15,16],[31,17,28],[null,19,null]];
  return (slot,kind=0)=>{
    const item=polished[slot][kind];
    if(item!=null)return `<span class="treasure" aria-hidden="true" style="background-image:url(assets/jade/wares.webp);background-size:600% 600%;background-position:${item%6*20}% ${Math.floor(item/6)*20}%"></span>`;
    const tile=slot===11?[11,-1,12][kind]:slot===3?(kind===1?3:-1):slot===10?(kind===0?9:-1):kind===0?slot:-1;
    if(tile>=0)return `<span class="treasure" aria-hidden="true" style="background-position:${tile%4*100/3}% ${Math.floor(tile/4)*100/3}%"></span>`;
    const id=`gearGlyph${slot}-${kind}`;if(cache.has(id))return cache.get(id);
    const ring=slot===9||slot===10,cy=ring?17:slot===8?41:slot===0||slot===3?30:32;
    const bank=document.getElementById('iconBank');
    const color=['#47dbb3','#93b3ff','#e3a7ff'][kind];
    const inner=`<linearGradient id="${id}light" x2=".7" y2="1"><stop stop-color="#ffffce"/><stop offset=".29" stop-color="${color}"/><stop offset=".6" stop-color="#124758"/><stop offset="1" stop-color="${color}"/></linearGradient>
      <g stroke-linejoin="round" stroke="#f2d28b" stroke-width="1.7"><path fill="url(#${id}light)" d="${outlines[slot][kind]}"/><path fill="none" d="${trim[slot]}"/>
      ${ring?'<ellipse cx="32" cy="39" rx="11" ry="12" fill="#08232b"/>':''}
      <path d="M32 ${cy-8}l7 8-7 8-7-8Z" fill="${color}"/><path stroke="white" d="M29 ${cy}l3-4"/></g>`;
    bank.insertAdjacentHTML('beforeend',`<symbol id="${id}" viewBox="0 0 64 64">${inner}</symbol>`);
    const icon=`<svg viewBox="0 0 64 64" aria-hidden="true"><use href="#${id}"/></svg>`;cache.set(id,icon);return icon;
  };
})();