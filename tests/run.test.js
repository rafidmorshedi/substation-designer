// Run: node --test tests/    (add FULL=1 for all 1,568 combinations, about 5 minutes)
const test=require('node:test'),assert=require('node:assert'),X=require('./load.js');
const PAIRS=['33/11','66/11','132/11','132/22','132/33'],BUS=['single','ring','double','tail'];

test('earth grid agrees with IEEE 80 example B.1',()=>{
 const g=X.gridCalc({Lx:70,Ly:70,D:7,rho:400,d:.01,h:.5,rl:0,nr:0,ig:1908,kii:Math.pow(22,-2/11)});
 assert.ok(Math.abs(g.Km-.89)<.005);assert.ok(Math.abs(g.Em-1002)<2);assert.ok(Math.abs(g.Rg-2.78)<.01)});

test('the example passes all rule checks but the earth potential rise, which needs a study',()=>{
 const M=X.design(X.DEF);assert.equal(M.o.id,'3x25');assert.deepEqual(M.checks.filter(c=>c.v!='OK').map(c=>c.id),['kepr'])});

test('every combination gives valid numbers and drawings',()=>{
 const full=process.env.FULL;let n=0;
 for(const pair of PAIRS)for(const bus of BUS)for(const nf of full?[1,2,3,5]:[2])for(const future of full?['yes','no']:['yes']){const I={...X.DEF,pair,bus,nf,future};
  const os=X.options(I);for(const o of full?os:os.slice(0,2)){n++;const M=X.design(I,o.id),id=[pair,bus,nf,o.id].join(' ');
   M.C.forEach(r=>assert.ok(typeof r.v!='number'||isFinite(r.v),id+' '+r.id));X.SHEETS.forEach(([k,,f])=>assert.ok(!/NaN|undefined/.test(X.svgOf(f(M))),id+' '+k));assert.ok(X.agreement(M).every(r=>r[7]=='Agrees'),id+' agreement')}}
 console.log(n+' designs')});

test('footings do not overlap trenches or each other by more than 25 mm',()=>{
 for(const pair of PAIRS)for(const bus of BUS)for(const load of[12,28,60]){const M=X.design({...X.DEF,pair,bus,load}),L=M.L,id=[pair,bus,load].join(' ');
  const P=L.F.filter(f=>f.ty!='CB').map(f=>({...f,r:M.CV.D[f.ty].d/2})),B=L.O.filter(o=>o.k=='ctr'||o.k=='ptr');
  P.forEach((p,i)=>{B.forEach(b=>{const dx=Math.max(b.x-p.x,0,p.x-b.x-b.dx),dy=Math.max(b.y-p.y,0,p.y-b.y-b.dy);assert.ok(Math.hypot(dx,dy)-p.r>-.025,`${id}: ${p.ty} and ${b.name}`)});
   P.slice(i+1).forEach(q=>assert.ok(Math.hypot(p.x-q.x,p.y-q.y)-p.r-q.r>-.025,`${id}: ${p.ty} and ${q.ty}`))})}});

test('index.html is the current build',()=>{
 const fs=require('fs'),p=require('path').join(__dirname,'..','index.html'),a=fs.readFileSync(p,'utf8');require('../build.js');assert.equal(fs.readFileSync(p,'utf8'),a)});
