function pavilion(id, level) {
  const k = Math.max(0, Math.min(10, id | 0)), n = Math.max(1, Math.min(7, level | 0));
  const uid = 'pv' + (pavilion.serial = (pavilion.serial || 0) + 1) + '-';
  const ink = '#142739', gold = '#ffda85', light = '#fff6c6', mint = '#91ffde';
  const colors = {
    tile: ['#91f4c1','#19958c','#144759'], stone: ['#65818a','#334559','#172538'],
    wall: ['#264459','#116166','#122d42'], brass: ['#fff6b7','#efb955','#a45625'],
    lamp: ['#ff872d','#fff29a','#ff5620'], pool: ['#12476b','#12baba','#92ffe2'],
    gem: ['#fcffff','#69ecff','#7651db'], fire: ['#ff3630','#ff9b20','#fffac0'],
    pink: ['#fff4e3','#ff8fc5','#b32e64'], leaf: ['#bff89c','#4cbd74','#126451'],
    halo: ['#fff8a9','#ffae26'], aura: ['#c8fff9','#35ffe4']
  };
  const many = (count, fn) => Array.from({length:count}, (_,i) => fn(i)).join('');
  const defs = Object.entries(colors).map(([name,c]) => {
    const radial = c.length === 2, tag = radial ? 'radialGradient' : 'linearGradient';
    return `<${tag} id="${uid+name}" ${radial ? '' : 'x2="0" y2="1"'}>` +
      many(c.length,i => `<stop offset="${i/(c.length-1)}" stop-color="${c[i]}" stop-opacity="${radial && i ? 0 : 1}"/>`) + `</${tag}>`;
  }).join('');
  const paint = c => colors[c] ? `url(#${uid+c})` : c;
  const shape = (tag, attrs, f, s, w) => `<${tag} ${attrs} fill="${paint(f)}" stroke="${paint(s)}" stroke-width="${w}"/>`;
  const p = (d,f='none',s=ink,w=1.4) => shape('path',`d="${d}"`,f,s,w);
  const e = (x,y,a,b,f,s='none',w=1) => shape('ellipse',`cx="${x}" cy="${y}" rx="${a}" ry="${b}"`,f,s,w);
  const r = (x,y,a,b,f,s=ink,w=1) => shape('rect',`x="${x}" y="${y}" width="${a}" height="${b}" rx="1"`,f,s,w);
  const g = (x,y,content,s=1,t=s) => `<g transform="translate(${x} ${y}) scale(${s} ${t})">${content}</g>`;
  const pair = (x,y,d,content,s=1) => g(x-d,y,content,s)+g(x+d,y,content,-s,s);
  const star = (x,y,s=1,c=light) => g(x,y,p('M0 -6L1 -1L4 0L1 1L0 6L-1 1L-4 0L-1 -1Z',c,'none'),s);
  const lamp = p('M0 0V15','none',gold)+e(0,9,15,15,'halo')+r(-4,4,8,10,'lamp','#a34328')+p('M-3 4H3M-3 14H3M0 15v3','none',gold,1.6);
  const spire = p('M-5 0L0 -15L5 0Z','brass')+e(0,-5,4,2,'brass',ink)+e(0,-13,2,2,light,gold);
  const roof = (x,y,width,h=26) => g(x,y,
    p('M-53 -7Q-47 2 -35 5Q0 11 35 5Q47 2 53 -7Q0 2 -53 -7Z','wall')+
    p('M-52 -8Q-20 -6 -5 -25H5Q20 -6 52 -8Q36 3 0 2Q-36 3 -52 -8Z','tile')+
    pair(0,0,0,many(5,i=>p(`M${-3-i} ${-23+i} Q${-6-3*i} -9 ${-7-i*8} ${1-i*i*.34}`,'none','#86dabb',.9))+
      p('M0 -25Q-4 -26 -9 -29Q-8 -24 -5 -23Q-25 -4 -52 -10','none',gold,2)+
      p('M0 2Q-51 2 -54 -12Q-58 -3 -46 0Q-27 7 0 6','brass',ink,1)+
      p('M0 2Q-51 2 -54 -12','none',light,1.5))+
    p('M0 -3L6 2L0 9L-6 2Z','brass')+e(0,2,2,2,mint)+
    (n>=3 ? pair(0,-15,26,p('M-8 3Q-1 6 4 -3Q5 6 11 7','none',gold,2)) : ''),width/110,h/26);
  const hall = (x,y,width,height,cap=true) => g(x,y,
    r(-38,-32,76,32,'wall')+r(-42,-4,84,6,'stone',gold)+
    pair(0,0,0,r(-34,-26,18,18,'lamp',gold)+p('M-28 -26V-8M-22 -26V-8M-34 -20H-16M-34 -14H-16','none',ink,1.6)+
      many(2,i=>g(-38+i*25,0,r(-2,-32,5,29,'brass')+r(-4,-8,9,5,'brass'))))+
    r(-10,-25,20,22,ink,gold)+p('M0 -24V-3M-6 -15L0 -21L6 -15L0 -9Z','none',gold)+e(0,-15,2,2,mint)+
    roof(0,-32,110)+(cap ? g(0,-56,spire) : '')+pair(0,-29,44,lamp,.88),width/110,height/71);
  const rock = p('M-12 0L-8 -10L0 -15L8 -11L13 -1L4 3Z','stone')+p('M-10 -5L0 -15L7 -11L-2 -9Z','#96b0ae','none');
  const crystal = p('M-6 -4L-7 -22L0 -33L7 -22L5 -4L0 0Z','gem',ink)+p('M0 0V-18L-7 -22M0 -18L7 -22L0 -33','none',light,1.1)+p('M0 -18L-7 -22L0 -33Z','#efffff','none');
  const plant = p('M0 0Q-11 -1 -13 -12Q-4 -12 0 -4Q4 -12 13 -12Q11 -1 0 0Z','leaf')+p('M0 0Q-7 -10 0 -18Q7 -10 0 0Z','leaf');
  const lotus = plant+g(0,-7,p('M0 0Q-14 0 -16 -14L-8 -11L-10 -20L-4 -16L0 -26L5 -16L11 -20L8 -10L16 -14Q12 1 0 0Z','pink','#843354')+p('M0 0Q-15 -9 0 -20Q15 -9 0 0Z','pink',light)+e(0,-4,5,3,'brass')+star(0,-6));
  const stairs = many(3,i=>r(-13-i*3,88+i*4,26+i*6,5,'stone',gold,.85));
  let art = e(80,98,61,11,'#12203255')+p('M16 79L38 68H122L144 79L139 93L111 103H49L21 93Z','stone')+
    p('M21 88L50 99H110L139 88','none','#c38a46',2)+p('M15 80L43 62H117L145 80L117 94H43Z','wall',gold,1.7);
  if(n>=4) art+=pair(80,79,52,g(0,0,rock)+g(0,-7,plant)+g(-6,-3,plant,.7));
  if(n>=5) art+=pair(80,75,54,r(-2,-43,4,43,'brass')+g(0,-41,spire,.65)+p('M1 -39H13V-13L7 -19L1 -13Z','tile',gold)+star(7,-29));
  switch(k) {
    case 0:
      if(n>=3) art+=pair(80,81,43,hall(0,0,65,48));
      if(n>=5) art+=hall(80,57,83,53);
      art+=hall(80,88,105+4*n,68+n)+stairs;
      break;
    case 1:
      art+=hall(80,54,61,46);
      for(let j=0;j<3;j++) {
        const a=33+11*j;
        art+=g(80,56+j*16,r(-a,-4,a*2,11,'stone',gold)+e(0,-3,a,8,'#805537',mint)+
          many(4+j,i=>g(-a+10+i*(2*a-20)/(3+j),-3+(i%2)*4,(n>2 && i===1 ? lotus : plant),.68+n*.035)));
      }
      break;
    case 2:
      art+=e(80,74,57,23,ink,gold)+g(80,73,many(3,i=>e(0,0,50-i*6,50-i*6,'none',i===1?gold:mint,2))+
        p('M0 -42L36 21H-36ZM0 42L36 -21H-36Z','none',mint,2)+many(12,i=>`<g transform="rotate(${30*i})">${star(0,45,1,gold)}</g>`),1,.43);
      art+=pair(80,72,45,g(0,0,crystal,.7)+g(0,-20,star(0,0)))+e(80,45,45,45,'aura')+
        e(80,42,20+n,20+n,'none',gold,1.6)+g(80,65,crystal,1.28)+star(82,27,1.4);
      break;
    case 3:
      art+=hall(98,62,65,52)+g(52,66,rock,2.4)+g(68,63,rock,1.6)+e(80,78,53,17,'pool',gold,2)+
        p('M43 46Q53 55 50 75Q62 81 72 74Q61 65 61 46Z','pool',mint)+p('M49 49Q56 60 55 72M57 50Q58 67 64 72','none','#edffff',2)+
        e(60,75,18,4,'none',light)+e(94,83,14,3,'none',mint)+g(114,81,lotus,.72)+g(50,88,rock,.86);
      break;
    case 4:
      art+=hall(67,81,88,68)+g(103,89,e(0,-20,34,36,'aura')+pair(0,0,12,r(-3,-12,6,13,'brass')+e(-7,-21,6,6,'none',gold,3))+
        e(0,-17,19,14,'tile',gold,2)+r(-20,-32,40,7,'brass')+e(0,-32,17,4,mint,light)+star(0,-16,1.5,gold)+
        p('M-6 -35Q-14 -42 -5 -48T-6 -61M5 -35Q13 -42 5 -49','none',mint,3));
      break;
    case 5:
      art+=r(98,28,19,48,'stone',gold)+r(95,24,25,7,'brass')+p('M99 24Q92 16 104 7L104 15L113 4Q122 21 113 24Z','fire')+
        hall(68,84,99,73)+g(95,90,p('M-26 0V-23L-15 -38H15L26 -23V0Z','stone',gold)+r(-18,-26,36,26,ink,'#ff923f',2)+e(0,-11,34,34,'halo')+
        p('M-13 0Q-20 -8 -9 -19L-8 -10Q2 -18 -2 -34Q9 -26 7 -13L14 -20Q20 -8 12 0Z','fire','#ff6924')+r(-25,-3,50,5,'brass'));
      break;
    case 6:
      for(let j=0;j<3+(n>=4);j++) art+=hall(80,88-j*(n>=4?17:22),108-j*17,44-j*2,j===(n>=4?3:2));
      art+=stairs;
      break;
    case 7: {
      const deer = e(-4,-11,13,8,'brass')+pair(0,0,9,r(-2,-10,4,11,'brass'))+p('M4 -13L7 -26L0 -34L11 -30L21 -35L18 -25L20 -19L13 -15L10 -8','brass')+e(13,-23,2,2,ink)+e(-8,-13,2,2,light);
      art+=hall(66,71,86,61)+g(97,85,deer,1.12)+g(59,87,deer,-.8,.8)+pair(80,94,0,p('M-55 -20L-36 -4H-13M-55 -28L-36 -12H-13','none','#d79650',4)+many(3,i=>g(-55+20*i,-Math.max(0,15-15*i),r(-3,-18,6,20,'brass')+e(0,-18,4,3,gold))));
      break;
    }
    case 8:
      art+=g(80,80,rock,3.9)+pair(80,80,36,g(0,0,rock,1.6)+g(-1,-9,crystal,1.28))+g(80,47,crystal,1.15)+
        p('M55 87L61 57H99L105 87Z',ink,gold,4)+roof(80,56,68,15)+pair(80,55,21,lamp)+g(80,88,crystal,.7)+star(81,15);
      break;
    case 9:
      art+=e(80,77,52,15,'leaf',gold)+e(80,45,48,44,'halo')+pair(80,78,35,g(0,0,lotus,1.15))+g(80,77,lotus,1.65+n*.06)+pair(80,90,17,lotus,.87);
      break;
    case 10:
      art+=p('M49 89L61 37H99L111 89Z','stone',gold,2)+pair(80,87,22,r(-3,-40,6,41,'brass'))+roof(80,46,92,22)+g(80,27,spire)+pair(80,46,36,lamp)+
        p('M80 51L100 58Q100 79 80 90Q60 79 60 58Z','tile',gold,3)+star(80,69,2.5,mint)+stairs;
  }
  if(n>=2) art+=pair(80,92,48,r(-4,-13,8,14,'stone',gold)+g(0,-28,lamp)+roof(0,-27,24,8));
  if(n>=3) art+=pair(80,97,30,star(0,0,1,mint));
  if(n>=6) art+=pair(80,88,60,g(0,0,crystal,.84)+star(0,-28));
  if(n===7) art=e(80,50,49,46,'aura')+e(80,50,45,44,'none',gold,1.7)+pair(80,25,44,star(0,0,1.4,gold))+art;
  art+=many(n-1,i=>star(30+(i%2)*100+(i%3)*4,51-6*i,.65+i*.09));
  const scale=.76+.034*n;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 110" width="120" height="83" stroke-linejoin="round" stroke-linecap="round"><defs>${defs}</defs>${g(80*(1-scale),105*(1-scale),art,scale)}</svg>`;
}