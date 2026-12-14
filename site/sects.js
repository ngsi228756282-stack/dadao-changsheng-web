'use strict';
// Stable school ids, independent of roster display order.
const Sects=(()=>{
  const factions=['正道','中立','魔道'];
  const schools=[
    ['青雲劍宗','劍',0,0,'#9bd6ff',0,3,'斬雲崖上，門人以劍守護九渡山道。','暴擊 +8%，劍招破勢','劍心石','洗劍池','試劍青竹','沈孤鴻','孤直','劍修','昔日鏢師，以斷劍守關七晝夜。','劍快一分，不如心定一刻。'],
    ['太玄道宗','玄',0,2,'#bcb4ff',1,5,'太玄觀守五行古碑，以推演天地為課。','修速 +12%，悟道增益','玄元露','問道臺','五行問道','陸知微','淡泊','法修','曾遍遊六境，補全水行碑文。','靈氣有往有來，莫只求多。'],
    ['丹霞谷','丹',1,3,'#ffaf72',1,8,'赤霞藥谷不問來歷，惟願丹火不熄。','丹力 +12，草木增產','霞光砂','百草廬','採藥歸谷','蘇晚棠','溫厚','丹修','為解故里寒疫，嘗遍百草。','學丹先識草，識草先惜生。'],
    ['萬獸山','獸',1,1,'#9ee296',4,20,'群山盟誓以靈獸為契，巡護萬里林海。','靈獸餵養經驗加倍','獸魂果','萬靈塚','巡護獸道','黎野','爽朗','御獸','幼時由山狼引出迷霧，至今不忘。','同行者也會餓，莫忘了牠。'],
    ['天工閣','工',1,4,'#efc587',3,15,'百匠築樓於地火之上，鑄器亦鑄山河。','煉器品質與供氣提升','星紋鐵','地火窟','百工試器','公輸衡','嚴謹','煉器','修復古陣後失去左眼，改以神識觀火。','尺寸可差一線，陣眼卻不可。'],
    ['金剛寺','禪',0,4,'#ffe391',1,12,'寺立風雪古道，弟子負石苦行，護送行旅。','減傷 +8%，肉身恢復','金剛舍利','伏虎廊','金身守關','行遠','堅毅','體修','曾背負傷者越過斷雲崖。','站穩了，再替旁人擋風。'],
    ['幽冥魔宗','冥',2,3,'#ff8eac',2,18,'幽冥澤下，修士奉血為誓，向死地借生。','吸血 6%，以血換爆發','冥血晶','血月壇','血月獵祭','殷照夜','桀驁','魔修','曾是正道棄徒，獨守冥澤孤城。','世人畏我借血，卻不問我救了誰。'],
    ['天機樓','機',1,2,'#78eddc',2,10,'樓藏千卷地圖，靠商旅傳聞尋回失落秘聞。','額外採集，推演事變','星算籌','觀星臺','踏勘星路','聞星河','機敏','推演','從沉船星圖尋得通往天外峰的航線。','消息的價值，在於你先走哪一步。']
  ].map(([name,seal,side,el,color,level,kills,lore,trait,token,place,mission,npc,temper,style,bio,line],id)=>({id,name,seal,side,el,color,level,kills,lore,trait,token,place,mission,npc,temper,style,bio,line}));
  const titles=['雜役弟子','外門弟子','內門弟子','核心弟子','真傳弟子','執事','長老','太上長老','宗主'];
  const ranks=titles.map((title,i)=>({title,level:[0,1,3,5,7,9,11,13,15][i],rep:[0,8,35,90,180,350,650,1100,1800][i],
    points:[0,10,30,65,120,200,350,550,800][i],tasks:[0,1,4,9,18,32,55,90,140][i],wins:[0,0,1,2,3,4,5,7,9][i]}));
  const initial=()=>({id:-1,payDay:-1,auto:false,claim:false,pay:false,submit:false,mat:0,reserve:0,priority:Array.from({length:10},(_,i)=>i),
    records:schools.map(()=>({rank:0,points:0,rep:0,tasks:0,wins:0,exam:false,token:0,
    day:-1,spent:[0,0,0,0,0,0],elixir:0,quest:null,wait:0,training:0,serial:0,legacy:0,trial:false,history:[],duel:0,
    favor:0,master:false,taught:false,lesson:0,visit:0,event:-1,next:60,total:0})),
    regions:Data.zones.map(()=>0),ties:schools.map(()=>0),camp:[0,0,0]});
  const active=s=>s.guild.records[s.guild.id];
  const cap=(v,max=1e9)=>Math.max(0,Math.min(max,v));
  function join(s,id){
    const g=s.guild,b=schools[id];
    if(!Number.isInteger(id)||!b||g.id!==-1||s.level<b.level||s.kills<b.kills)return false;
    g.id=id;g.ties[id]=Math.min(100,g.ties[id]+1);return true;
  }
  function leave(s){
    const r=active(s);if(!r)return false;
    if(s.path.run?.mode===2)Journey.stop(s,'已離宗');
    r.points=Math.floor(r.points*.8);r.exam=false;r.quest=null;r.training=0;r.elixir=0;
    s.guild.ties[s.guild.id]=Math.max(-100,s.guild.ties[s.guild.id]-6);s.guild.id=-1;
    s.guild.auto=s.guild.claim=s.guild.pay=s.guild.submit=false;return true;
  }
  function ready(s){
    const r=active(s),n=r&&ranks[r.rank+1];
    return !!n&&s.level>=n.level&&r.points>=n.points&&r.rep>=n.rep&&r.tasks>=n.tasks&&r.wins>=n.wins;
  }
  function promote(s){
    const r=active(s);if(!ready(s)||!r.exam)return false;
    r.points-=ranks[++r.rank].points;r.exam=false;return true;
  }
  const stories=['劍塚殘鳴，是否借劍守關？','五行碑投下異象，是否留觀？','地火將熄，是否獻火護丹？','獸群遷徙，是否同行？','破陣圖現世，是否協助修補？','古鐘三響，是否負石巡山？','血月降臨，是否立誓吞月？','星圖改道，是否推演新路？'];
  return {schools,factions,titles,ranks,initial,active,cap,join,leave,ready,promote,stories};
})();