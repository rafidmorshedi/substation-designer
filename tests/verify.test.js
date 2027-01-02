// Corrections from the engineering review, and the verification documents.
const test=require('node:test'),assert=require('node:assert'),X=require('../engine.js');
const near=(a,b,t=.01)=>assert.ok(Math.abs(a-b)<=t,`${a} is not ${b}`),id=(M,k)=>M.checks.find(c=>c.id==k);

test('the load of a lost transformer moves to the adjacent section',()=>{
 const o={n:3,multi:false,sts:false,secs:[4,4,4]};X.loadShare(o).forEach(v=>near(v,1/3));
 near(X.loadShare(o,0)[1],2/3);near(X.loadShare(o,0)[2],1/3);near(Math.max(...X.loadShare(o,1)),2/3);
 near(X.loadShare({...o,sts:true},0)[1],.5);assert.deepEqual(X.loadShare({n:1,secs:[4]},0),[0]);
 for(const n of[2,3,4])for(let i=0;i<n;i++){const s=X.loadShare({n,multi:true,sts:false,secs:Array(2*n).fill(4)},i);assert.equal(s[i],0);near(s.reduce((a,b)=>a+b,0),1,1e-9)}
 near(X.design(X.DEF).V.lpc,2/3*28*1.02**20/25*100,.1)});
test('the overload check fails when the load is too high for the split busbars',()=>assert.equal(id(X.design({...X.DEF,load:33}),'kld').v,'REVIEW'));
test('the maximum fault level includes the voltage factor',()=>near(X.design(X.DEF).V.f1,1/(1/(Math.sqrt(3)*66*15)+.67/110)/(Math.sqrt(3)*11)));
test('the instantaneous element is above the inrush current and the secondary fault',()=>{
 for(const pair of['33/11','66/11','132/11','132/22','132/33']){const V=X.design({...X.DEF,pair}).V;assert.ok(V.ihs>=12*V.i1&&V.ihs>=1.3*V.f1h,pair)}});
test('the trip circuit voltage drop is the total of both cables',()=>{const V=X.design(X.DEF).V;near(V.vdx,V.vdt+V.vdc,1e-9);assert.ok(V.vdx<10)});
test('a high earth potential rise does not pass',()=>{
 const M=X.design({...X.DEF,rho:1000});assert.equal(id(M,'kepr').v,'REVIEW');assert.ok(M.W.some(w=>/earth potential rise/.test(w[1])));
 const V=X.design(X.DEF).V;assert.ok(V.emv<=V.vfr)});
test('layout checks measure the model, so a wrong model fails',()=>{
 const M=X.design(X.DEF);assert.ok(M.checks.filter(c=>c.cls=='layout').length>=8);near(M.V.roada,M.L.O.find(a=>a.k=='road').dy);near(M.V.gatea,M.L.O.find(a=>a.k=='gate').dy);assert.notEqual(M.V.hgta,M.V.hgtr)});

test('the verification tables are complete for many designs',()=>{
 for(const pair of['33/11','66/11','132/11','132/22','132/33'])for(const[bus,soil,load,sec]of[['single','firm',28,'N-1'],['ring','loose',60,'N-1'],['tail','soft',12,'N']]){
  const M=X.design({...X.DEF,pair,bus,soil,load,sec}),S=X.verification(M),n=[pair,bus].join(' ');
  S.T.forEach(t=>{assert.ok(t.r.length,n+t.id);assert.equal(t.w.length,t.h.length,t.id);t.r.forEach(r=>{assert.equal(r.length,t.h.length,n+t.id);r.forEach(v=>assert.ok(v!==undefined&&!/NaN|undefined|Infinity/.test(String(v)),`${n} ${t.id}: ${r}`))})});
  const g=k=>S.T.find(t=>t.id==k).r;g('Second method').forEach(r=>assert.equal(r[7],'Agrees',n+': '+r));
  assert.equal(g('Assumptions').length,M.C.filter(c=>c.kind=='assumed').length);assert.equal(g('Checks').length,M.checks.length);assert.equal(g('Inputs').length,Object.keys(X.INPUTS).length-2-(pair=='132/33'?0:1)-1)}});
test('the design code changes with each input and is on all documents',()=>{
 const M=X.design(X.DEF),c=X.designId(M);assert.match(c,/^[0-9A-F]{8}$/);assert.equal(c,X.designId(X.design(X.DEF)));assert.notEqual(c,X.designId(X.design({...X.DEF,rho:101})));assert.notEqual(c,X.designId(X.design(X.DEF,'2x35')));
 X.SHEETS.forEach(([k,,f])=>assert.ok(X.svgOf(f(M)).includes(c),k));for(const h of[X.report(M),X.verifyHtml(M,'2027-01-02')]){assert.ok(h.includes(c));assert.ok(!/undefined|NaN/.test(h))}assert.equal(X.summary(M).design_code,c)});
test('the version is the same in the package and the tool',()=>assert.equal(require('../package.json').version,X.VERSION));
