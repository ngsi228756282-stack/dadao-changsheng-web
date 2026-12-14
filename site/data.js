'use strict';
const Data = {
  look:()=>({sex:0,style:0,aura:0,origin:0,ornament:0,robe:0}),
  lookLimits:{sex:1,style:1,aura:3,origin:2,ornament:3,robe:3},
  robeLevels:[0,4,7,28],
  balance:Object.freeze({split:15,baseGrowth:1.32,skyGrowth:1.16,goalGrowth:1.78,skyGoal:1.36,costGrowth:1.85,skyCost:1.22,
    rateGrowth:1.23,critCap:.95,critPower:2,guardCap:.75,spellCap:5,healCap:4,attackBonusCap:300,
    affinity:1.25,generation:1.15,advantage:1.2,weakness:.9,dropRate:.25,rich:1e7,wealthy:1e8}),
  roots: [
    ['金','攻擊提高 25%', '#f4ce7e'], ['木','氣血提高 40%', '#81e4ae'],
    ['水','修煉速度提高 25%', '#78caff'], ['火','每次出手有 30% 機率造成雙倍傷害', '#ff9470'],
    ['土','受到的傷害降低 30%', '#daa479'],['冰','水系 · 防禦 +30%，神通傷害 +15%', '#a3edff'],
    ['雷','金系 · 暴擊率 +18%，神通傷害 +20%', '#c9a2ff'],['風','木系 · 修速 +15%，每秒多回 3 靈力', '#b1f8da']
  ],
  realms: ['凡人', ...['煉氣','築基','金丹','元嬰','化神','煉虛','合體','大乘','渡劫'].flatMap(r => ['初期','中期','後期'].map(s=>r+s)),'真仙境'],
  futureRealms:['金仙境','太乙境','大羅境','道祖境'],
  zoneCap:level=>Math.min(5,Math.ceil(level/3)),
  zones: ['青竹林','寒潭谷','斷雲崖','幽冥澤','赤霞山','天外峰'],
  foes: ['山野狼','霜鱗蛇','鐵羽鷹','幽影豹','炎角獸','雷翼蛟'],
  slots: ['靈劍','法袍','玉佩','副手','頭冠','護腕','腰帶','雲靴','項鍊','左戒','右戒','本命法寶'],
  stats: ['攻擊','防禦','氣血'],
  grades: ['凡品','良品','珍品','極品','仙品','道品'],
  prefixes: ['青竹','寒月','凌雲','玄夜','赤霞','天極'],
  maxAway: 8*3600, capacity: 120
};