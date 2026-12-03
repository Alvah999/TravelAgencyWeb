import assert from 'node:assert/strict';
import {colors,heroColors,sectionColors,clamp,smooth,mixHex,sceneColor,pageColor,smoothingAlpha,sectionEdges} from '../src/immersion.js';
assert.equal(mixHex('#000000','#ffffff',.5),'#808080');
assert.equal(mixHex('#123456','#abcdef',-1),'#123456');
assert.equal(mixHex('#123456','#abcdef',2),'#abcdef');
assert.equal(smooth(0),0);assert.equal(smooth(1),1);
assert.equal(sceneColor(heroColors,0),colors.opening);
assert.equal(sceneColor(heroColors,4),colors.winter);
assert.equal(sceneColor(heroColors,2.5),mixHex(colors.summer,colors.autumn,.5));
const regions=[{top:0,height:900,color:'#123456'},{top:900,height:800,color:'#654321'},{top:1700,height:700,color:'#305050'}];
assert.equal(pageColor(regions,100,800),regions[0].color);
assert.equal(pageColor(regions,900,800),mixHex(regions[0].color,regions[1].color,.5));
assert.equal(pageColor(regions,1300,800),regions[1].color);
assert.equal(pageColor(regions,2500,800),regions[2].color);
assert.equal(sectionColors.length,11);
function luma(hex){return [1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255).map(v=>v<=.04045?v/12.92:Math.pow((v+.055)/1.055,2.4)).reduce((s,v,i)=>s+v*[.2126,.7152,.0722][i],0)}
for(const color of Object.values(colors)){assert((luma('#bac1c8')+.05)/(luma(color)+.05)>=4.5,'Readable muted text on '+color)}
console.log('PASS: reversible color interpolation, scene order, and palette text contrast.');

assert.equal(smoothingAlpha(0),0);
assert(smoothingAlpha(16.67,38)>.34);
assert(Math.abs((1-smoothingAlpha(8,38))**2-(1-smoothingAlpha(16,38)))<1e-10);
const sectionPalette=sectionColors.map(([,key])=>colors[key]);
for(let i=0;i<sectionPalette.length;i++){
 const edge=sectionEdges(sectionPalette,colors.winter,i);
 assert.equal(edge.base,sectionPalette[i]);
 if(i+1<sectionPalette.length)assert.equal(edge.bottom,sectionEdges(sectionPalette,colors.winter,i+1).top);
}
console.log('PASS: section colors remain distinct with matching adjacent edges; refresh-rate independent easing.');

assert.equal(new Set(Object.values(colors)).size,2,'Only two section background colors');
assert.deepEqual(new Set(Object.values(colors)),new Set(['#101419','#20262d']));
for(const background of Object.values(colors))assert((luma('#d6b57e')+.05)/(luma(background)+.05)>=4.5,'Accent contrast');
console.log('PASS: two cohesive dark backgrounds and accessible accent contrast.');
