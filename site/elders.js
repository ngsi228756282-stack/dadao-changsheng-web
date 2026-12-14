// All coordinates, including the costume motifs, are in portrait space.
(function (root) {
  let serial = 0;
  // hair, sheen, silk, silk light, lining, metal, iris
  const palettes = [
    ['#152034','#65748b','#172b46','#496886','#dde7ed','#c5d9e4','#68c6dc'],
    ['#8596a5','#fffff6','#225459','#57a79b','#f9edd0','#f1c171','#77dbc3'],
    ['#24192e','#705267','#326860','#8fceaa','#fff2d1','#ffcf76','#6cb790'],
    ['#572520','#e39046','#45222a','#983f2f','#d8a158','#ffc46a','#ffb323'],
    ['#30262a','#8a7770','#392e38','#855441','#b8482a','#e49c57','#feb451'],
    ['#38202a','#83504a','#833222','#f39c35','#ffdf84','#ffd478','#a9692d'],
    ['#180f29','#563249','#370f29','#ab1835','#241328','#efad70','#ff224b'],
    ['#484077','#c5bdf8','#1b1b45','#574697','#9db9eb','#ffe1a4','#9cfaff']
  ];

  root.elderPortrait = function elderPortrait(id) {
    const n = palettes[+id] instanceof Array ? +id : 0;
    const [blade,sage,herbal,lion,smith,monk,blood,star] = palettes.map((_,i)=>i===n);
    const lady = herbal || blood;
    const [dark,light,silk,shine,lining,gold,eye] = palettes[n];
    const [skin,shade,shadow] = lion ? ['#ffce80','#bf6031','#783323'] :
      smith || monk ? ['#edaa71','#b35c3d','#743533'] :
      blood || star ? ['#fff2e9','#d9a4ac','#915675'] : ['#ffdeb9','#e79978','#a45246'];
    const ink = '#281926', white = '#fff9e5';
    const prefix = `elder-${n}-${++serial}-`;
    const url = k=>`url(#${prefix}${k})`;
    const grad = (k,colors,x=1,y=1)=>`<linearGradient id="${prefix}${k}" x2="${x}" y2="${y}">${colors.map((c,i)=>`<stop offset="${i/(colors.length-1)}" stop-color="${c}"/>`).join('')}</linearGradient>`;
    const defs = grad('hair',[dark,light,dark,dark]) + grad('lock',[light,light,dark],.25,1) +
      grad('face',[shade,skin,skin,shade,shadow],.94,.45) + grad('silk',[shine,silk,silk,ink],.45,1) +
      grad('trim',[shadow,gold,white,gold,'#995531',gold],1,.18) + grad('gem',[white,eye,ink],.3,1) +
      grad('band',[shine,silk,shine,silk],1,.2);
    const hair=url('hair'), lock=url('lock'), cloth=url('silk'), metal=url('trim'), gem=url('gem');
    const p=(d,f='none',s='none',w=1,a=1)=>`<path d="${d}" fill="${f}" stroke="${s}" stroke-width="${w}" opacity="${a}"/>`;
    const line=(d,s=ink,w=1,a=1)=>p(d,'none',s,w,a);
    const dot=(x,y,r,f,s='none',w=1)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke="${s}" stroke-width="${w}"/>`;
    const group=(t,v)=>`<g transform="${t}">${v}</g>`;
    const flip=v=>group('translate(200 0) scale(-1 1)',v);
    const pair=v=>v+flip(v);
    const repeat=(count,fn)=>Array.from({length:count},(_,i)=>fn(i)).join('');
    const jewel=(x,y,r)=>group(`translate(${x} ${y}) scale(${r/10})`,
      p('M0 -13 9 0 0 13 -9 0Z',metal,ink,.8)+p('M0 -9 5 0 0 9 -5 0Z',gem)+line('M-3 0 0 -6 2 -2',white));
    const spark=(x,y,r)=>group(`translate(${x} ${y}) scale(${r})`,p('M0 -1Q.08 -.1 .7 0Q.08 .1 0 1Q-.08 .1 -.7 0Q-.08 -.1 0 -1',white));
    const flower=(x,y,r)=>group(`translate(${x} ${y}) scale(${r})`,repeat(6,i=>group(`rotate(${i*60})`,
      p('M0 0Q-10 -8 -3 -14L0 -12 3 -14Q10 -8 0 0',blood?'#cd123b':'#fff1dd',blood?ink:'#c37863',.65)+line('M0 -2V-9','#e99484',.7)))+dot(0,0,4,metal)+dot(0,0,2,eye));

    const sky = star ? dot(100,92,83,'none',gold,1.6)+dot(100,92,78,'none',gold,.55)+
      repeat(36,i=>group(`rotate(${i*10} 100 92)`,i%3 ? line('M100 10V14',gold):jewel(100,10,4))) : '';
    const mane = pair(p('M101 27Q52 11 39 62L21 49 29 83 9 99 27 97Q19 122 3 129L27 130 10 154 41 147 37 179 103 179Z',hair,ink,1.6)+
      p('M53 61Q33 84 21 91L39 87Q36 111 20 121Q47 116 52 101L35 142 76 122',lock)+
      p('M64 63Q52 27 23 28Q23 69 54 80Z',shade,ink,2)+p('M56 63Q45 40 31 37Q32 59 52 68L45 53',shadow));
    const bun = (x,y,r)=>group(`translate(${x} ${y}) scale(${r})`,dot(0,0,21,hair,ink,1.4)+
      line('M-15 11Q-18 -14 3 -19M-8 18Q-12 -10 10 -17M0 17Q-1 -5 16 -12',light,1.1)+
      p('M-23 10Q0 6 23 10L25 20H-25Z',metal,ink));
    const back = monk ? '' : lion ? mane :
      (blade||sage ? bun(100,23,1) : herbal ? bun(83,29,1.12)+bun(124,37,.88) : '')+
      pair(p('M101 24Q49 20 48 79T18 153L43 144Q31 175 13 182L102 191Z',hair,ink,1.4)+
        line('M54 74Q53 132 34 143M62 96Q57 149 31 165',light,1.3))+
      (smith ? p('M59 69Q24 58 7 36Q11 72 48 79L10 95 28 98 49 86Z',lining,ink) : '');

    const neck = p('M77 109L74 142 49 159 103 218 152 156 126 142 122 107Z',shade,ink,1.5)+
      p('M76 122L101 135 123 118 125 142 101 165 105 144 88 152 74 142',shadow)+
      p('M81 145L91 158 99 179 76 159Z',skin);
    const shoulder = pair(p('M101 186L66 132 47 146Q9 154 5 176L-5 230H102Z',cloth,ink,1.8)+
      p('M0 219L12 173 35 156 20 177 45 167 15 193Z',shine,'none',1,.55)+
      p('M11 230Q21 198 48 189L29 209 62 197 46 217 80 230',ink,'none',1,.55)+
      line('M5 193Q21 166 47 158M3 200Q25 174 37 172',gold,1.1,.85));
    const collar = p('M74 130Q77 147 121 192L96 218Q54 169 52 141Z',lining,ink,1.5)+
      p('M65 133Q78 162 113 195L98 212Q59 170 50 140Z',url('band'),ink)+
      line('M63 136Q70 157 110 199M54 140Q65 169 102 207',metal,2)+
      p('M126 127Q127 153 52 230H125Q149 172 148 141Z',lining,ink,1.6)+
      p('M135 131Q134 157 65 230H126Q150 175 154 144Z',url('band'),ink,1.4)+
      line('M138 135Q136 163 73 230M149 141Q146 180 116 230',metal,2.6)+
      line('M141 137Q139 168 81 230',gold,.8)+
      repeat(5,i=>group(`translate(${[144,139,132,123,112][i]} ${155+i*16}) rotate(${19+i*7})`,line('M0 -7L4 0 0 7 -4 0Z',gold,1.1)+dot(0,0,1.4,gold)));
    const fur = pair(p('M62 120L22 136 32 138 4 155 18 158 2 185 26 174 24 192 45 179 53 208 61 195 88 223 78 174Z',lock,ink,1.6)+
      p('M57 129L23 150 40 145 14 170 45 155 35 177 56 162 59 189 65 169 79 203 75 150',skin));
    const beads = pair(repeat(7,i=>{
      const t=i*.23, x=100-66*Math.cos(t), y=148+68*Math.sin(t);
      return dot(x,y,8,hair,ink,1.3)+dot(x-2,y-3,2,gold);
    }))+jewel(100,216,11);
    const apron = p('M12 171L40 147 113 230H69Z','#512e29',ink,2)+line('M16 171L74 230M37 152L104 230',gold,2)+
      group('translate(51 181) rotate(-42)',p('M-19 -12H19V12H-19Z','none',metal,5)+line('M0 -13V3',gold,4));
    const outfit = neck+shoulder+collar+(lion?fur:monk?beads:smith?apron:
      blade?pair(p('M9 166L49 133 68 193 36 171 9 177Z',url('band'),metal,2)+line('M14 168L46 143 60 178 41 159Z',gold))+jewel(49,162,8):
      herbal?flower(51,177,.93)+pair(line('M15 220Q46 216 39 183Q19 188 33 201Q29 191 39 183M26 218Q47 218 53 200Q37 201 26 218',gold,1.5)):
      pair(jewel(41,166,8)+line('M41 173Q43 200 72 220M41 173Q37 210 62 226',gold,1.3)));

    const ears = pair(p('M61 83Q43 71 50 99Q53 116 65 110Z',shade,ink,1.4)+line('M54 98Q49 78 60 91L56 95 60 101',shadow,1.6));
    const jaw = lady ? 'L139 106Q132 124 104 139Q100 141 96 139Q68 124 61 106' :
      smith||lion ? 'L147 114 129 138 109 145H91L71 138 53 114' : 'L141 111 126 130 108 141Q100 144 92 141L74 130 59 111';
    const face = ears+p(`M56 87Q49 29 100 26Q151 29 144 87${jaw}Z`,url('face'),ink,1.6)+
      pair(p('M56 77L65 62 65 86 71 97 65 103 77 122 63 108Z',shadow,'none',1,.4))+
      (monk ? p('M63 63Q68 32 104 31Q79 38 63 63',white,'none',1,.5)+repeat(6,i=>dot(90+(i%3)*10,44+Math.floor(i/3)*9,2,shadow)): '');
    const calm = herbal || sage || monk;
    const brow = calm ? 'M65 80Q74 70 91 79Q74 75 65 80' : 'M62 70L77 73 94 81 91 83 76 79Z';
    const glance = p('M65 82Q77 76 93 86L89 94 76 95Z',shadow,'none',1,.38)+
      (sage||monk ? line('M67 86Q76 92 89 87M70 92L81 94',ink,1.6) :
        p('M67 84Q81 81 90 90Q77 94 71 89Z',white)+dot(81,88,4,gem)+dot(81,88,2,ink)+dot(79.6,86.6,1.1,white)+
        p('M64 81L71 83Q83 80 91 91Q79 82 71 86L76 91Z',blood?'#640f28':ink)+
        line('M74 91Q80 93 86 91',shadow,.8))+
      p(brow,sage?white:dark,sage?'#8d7061':dark,lady?.5:1.7)+
      (lady ? line('M66 84L73 86M71 85L68 81',ink)+line('M70 97L74 94M75 97L79 94M80 97L83 95','#ce646d',1,.7):
        line('M66 88L62 90M68 92L75 96 83 96M89 81L93 85',shadow,1.1));
    const eyes = glance+flip(glance);
    const nose = lion ? p('M87 103Q100 99 113 103L100 113Z',ink)+line('M100 110V118',ink,2) :
      p('M103 85L104 100 109 106 100 110 95 107 102 104Z',shadow,'none',1,lady?.25:.55)+
      line('M93 106L97 107M103 107L107 106',shadow,lady?.85:1.6)+line('M99 96L97 103 100 103',white,1.15);
    const lips = lady ? p('M87 116L98 115 100 116 103 115 113 116Q101 128 87 116',blood?'#aa0f34':'#de6666')+
      line('M87 116Q100 120 113 116','#702038')+line('M98 120H102',white,.8) :
      line(calm?'M84 116Q100 124 116 116':'M84 119L98 117 116 119',ink,1.6)+line('M94 124L105 125',shadow,1.5);
    const age = lady ? '' : pair(line('M88 105L80 112 78 120M79 129L87 133M94 74L96 80',shadow,1.2,.75))+
      (sage||smith?line('M82 63Q100 67 117 63M86 68Q100 71 112 68',shadow):'');
    const beard = sage||blade||smith||lion ? group(`translate(100 125) scale(${lion?1.08:1} ${sage?1:blade?.62:.46}) translate(-100 -125)`,
      p('M60 99Q73 130 95 126L100 123 105 126Q131 129 140 99Q143 143 126 168L127 155Q122 190 95 207L100 184 86 195Q92 178 75 154L76 168Q57 145 60 99',lock,ink,1.6)+
      pair(line('M67 117Q73 138 88 147L81 132Q100 144 94 179M75 136Q90 158 92 169',dark,1.1,.68)+
        line('M70 120Q77 132 83 134M90 133Q101 148 96 166',light,2))+
      line('M101 131Q116 152 99 196',light,2)) : '';
    const moustache = sage || blade || smith ? pair(p('M100 112Q87 107 77 119Q63 142 53 137Q69 150 87 125L100 115Z',lock,ink,1.15)+line('M96 113Q86 113 79 122L70 134',light,1.4)) :
      lion ? pair(p('M76 113L88 119 85 132Z',white,ink)) : '';
    const patch = smith ? line('M54 63Q94 88 141 94',ink,7)+p('M108 81Q120 76 137 83L135 98Q116 111 108 94Z',dark,ink,2)+
      line('M112 85L133 86 131 96 122 99 113 94Z',gold)+dot(123,91,4,metal)+line('M65 68L72 79M79 94L86 109',shadow,2.4):'';
    const ornament = lady||lion||star ? pair(dot(54,107,4,metal,ink)+line('M54 109V129',gold,1.6)+jewel(54,130,7)+dot(54,141,2,gold)) : smith ? dot(53,108,6,'none',gold,2.5):'';

    const fringe = monk||lion ? '' : pair(p('M100 31Q65 14 51 55Q43 82 62 114L61 83 70 65 68 79Q91 64 100 49Z',hair,ink,1.35)+
      line('M95 37Q68 38 56 69L57 86M89 45L72 64M66 54L61 66',light,1.5)+
      p('M98 38Q87 67 75 71Q89 59 91 45',dark))+
      (herbal || blood || star ? pair(p('M61 60Q46 89 57 118T47 174Q65 157 63 134T61 60',lock,ink,1.15)+
        line('M58 76Q52 96 60 119Q67 146 54 161',light,1.25)):'')+
      (blade||smith? p('M98 33Q91 55 73 71L86 64 81 85Q104 59 107 39',hair,ink):'');
    const crown = monk ? dot(100,68,3,'#af3523') : lion ? pair(line('M71 56L86 70 80 54M62 101L76 105 66 110',dark,3))+p('M87 37L100 68 113 37 100 49Z',dark) :
      herbal ? flower(53,59,1.22)+flower(68,46,.77)+flower(142,64,.74)+
        line('M43 67L37 96 41 113M48 69L44 91',gold,1.6)+jewel(41,114,5)+jewel(44,92,4):
      smith ? p('M48 55Q83 26 147 48L145 67Q104 47 50 73Z',lining,ink,1.6)+line('M50 60Q97 36 143 54M52 68Q97 45 143 60',gold,1.4)+jewel(100,52,10):
      star||blood ? pair(p('M100 59Q76 31 40 25L56 47 37 42Q51 64 79 59L98 67Z',metal,ink,1.45)+
        p('M92 55L49 31 69 51 47 48Q62 60 92 55',silk)+line('M62 45L87 54',gold))+
        p('M100 7Q105 32 122 39L100 68 78 39Q95 32 100 7',metal,ink,1.4)+jewel(100,43,13)+jewel(100,68,5)+
        (blood?flower(147,52,1.13):spark(98,39,8)+spark(54,43,6)+spark(150,37,5)):
      line('M59 29L144 22',ink,5)+line('M59 29L144 22',gold,3)+dot(144,22,5,gem,gold,2)+
      p('M74 18L90 25 100 9 110 25 126 18 120 37Q100 32 80 37Z',metal,ink,1.5)+jewel(100,28,9);
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 230" role="img" aria-label="${['Sword elder','Mountain sage','Alchemy elder','Beast elder','Master craftsman','Monastic elder','Blood cultivator','Court astrologer'][n]}" stroke-linecap="round" stroke-linejoin="round"><defs>${defs}</defs>${sky+back+outfit+face+age+eyes+nose+lips+beard+moustache+patch+fringe+ornament+crown}</svg>`;
  };
})(globalThis);