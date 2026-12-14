(() => {
  const seed = 'xia' + Math.random().toString(36).slice(2);
  let serial = 0;
  const repeat = (n, draw) => Array.from({length:n}, (_, i) => draw(i)).join('');
  const group = (t, body) => `<g transform="${t}">${body}</g>`;
  const path = (d, fill, stroke='none', width=1) => `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"/>`;
  const dot = (x,y,r,f) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/>`;
  const star = (x,y,s) => group(`translate(${x} ${y}) scale(${s})`,path('M0-10Q1-1 7 0Q1 1 0 10Q-1 1-7 0Q-1-1 0-10','#fffedb'));
  function art(id,q) {
    const zone = Math.floor(id/4), type = id%4, pill = q !== undefined;
    const hue = (pill ? [144,197,270,39,352][q]+zone*13+type*24 : [112,337,31,184, 169,218,194,233, 49,12,352,23, 188,283,260,309, 318,44,105,149, 258,173,42,345][id]);
    const color = (shift,l,s=88) => `hsl(${(hue+shift+360)%360},${s}%,${l}%)`;
    const dark=color(22,13,60), mid=color(0,48), light=color(-19,79), shine='#ffffe9', gold='#ffcf64';
    const key = seed+'_'+serial+++'_';
    let defs='';
    function gradient(name,colors,radial=false,attrs='') {
      const tag=radial?'radialGradient':'linearGradient';
      defs+=`<${tag} id="${key+name}" ${attrs}>`+repeat(colors.length,i=>`<stop offset="${i/(colors.length-1)}" stop-color="${colors[i]}"/>`)+`</${tag}>`;
      return `url(#${key+name})`;
    }
    const silk=gradient('s',[light,mid,color(12,34),dark],false,'x2=".35" y2="1"');
    const edge=gradient('e',[shine,light,mid,color(20,31)]);
    const pearl=gradient('p',[shine,light,mid,color(14,36),dark,mid,light],true,'cx=".36" cy=".28" r=".8"');
    const metal=gradient('m',['#8d471f',gold,shine,'#efa137','#844024']);
    const halo=gradient('h',[mid,mid,mid,'transparent'],true);
    const leaf=(z,fill=silk)=>path([
      'M0 0Q-22-19 0-49Q24-24 0 0',
      'M0 0Q-13-31 14-54Q5-43 7-23Q8-12 0 0',
      'M0 0L-12-14L-7-14L-16-30L-8-27L0-49L8-27L16-30L7-14L12-14Z',
      'M0 0Q-22-22-12-38Q-4-49 0-36Q9-51 15-36Q20-22 0 0',
      'M0 0Q-27-32-13-46Q-4-55 4-47Q18-49 15-34Q14-16 0 0',
      'M0 0C-21-9-8-23-16-34Q-6-32-5-24L0-52L6-24Q9-31 16-34Q10-26 11-18Q12-6 0 0'
    ][z],fill,dark,1.25)+path(z===1?'M0 0Q-4-22 10-48Q-1-20 0 0':'M0 0Q-4-15 0-35Q0-16 2-13Z',light)+path('M0-11L5-21M-1-17L-6-25','none',light,.9);
    let body='';
    if(pill){
      const r=40+q;
      body=dot(64,64,64,halo)+dot(64,64,r+1,light)+dot(64,64,r,pearl);
      const mist=gradient('a',[light,shine,color(-46,62),mid]);
      body+=`<g opacity=".58">`+repeat(2+q,i=>group(`rotate(${id*37+i*360/(2+q)} 64 64)`,path('M64 28C106 45 65 89 49 63Q45 52 58 52C45 59 58 69 68 60Q83 44 64 28',mist)))+'</g>';
      body+=path('M32 69Q47 109 90 87Q48 122 32 69',light)+path('M33 54Q38 31 64 31Q43 36 33 54',shine);
      if(q>=2) body+=`<ellipse cx="64" cy="64" rx="56" ry="17" transform="rotate(-32 64 64)" fill="none" stroke="${q>2?metal:light}" stroke-width="1.6"/>`;
      if(q>=3) body+=repeat(6+zone,i=>group(`rotate(${i*360/(6+zone)} 64 64)`,path('M64 20L67 26L64 32L61 26Z',metal)));
      body+=dot(47,43,6,shine)+dot(58,38,2,shine)+star(91,84,1)+repeat(q+1,i=>group(`rotate(${i*137+id*15} 64 64)`,star(64,12,.64+i*.08)));
    } else if(type===0){
      body=path('M45 117Q76 82 60 35','none',dark,7)+path('M45 117Q76 82 60 35','none',edge,4);
      body+=group('translate(63 65) rotate(-7)',leaf(zone));
      body+=repeat(3,i=>repeat(2,j=>group(`translate(${64-i*3} ${65+i*18}) scale(${j?1:-1} 1) rotate(${39+i*27+j*8}) scale(${1.02-i*.09})`,leaf(zone,j?silk:edge))));
      body+=repeat(3,i=>dot(60+i*5,84-(i%2)*8,4,pearl))+star(65,74,.65);
    } else if(type===1){
      const count=[6,8,5,5,7,9][zone];
      body=group('translate(64 64)',repeat(2,k=>repeat(count,i=>group(`rotate(${(i+k*.5)*360/count}) scale(${k?.73:1.07})`,leaf(zone,k?edge:silk))))+dot(0,0,16,dark)+dot(0,0,13,metal)+repeat(12,i=>group(`rotate(${30*i})`,path('M0-9V-19','none',gold,1.4)+dot(0,-19,2.5,shine)))+dot(0,0,9,pearl))+star(60,60,.75);
    } else if(type===2){
      // Fang, feather, carapace, talon, antler and coiled horn.
      const shape=[
        'M19 29Q39 6 77 23Q98 83 32 117Q57 66 19 29Z',
        'M25 111Q9 62 48 35L44 50Q68 17 113 9L105 48L90 54L101 55Q93 84 63 91L71 81Q48 106 25 111Z',
        'M64 9L82 27L109 31Q113 87 64 118Q15 87 19 31L46 27Z',
        'M18 100Q6 25 115 12Q49 47 73 102L45 116Z',
        'M45 117Q53 83 25 68Q10 52 19 27Q23 54 51 59Q51 40 40 12Q62 22 67 67Q91 54 91 15Q108 34 94 59L117 42Q111 71 75 85L69 117Z',
        'M109 102Q48 136 18 83C-9 18 87-18 109 44Q119 90 70 90Q40 87 51 55Q54 78 76 66C100 36 37 22 37 63Q39 104 109 102Z'
      ][zone];
      body=path(shape,silk,dark,3)+path([
        'M28 30Q67 54 42 103Q79 55 45 25Z',
        'M12 122Q54 61 107 15Q52 76 19 124Z',
        'M64 14L71 55L103 35L85 68L64 111L43 68L25 35L57 55Z',
        'M24 93Q21 44 98 19Q40 46 39 98Z',
        'M54 111Q68 77 48 27Q74 70 63 111Z',
        'M23 78Q6 29 65 16Q17 37 23 78M61 81Q108 87 102 42Q96 80 61 81'
      ][zone],edge)+path([
        'M25 36Q51 48 79 31M33 46Q55 58 78 41',
        'M31 99L28 75M42 84L41 60M50 76L82 66M67 55L94 43',
        'M22 47L64 79L106 47M29 69L64 94L99 69',
        'M18 87Q42 98 68 83M19 78Q40 88 65 74',
        'M49 96L72 101M47 105L70 110',
        'M17 54L36 59M25 35L42 48M44 19L53 38M66 13L67 37M87 21L79 41'
      ][zone],'none',metal,4);
      const [x,y]=[[54,44],[42,85],[64,66],[43,89],[60,103],[27,57]][zone];
      body+=dot(x,y,9,metal)+dot(x,y,6,pearl)+star(x-3,y-3,.7);
    } else {
      const vertices=[[[64,8],[107,47],[64,119],[21,47]],[[46,10],[85,10],[108,36],[99,93],[65,119],[28,93],[20,36]],[[64,9],[112,44],[100,97],[64,118],[24,97],[16,44]],[[64,6],[91,36],[118,64],[91,89],[64,122],[37,89],[10,64],[37,36]],[[64,8],[103,30],[112,74],[84,112],[44,112],[16,74],[25,30]],[[64,8],[103,39],[116,83],[64,119],[12,83],[25,39]]][zone];
      const inner=vertices.map(([x,y])=>[64+(x-64)*.53,56+(y-64)*.52]);
      body=path('M'+vertices.join('L')+'Z',silk,dark,5)+repeat(vertices.length,i=>{
        const j=(i+1)%vertices.length;
        return path(`M${vertices[i]}L${inner[i]}L${inner[j]}Z`,i%2?edge:silk,light,.65)+path(`M${vertices[i]}L${vertices[j]}L${inner[j]}Z`,[mid,dark,light,edge][i%4],light,.6);
      })+path('M'+inner.join('L')+'Z',pearl,light)+star(48,36,1.35)+star(91,78,.72);
    }
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128" width="128" height="128" stroke-linejoin="round" stroke-linecap="round"><defs>${defs}</defs>${body}</svg>`;
  }
  const mats=[5,3,6,12,4,1,7,14,2,3,8,12,4,3,15,14,0,2,10,13,5,1,11,14];
  globalThis.herbArt = id => Collection.token(mats[id],'plant');
  globalThis.pillArt = (id,q=0) => Collection.token(24+id%4,'elixir rank'+q);
})();