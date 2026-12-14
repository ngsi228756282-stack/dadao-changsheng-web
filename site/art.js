'use strict';

const drawItem = (() => {
  let serial = 0;
  const palette = {
    gold: 'fffac4 ffc858 a3541d ffd780',
    ice: 'ffffff c1fbff 61b7e6 294689',
    jade: 'efffd3 78ffcf 13af99 06425e',
    sea: '72dae0 247b9c 203970 131932',
    silk: 'f1daff a485fc 6548b9 2c215e',
    red: 'ffba73 f4483b ad1936 53142e',
    pearl: 'ffffff fff5bc ffad23 bc4415',
    void: 'fbffff 71edff 7743df 200e56'
  };
  const ink = '#16213c', trim = '#ffdf87', light = '#ffffec';
  return function art(key) {
    const prefix = `xian-art-${++serial}-`;
    const used = new Set();
    function paint(color) {
      if (!Object.hasOwn(palette, color)) return color;
      used.add(color);
      return `url(#${prefix}${color})`;
    }
    const edge = (fill, stroke, width) => `fill="${paint(fill)}" stroke="${paint(stroke)}" stroke-width="${width}"`;
    const p = (d, fill, stroke = 'none', width = 1.25) => `<path d="${d}" ${edge(fill, stroke, width)}/>`;
    const line = (d, stroke = trim, width = 1) => p(d, 'none', stroke, width);
    const dot = (cx, cy, r, fill, stroke = 'none', width = 1) => `<circle cx="${cx}" cy="${cy}" r="${r}" ${edge(fill, stroke, width)}/>`;
    const group = (t, s) => `<g transform="${t}">${s}</g>`;
    const pair = s => s + group('translate(64 0) scale(-1 1)', s);
    const glint = (x, y, r = 1) => group(`translate(${x} ${y}) scale(${r})`, p('M0-6Q.5-.5 5 0Q.5.5 0 6Q-.5.5-5 0Q-.5-.5 0-6', light));
    const gem = (x, y, r, color = 'jade') => group(`translate(${x} ${y}) scale(${r})`,
      p('M0-5L4 0 0 5-4 0Z', color, trim) + p('M0-4V0H-3Z', light));
    function blade(warm) {
      return group('translate(32 32) rotate(45)',
        p('M0-40L5-29 4 11H-4L-5-29Z', warm ? 'red' : 'ice', ink) +
        p('M0-39V10H-3L-4-29Z', warm ? '#ffeac0' : '#edffff') +
        line('M0-32V7', warm ? '#ffb540' : '#58dfe8', 1.6) +
        p('M0-11L2-5 0 4-2-5Z', warm ? '#bc3041' : '#295f9c') +
        p('M-3 12H3V32L5 35 0 40-5 35-3 32Z', 'gold', ink) +
        p('M-2 15H2V31H-2Z', 'sea') + line('M-2 17L2 20-2 23 2 26-2 29') +
        p('M-15 3Q-7 10 0 6Q7 10 15 3L12 11 4 14 0 18-4 14-12 11Z', 'gold', ink) +
        line('M-11 8L0 12 11 8', '#91441d', 1.5) + gem(0, 11, 1.2, warm ? 'red' : 'jade') + dot(0, 35, 2, 'jade'));
    }
    function roof(y, scale, color) {
      return group(`translate(32 ${y}) scale(${scale})`,
        p('M-29-8Q-17-3 0-18Q17-3 29-8L23 0Q0 6-23 0Z', color, ink) +
        line('M-23-5Q-11-6 0-17Q11-6 23-5', trim, 1.6) +
        line('M-5-11L-14-2M-2-10L-6 0M5-11L14-2M2-10L6 0', '#89cedc') +
        line('M-29-8Q-25 0 0 0T29-8', 'gold', 3) + gem(0, -16, .8, 'red'));
    }
    let body;
    switch (key) {
      case 'sword':
        body = blade(false) + glint(45, 14) + glint(54, 20, .45);
        break;
      case 'fight':
        body = group('translate(64 0) scale(-1 1)', blade(true)) + blade(false) + glint(38, 32, 1.3);
        break;
      case 'robe':
        body = pair(p('M26 7L13 12 2 37Q6 43 15 45L22 24Z', 'silk', ink) +
          p('M5 30L17 37 14 45Q7 43 2 37Z', 'sea', trim) + line('M5 35L14 40M13 18L9 29', '#f5cdff')) +
          p('M23 5H41L47 11 41 31 51 56Q32 64 13 56L23 31 17 11Z', 'sea', ink) +
          p('M24 6H40L32 21Z', ink, trim) + p('M23 5L36 22 32 27 19 9Z', 'ice', trim) +
          p('M41 5L45 9 28 33 21 56 15 54 23 29Z', 'ice', trim) +
          p('M23 27Q32 30 41 27L42 34H22Z', 'gold', ink) +
          p('M34 33Q46 37 57 30Q54 42 38 40L44 52 38 49Z', 'red', trim, .8) +
          gem(34, 31, 1.2) + line('M16 54Q32 61 48 54M27 55Q24 47 31 44C37 42 33 51 30 48M17 15L22 20', trim, 1.4);
        break;
      case 'jade':
        body = line('M32 16C12-1 52-1 32 16M32 43V54', '#c92e36', 3) +
          p('M29 50H35L39 60 33 58 31 62 25 60Z', 'red', '#782536') +
          dot(32, 29, 17, 'none', ink, 15) + dot(32, 29, 17, 'none', 'gold', 13) +
          dot(32, 29, 17, 'none', 'jade', 10) +
          line('M13 29A19 19 0 0 1 25 11M40 47Q50 43 51 33', light, 1.7) +
          pair(line('M16 34C22 33 19 42 14 38Q10 35 11 30L8 27M19 41Q24 38 26 44', trim, 1.5)) +
          gem(32, 12, 1.5, 'red') + dot(32, 49, 3, 'gold', ink) + glint(18, 16);
        break;
      case 'stone': {
        const crystal = p('M0-48L11-33 9-6 0 0-10-7-12-32Z', 'jade', '#0b5062') +
          p('M0-47L4-29-6-32Z', '#edffeb') + p('M0-47L10-33 4-29Z', '#9effdd') +
          p('M4-29L10-33 8-7 2-3Z', '#168e95') + p('M-11-32L-6-32-4-5-9-8Z', '#78ebd8') +
          line('M-11-32H-6L4-29 10-33M-6-32L-5-14', light, 1.2);
        body = group('translate(32 55) rotate(-39) scale(.8)', crystal) +
          group('translate(33 57) rotate(34) scale(.91)', crystal) +
          group('translate(29 56) rotate(5) scale(1.1)', crystal) +
          p('M7 48L19 52 15 44 30 54 43 44 40 51 56 46 48 56 30 60 14 56Z', 'gold', ink) +
          gem(30, 55, .92) + glint(26, 19) + glint(53, 23, .72);
        break;
      }
      case 'pill':
        body = p('M25 5Q32 2 39 5L37 15H27Z', 'red', ink) +
          p('M25 14H39V23C39 28 53 29 53 44Q53 56 42 58H22Q11 56 11 44C11 29 25 28 25 23Z', 'ice', ink) +
          p('M14 39Q23 34 32 38T50 39Q54 57 32 56T14 39Z', 'silk') +
          dot(25, 45, 6, 'pearl', trim) + dot(38, 48, 5, 'pearl', trim) + dot(37, 35, 3, 'pearl') +
          p('M22 11H42V17H22ZM19 54Q32 57 45 54L43 59H21Z', 'gold', ink) +
          p('M24 19L40 21V25L24 23ZM40 22Q51 15 57 22L50 23 54 32Z', 'red', '#92333a') +
          gem(40, 22, .86) + line('M16 40Q17 34 24 31M26 13H33', light, 2.5) + glint(49, 39, .75);
        break;
      case 'book':
        body = group('rotate(-12 32 32)',
          p('M10 11H54V57H13Q9 56 9 51Z', 'sea', ink) +
          p('M12 47H52V55H13Q7 53 12 47Z', '#ffe6aa', '#a05e39') +
          line('M15 52H51M27 50H51', '#ce9956', .8) +
          p('M36 51H45V62L40 58 36 62Z', 'red', ink) +
          p('M10 8Q10 5 15 5H54V47H14Q10 47 10 51Z', 'sea', ink) +
          line('M17 6V46M21 9H50V43H21', trim) +
          line('M10 13H18V21H10M10 30H18V38H10', '#fff2be', 2.4) +
          p('M39 9H50V32H39Z', 'gold', '#813f28') +
          line('M42 14H47M44 12V19L47 17M42 24L45 21 47 25 43 28', '#58293a', 1.5) +
          line('M21 37Q25 39 28 34C32 25 39 37 32 36M27 41Q34 38 45 39') + gem(29, 21, 1.35));
        break;
      case 'lotus': {
        const petal = p('M0 0Q-21-12 0-38Q21-12 0 0Z', 'jade', '#134e61') +
          p('M0-36Q-14-15-1-4Q-7-19 0-36Z', '#ccffdf') +
          line('M0-34Q10-18 5-11', light, 1.2) + line('M0-27V-5', '#efffb7', .85);
        body = pair(group('translate(32 48) rotate(-39)', petal)) +
          group('translate(32 49) scale(1.18)', petal) +
          pair(group('translate(32 51) rotate(-68) scale(.9 .86)', petal)) +
          pair(group('translate(32 51) rotate(-27) scale(.76 .7)', petal)) +
          p('M9 47Q22 55 32 46Q42 55 55 47Q48 58 32 58T9 47Z', 'gold', ink) +
          dot(32, 45, 7, 'pearl', trim, 2) + glint(30, 42) + glint(48, 12, .7) + glint(9, 28, .55);
        break;
      }
      case 'cave':
        body = p('M10 58L14 52H50L54 58Z', 'gold', ink) +
          p('M16 53L23 16H41L48 53Z', 'red', ink) +
          p('M27 54V47A5 5 0 0 1 37 47V54Z', ink, trim) +
          pair(line('M21 52L27 18', trim, 2.5) + line('M29 34V30M30 22V18', light, 2)) +
          roof(39, .94, 'sea') + roof(28, .78, 'sea') + roof(17, .62, 'sea') +
          dot(32, 4, 2.5, 'pearl') + glint(13, 24, .7);
        break;
      case 'sect':
        body = p('M8 29H56V52H8Z', 'red', ink) +
          p('M13 36H51V49H13Z', ink, trim) +
          pair(p('M8 32H13V51H8ZM20 30H25V51H20Z', 'gold', '#803725') +
            line('M16 38V46M18 38V46M28 36V49', '#ffad55', 1.6)) +
          roof(32, 1, 'jade') + roof(21, .78, 'sea') +
          p('M23 28H41V36H23Z', 'sea', trim) + gem(32, 32, .82, 'red') +
          p('M7 51H57L61 56H3ZM24 51H40L48 60H16Z', 'ice', ink) +
          line('M23 54H41M20 57H44', '#425e83', 1.6) +
          pair(dot(6, 37, 3.6, 'red', trim) + line('M6 41V44'));
        break;
      case 'portal':
        body = dot(32, 31, 25, 'sea', ink, 2) + dot(32, 31, 23, 'none', 'gold', 2) +
          dot(32, 31, 19, 'void', '#95fbff', 1.6) +
          line('M16 29C18 11 49 13 45 33S14 45 24 28Q29 20 37 26M35 30Q29 39 28 31', '#b0faff', 1.6) +
          [0,45,90,135,180,225,270,315].map(a => group(`rotate(${a} 32 31)`, gem(32, 7, a % 90 ? .76 : 1.15, 'silk'))).join('') +
          pair(p('M8 54L5 43 15 48 22 55Z', 'sea', trim)) +
          p('M21 50H43L55 60H9Z', 'silk', ink) + line('M20 53H44M16 56H48M11 59H53') + glint(31, 30, 1.5);
        break;
      case 'bag':
        body = line('M16 27C6-4 58-4 48 27', '#633035', 6) + line('M16 27C6-4 58-4 48 27', 'gold', 3) +
          p('M19 24L13 12 25 14 32 9 40 14 51 12 45 24C65 46 57 59 32 59S-1 46 19 24Z', 'red', ink, 1.7) +
          p('M19 25Q32 32 45 25L51 35Q45 48 32 49Q19 48 13 35Z', 'sea', trim, 1.5) +
          pair(line('M12 42Q18 53 29 54M18 16L25 23M22 32L26 37', trim, 1.4)) +
          line('M17 22Q31 27 47 22', 'gold', 4) +
          line('M32 24C48 17 51 34 32 27C13 34 16 17 32 24V34', trim, 2) +
          dot(32, 40, 8, 'gold', ink) + gem(32, 40, 1.45) + glint(27, 35, .65);
        break;
      default: return '';
    }
    const defs = Array.from(used, name => {
      const radial = name === 'pearl' || name === 'void';
      const tag = radial ? 'radialGradient' : 'linearGradient';
      const axis = radial ? 'cx="44%" cy="40%" r="59%"' : 'x2="35%" y2="100%"';
      const stops = palette[name].split(' ').map((c, i) => `<stop offset="${i / 3}" stop-color="#${c}"/>`).join('');
      return `<${tag} id="${prefix}${name}" ${axis}>${stops}</${tag}>`;
    }).join('');
    return `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64" aria-hidden="true" stroke-linecap="round" stroke-linejoin="round"><defs>${defs}</defs>${body}</svg>`;
  };
})();
// Only fixed catalogue icons share geometry; player input never enters SVG markup.
const art=(()=>{
  const icons=new Map();
  return key=>{
    if(!icons.has(key)){
      const source=drawItem(key);if(!source)return '';
      const name='glyph-'+icons.size;
      let bank=document.getElementById('iconBank');
      if(!bank){bank=document.createElementNS('http://www.w3.org/2000/svg','svg');bank.id='iconBank';bank.setAttribute('aria-hidden','true');bank.style.cssText='position:absolute;width:0;height:0;overflow:hidden';document.body.append(bank);}
      bank.insertAdjacentHTML('beforeend',`<symbol id="${name}" viewBox="0 0 64 64">${source}</symbol>`);
      icons.set(key,`<svg viewBox="0 0 64 64" aria-hidden="true"><use href="#${name}"/></svg>`);
    }
    return icons.get(key);
  };
})();