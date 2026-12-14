'use strict';

globalThis.bossArt = (() => {
  let serial = 0;
  // Outline, shadow, coat, rim, spirit, filigree
  const colors = [
    '111937 253869 6488c1 e2f7ff 73edff f6d391',
    '400f29 8e1232 e94520 ffb437 fff265 ffe3a1',
    '122452 2452a1 59bedd ecffff 77ffff b4cfff',
    '291c23 563735 94634a e3b883 ff942e ffde85',
    '102e32 22413a 3b8862 bbee8c 80ffbf ffca72',
    '290e21 5a1826 b32920 fc7434 ffcd37 ffac54',
    '130e32 25184b 513779 a693df 74ffde eac1ff',
    '17274b 425783 99c7eb ffffff 35e7ff e0faff',
    '061f39 083c62 088eaa 64f4d5 80ffe7 ffd369',
    '15162d 29304c 617291 d8ebff ffa52d ffe19a',
    '200c20 440e2d 971231 f24643 ff445d f2b38a',
    '160d37 381e71 8048d1 d7a4ff ffff6a ffd788'
  ];
  return function bossArt(id) {
    id = +id;
    if (!Number.isInteger(id) || !colors[id]) id = 0;
    const key = `daoBoss${++serial}-`, url = s => `url(#${key}${s})`;
    const [ink, low, mid, rim, fire, gold] = colors[id].split(' ').map(c => '#'+c);
    const white = '#fffef0', coat = url('coat'), edge = url('edge'), metal = url('metal'), dark = url('dark');
    const repeat = (n, fn) => Array.from({length:n}, (_, i) => fn(i)).join('');
    const grad = (name, stops, radial=false) => {
      const tag = radial ? 'radialGradient' : 'linearGradient';
      return `<${tag} id="${key+name}" ${radial ? '' : 'x2="24%" y2="100%"'}>${stops.map((c,i)=>`<stop offset="${i/(stops.length-1)}" stop-color="${c}"/>`).join('')}</${tag}>`;
    };
    const defs = grad('coat',[rim,mid,low,ink])+grad('edge',[white,rim,mid])+grad('dark',[mid,low,ink])+grad('metal',[white,gold,'#ad6133',gold])+grad('gem',[white,fire,low],true)+
      `<radialGradient id="${key}aura"><stop stop-color="${fire}"/><stop offset="1" stop-color="${fire}" stop-opacity="0"/></radialGradient>`;
    const p = (d, f=coat, s=ink, w=2) => `<path d="${d}" fill="${f}" stroke="${s}" stroke-width="${w}"/>`;
    const line = (d,c=fire,w=1.5) => p(d,'none',c,w);
    const flat = (d,c) => p(d,c,'none');
    const g = (x,y,a,k,body) => `<g transform="translate(${x} ${y}) rotate(${a}) scale(${k})">${body}</g>`;
    const dot = (x,y,r,c) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
    const glow = (x,y,r) => dot(x,y,r,url('aura'));
    const orb = (x,y,r) => glow(x,y,r*2.4)+dot(x,y,r+3,ink)+dot(x,y,r+2,metal)+dot(x,y,r,url('gem'))+dot(x-r*.3,y-r*.4,r*.22,white);
    const star = (x,y,r) => g(x,y,0,r/10,glow(0,0,16)+flat('M0-12 2-2 8 0 2 2 0 12-2 2-8 0-2-2Z',white));
    // Swept quill and mineral facets, rooted at the origin
    const quill = (x,y,a,k,f=coat) => g(x,y,a,k,
      p('M-5 6Q-9-24 28-29L22-21Q55-30 85-57Q63-10 31-5L40-2Q10 10-5 6Z',f)+
      flat('M0 2Q49-17 79-50Q52-14 0 2',rim)+line('M23-9 34-21M35-14 54-17',mid,1));
    const shard = (x,y,a,k,f=edge) => g(x,y,a,k,p('M-14-7-10-38 4-67 15-27 11 1-3 9Z',f)+flat('M4-64 2-18 11 0-3 7-7-13Z',mid)+line('M-11-36-7-13 2-18 13-26M-7-13 3-60',rim));
    const horn = (x,y,a,k) => g(x,y,a,k,p('M-10 3Q-19-28 17-49L9-37Q39-51 49-77Q48-42 23-29L31-29Q9-17 10 6Z',metal)+line('M-11-11 11-6M-8-21 15-12M-1-30 20-21',low,3));
    const eye = (x,y,a,k) => g(x,y,a,k,flat('M-15-10-9 8 25-11 7-7Z',ink)+glow(0,0,19)+flat('M-10-4Q-8 10 12-6L0-2Z',fire)+dot(-4,0,2.6,white)+flat('M-15-14-4-7 22-15-5-4Z',rim));

    function head(dragon=false) {
      const cat = [3,6,7,10].includes(id), snout = cat ? 17 : 0;
      let crown = '';
      if (id===4 || id===8) crown = p('M58 36Q76 13 79-22L85-5Q102-13 104-40L111-18Q132-24 143-48Q143-14 110-7L96 4Q133 9 158-17Q148 15 87 15L77 40Z',metal);
      if (id===10 || id===11) crown = horn(77,31,16,1.26)+horn(48,29,-29,.92);
      if (id===2) crown = shard(52,29,-8,.88)+shard(77,24,31,1.12);
      const ear = cat ? 'M68 40Q65-4 97 8Q116 20 87 45Z' : 'M58 35 98-9Q99 24 81 47Z';
      return quill(69,45,-4,.82)+quill(86,61,29,.78)+quill(80,78,58,.63)+
        p(ear,dark)+flat(cat ? 'M77 32Q77 8 96 16L86 31Z':'M69 31 93 3 81 29Z',mid)+crown+
        g(snout,0,0,`${1-snout/80} 1`,
          p('M14 68 54 58 76 87 47 111 20 104 11 95 45 87Z',ink)+flat('M23 96Q52 74 61 89L44 103Z','#cf4561')+
          p('M13 94Q52 105 69 72L77 97 48 114 23 107Z',coat)+p('M17 99 19 85 25 98M32 100 38 88 39 98',white,ink,1)+
          p('M7 64 38 52 59 68 41 75 23 83 8 79Z',edge)+p('M16 80 22 97 28 78M31 77 36 87 40 73M45 72 53 83 56 67',white,ink,1.3)+
          p('M3 63 17 61 22 67 11 78 3 73Z',ink)+flat('M5 65 16 64 8 68Z',rim))+
        p(`M${snout+16} 62 34 44 31 34 49 30 68 17 92 35 119 28 99 55 116 55 87 80 94 93 64 87 49 68Z`,coat)+
        flat('M49 67 101 41 82 62 98 57 69 78Z',low)+line('M60 69 78 63 72 72 91 66',gold)+
        p('M28 40Q38 15 75 13L61 25 83 23 53 42Z',edge)+eye(47,46,-13,1)+
        (dragon ? line('M20 72C-22 88 5 148 49 126S132 112 148 149',gold,2)+line('M27 76Q-3 110 28 121',rim)+quill(63,89,96,.7,edge) : '')+
        (id===7 ? flat('M40 33 47 14 51 30 61 16 54 33ZM60 54 82 39 66 58 91 48 70 63Z',ink) : '')+
        (id===4 ? horn(38,29,-55,.83) : orb(42,30,4));
    }

    function leg(x,y,a,k,far=false) {
      const f = far ? dark : coat;
      return g(x,y,a,k,p('M-24 7Q-21-36 15-27Q49-19 29 31L9 54 1 91-29 89-19 50Z',f)+
        flat('M-14 27 3 46-20 77-7 46Z',low)+
        p('M-24 58-7 67 12 52 7 78-13 85-28 75Z',dark,gold,1.6)+
        p('M-8 64 0 72-10 81-18 72Z',edge)+
        (id===4 ? p('M-28 79-3 84 3 108-42 108Z',metal)+line('M-26 107-21 94',ink,3) :
          p('M-27 78Q-34 85-45 86Q-58 89-58 105Q-46 113-3 108Q8 100-2 82Z',f)+
          repeat(3,i=>g(-48+i*14,99+i%2*2,0,1,p('M-7-7Q5-15 9 4L-5 7Z',f)+p('M-1 0Q-13 0-16 12L-2 7Z',metal,ink,1)))));
    }
    function beast() {
      let crest='', tail='';
      if (id===0) crest=glow(117,81,102)+p('M165 15A73 73 0 1 0 185 138A68 68 0 0 1 165 15Z',edge,fire)+star(119,52,11);
      if (id===4) crest=repeat(5,i=>g(143+i*20,94+i*6,-28+i*13,1,p('M-10 5Q-27-50 16-66L11-55Q47-51 42-19L32-28Q36 3-10 5Z',coat)+line('M-8 2 19-48M4-22 26-28',gold)+orb(18,-38,4)));
      if (id===10) crest=p('M119 137Q178 31 324 10L267 58 348 49Q292 91 287 141Q258 88 216 140L195 119 153 164Z',dark)+flat('M162 108Q207 54 300 21L220 78 320 59 225 91 276 121 208 101Z',mid)+line('M136 127Q190 43 316 14',fire,3);
      if (id===6) crest=repeat(3,i=>g(115+i*58,146,0,1,p('M0 0C-48-58 82-62 33-132Q82-95 58-67L86-88Q92-54 0 0',dark,mid)+line('M9-10C-9-55 81-67 47-116')));
      if (id===0 || id===6 || id===4) tail=repeat(3,i=>g(282,167,i*16-16,1-i*.08,p('M-14 15C90 26 22-69 90-99L81-77 102-85Q90-47 103-22Q113 36 3 46Z')+flat('M8 27Q86 21 69-41L80-26 92-70Q80 10 98-15Q92 24 8 27',edge)));
      else tail=line('M278 164C413 192 392 6 317 42Q283 56 317 81',ink,23)+line('M278 164C413 192 392 6 317 42Q283 56 317 81',mid,16)+line('M309 166C395 163 394 22 325 36',rim,3)+
        (id===7 ? line('M374 120l-18-6M378 97l-16-2M376 72l-16 5M363 51l-14 11',ink,9) : quill(311,67,70,.74,edge));
      let mane=repeat(7,i=>quill(103+Math.sin(i*.53)*60,104+16*i,-28+22*i,i===0?.88:.7, i%2?coat:edge));
      if(id===3 || id===7) mane=repeat(10,i=>shard(119+Math.sin(i*.35)*58,100+11*i,-13+20*i,(id===3?1.25:.88)-i*.036,id===3?coat:edge));
      const marks = id===7 ? repeat(6,i=>g(180+i*22,115+Math.sin(i)*6,-9,1,flat('M0 0 17 2 3 26 9 22-5 61 0 33-8 38Z',ink))) :
        id===3 ? repeat(5,i=>shard(166+29*i,136,12+i*8,1.24-i*.04,coat)) :
        repeat(4,i=>quill(181+i*24,143+4*i,8,.68,dark));
      return crest+tail+leg(250,182,19,.94,true)+leg(158,179,-20,.93,true)+
        p('M82 123Q117 71 200 108C252 135 295 73 333 136Q357 163 327 197L310 228 278 215Q248 184 196 218L156 241 98 217 75 183Z')+
        flat('M135 159Q200 205 296 162L259 190 216 192 226 197 165 219Z',low)+marks+
        leg(298,184,-20,1.03)+quill(271,176,33,.65)+
        leg(122,184,21,1.05)+mane+
        p('M123 115 184 151 177 189 135 238 94 213 76 164Z',dark,gold)+
        line('M101 199 134 224 167 185 157 150M96 201 135 232 173 188',gold,2)+
        orb(143,182,15)+g(12,86,0,1.12,head());
    }

    function bird() {
      const phoenix=id===1;
      const wing = repeat(9,i=>quill(169+i*7,136+i*4,-12+i*6,1.65-i*.013,i%2 ? coat : edge))+
        p('M118 148Q142 74 234 60L207 87 267 70 240 101 282 102 197 169Z',coat,gold)+
        repeat(6,i=>quill(151+i*14,142+i*3,-14+i*8,.85,dark));
      const train = repeat(5,i=>g(190,186,18+i*8,1-i*.057,
        phoenix ? p('M0 0Q63-39 129-21L116-35Q155-18 200-56Q175-4 140-1L160 7Q90 1 25 33Z')+line('M32 12Q69-7 131-9T190-42',fire,3)+orb(117,-10,6) :
        quill(10,22,22,1.8,edge)+line('M122-12 135 10M132-17 145 3',low,7)));
      const talon = g(0,0,0,.72,p('M0 0 18 47-7 64-44 42-23 14Z',metal)+repeat(3,i=>g(-40+i*23,42+i*5,14*i,1,p('M8 0Q-46-22-43 28Q-32 10-6 23Z',metal))));
      return g(55,-29,14,.73,wing)+train+g(146,204,15,.86,talon)+
        p('M73 121Q103 76 157 99L252 161 224 224 164 237 150 223 151 239Q66 211 73 121Z')+
        g(199,212,-12,1.13,talon)+wing+
        repeat(5,i=>quill(104,119+i*14,29+i*10,.81,edge))+
        p('M38 136Q59 77 122 91L166 83 133 111 149 117 117 135 127 144 86 169Z',edge)+
        p('M54 128Q2 134 14 181Q24 156 55 163L74 146Z',metal)+flat('M33 145 47 138 43 146Z',ink)+
        repeat(3,i=>quill(56+i*17,112,-11+i*13,.99,phoenix?coat:metal))+
        eye(69,123,-8,1.2)+orb(145,165,13)+star(151,159,7);
    }

    function dragon() {
      const ice=id===2, sea=id===8;
      const curl = 'M108 116C172 38 279 120 194 185S193 307 294 257S368 104 302 92';
      const fin = (x,y,a,k) => ice ? shard(x,y,a,k) : quill(x,y,a-34,k,sea?edge:metal);
      let sky = '';
      if(id===11) sky=repeat(3,i=>g(248,154,i*71-65,.91,
        flat('M0 0 64-85 54-48 136-131 79-45 83-72Z',fire)+line('M0 0 69-65 60-54 126-119',white,2)));
      if(sea) sky=repeat(3,i=>g(323+i*20,85,i*16-15,1,line('M0 0Q-51-57 0-68C21-72 21-41 4-47Q-4-54 7-55',rim,3)));
      const spine=repeat(7,i=>fin(125+Math.sin(i*.23)*119,96+5*i*i*.32,-25+i*18,.95-i*.047));
      const bands=repeat(10,i=>g(193+Math.cos(2.9-i*.255)*65,222+Math.sin(2.9-i*.255)*66,76-i*15,.79,
        p('M-21-13 0-2 19-14 19 8 0 18-20 7Z',coat,low,1)));
      const claw = p('M0 2 53 5 80 41 67 52 44 29 3 38Z')+orb(48,15,8)+
        repeat(3,i=>g(67+i*9,41,-25+i*26,.65,p('M0 0Q-5 25-28 30Q-16 13-15 0Z',metal)));
      return sky+spine+repeat(5,i=>fin(326+i*8,129+i*18,23+i*17,.75-i*.043))+
        line(curl,ink,75)+line(curl,low,70)+line(curl,mid,59)+line(curl,low,45)+
        line('M127 116C232 60 262 147 176 209S251 317 327 229',rim,6)+
        repeat(7,i=>g(311+Math.sin(i*.44)*41,109+i*23,32+i*17,.95,quill(0,0,0,.52)))+
        bands+repeat(7,i=>g(187+Math.sin(i*.57)*38,85+i*20,-38+i*20,.92,
          p('M-27 0-14-17 6-21 35-6 20 20 4 9-24 17Z')+line('M-21-3 5-14 23-6',gold)))+
        (ice ? shard(314,99,-39,1.44)+shard(312,97,-16,1.22) : g(312,88,-130,.88,quill(0,0,0,1,edge)))+
        (ice ? '' : g(178,192,10,1,claw)+g(320,212,76,.83,claw))+
        g(23,61,-5,1.3,head(true))+
        orb(78,250,25)+star(67,240,11)+line('M46 236A35 35 0 0 0 110 265M110 262A35 35 0 0 0 82 215',gold);
    }

    function scorpion() {
      const leg = p('M0 0 49-29 68-21 100 50 87 74 79 40 50 0 5 26Z')+
        flat('M55-22 91 36 58-6 20 8Z',mid)+orb(56,-15,6)+p('M82 49 99 40 87 78Z',metal);
      const claw=p('M9-7 82-26 125 7 82 28 7 21Z',dark)+
        p('M7 0Q-18-19-83-1Q-74 43-12 52L-28 36 12 38Z')+
        p('M-20 9-43 21-42 11-64 12-59 24-77 12Q-84 35-40 48L-14 41Z',metal)+
        p('M18 14Q24-36-33-49L-24-37Q-89-49-106 2Q-73-14-64-1L-49-12-42 3-29-7-22 16Z')+
        line('M-93-9Q-49-39-14-13L-27-26-1-15',fire,3)+orb(2,4,15);
      return repeat(10,i=>g(264+Math.sin(i*.505)*88,137+Math.cos(i*.505)*90,-26*i,1-i*.022,
        p('M-30-21-1-31 32-15 40 8 29 29-6 23-43 32-29 8Z')+
        line('M-30 18-8 8 25 17 34 6',fire,3)+shard(-8,15,-18,.53,mid)))+
        p('M182 102Q112 84 146 29L151 50Q187 53 184 81Z',metal)+glow(148,42,32)+star(146,32,9)+
        g(96,137,12,.79,claw)+repeat(4,i=>g(245-i*29,199+i*6,-16+i*12,1.19-i*.06,leg))+
        p('M97 202Q127 134 216 157L295 180 264 218 170 246 104 228Z')+
        repeat(4,i=>g(263-i*28,188,8,1,p('M-27-13Q-3-70 41-24L21 13 6 42-11 0Z')+line('M-18-15 4-27 21-18 6 25',fire)))+
        p('M87 209 120 158 178 141 154 165 188 195 152 220 115 226Z')+eye(119,191,-12,1)+eye(146,178,-16,.65)+
        g(117,252,-11,.96,claw);
    }
    const body = [1,9].includes(id) ? bird() : [2,8,11].includes(id) ? dragon() : id===5 ? scorpion() : beast();
    const sparks = repeat(17,i=>star(21+(i*113+id*13)%356,18+(i*89+id*23)%279,2+i%5));
    // Allow room for the outermost quills, antlers and glowing tips.
    const frame = {
      0:[0,24,0,'1 .92'], 1:[2,4,0,.98], 2:[0,24,0,'1 .94'],
      4:[14,0,0,'.96 1'], 5:[0,0,0,'1 .96'], 8:[0,24,0,.94],
      9:[0,4,0,'1 .89'], 11:[0,43,0,'.94 .88']
    }[id];
    const figure = frame ? g(...frame,body) : body;
    return `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="320" viewBox="0 0 400 320" stroke-linejoin="round" stroke-linecap="round"><defs>${defs}</defs>${figure}${sparks}</svg>`;
  };
})();