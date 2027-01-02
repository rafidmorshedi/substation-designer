// The 3D model must be a correct circuit, and all documents must show the same equipment.
const test=require('node:test'),assert=require('node:assert'),X=require('../engine.js'),T=require('./topology.js');
const PAIRS=['33/11','66/11','132/11','132/22','132/33'],BUS=['single','ring','double','tail'],CLR={33:[.32,.37],66:[.63,.725],132:[1.3,1.495]};
const all=(f,loads=[28])=>{for(const pair of PAIRS)for(const bus of BUS)for(const load of loads)for(const nf of process.env.FULL?[1,2,3,5]:[2])f(X.design({...X.DEF,pair,bus,load,nf}),[pair,bus,load,nf].join(' '))};

test('each line connects to each transformer, and the three phases are separate',()=>all((M,id)=>{
 const c=T.circuit(M),tail=M.bus=='tail';assert.equal(c.groups,tail?3*M.ult:3,id);Object.entries(c.lines).forEach(([k,g])=>assert.equal(g.size,3,id+' '+k));assert.equal(Object.keys(c.tx).length,M.ult,id);
 Object.entries(c.tx).forEach(([k,g])=>{assert.equal(g.size,3,id+' '+k);if(!tail)g.forEach(v=>assert.ok(c.lines.L1.has(v),id+' '+k))})}));
test('phases and steel posts have the SDI 527 clearances',()=>all((M,id)=>{const q=T.clearance(M),[pe,pp]=CLR[M.p];assert.ok(q.pp>=pp-.01,`${id}: phases ${q.pp.toFixed(2)} m, ${q.w}`);assert.ok(q.pe>=pe-.01,`${id}: post ${q.pe.toFixed(2)} m, ${q.we}`)}));
test('double busbar: each bay can use one busbar or the other (SDI 501 Figure 3)',()=>{for(const pair of['33/11','66/11','132/11']){const M=X.design({...X.DEF,pair,bus:'double'}),L=M.L,num=t=>L.dev.findIndex(d=>d.tag==t),C=L.dev.map((d,i)=>/^C\d-CB/.test(d.tag)?i:-1).filter(i=>i>=0);
 const bays=[...new Set(L.dev.filter(d=>/^[LT]\d/.test(d.bay)).map(d=>d.bay))],sel=(b,k)=>{const a=L.dev.map((d,i)=>d.bay==b&&d.k=='ds'&&d.x!=L.dev.find(q=>q.bay==b&&q.k=='cb').x?i:-1).filter(i=>i>=0);assert.equal(a.length,2,b);return a[k]};
 // couplers open, all bays on busbar 1: busbar 2 is a separate circuit
 for(const k of[1,0]){const c=T.circuit(M,new Set([...C,...bays.map(b=>sel(b,k))]));assert.equal(c.groups,6,pair);const g=c.lines.L1;bays.filter(b=>b[0]=='T').forEach(b=>c.tx[b].forEach(v=>assert.ok(g.has(v),pair+' '+b)))}}});
test('each open circuit breaker separates its bay',()=>{const M=X.design(X.DEF),i=M.L.dev.findIndex(d=>d.tag=='T2-CB'),c=T.circuit(M,new Set([i]));c.tx.T2.forEach(v=>assert.ok(!c.lines.L1.has(v)))});

test('all documents show the same equipment',()=>{for(const load of[12,28,60])all((M,id)=>{X.agreement(M).forEach(r=>assert.equal(r[7],'Agrees',id+': '+r.join(' | ')));
  const t=M.L.dev.map(d=>d.tag);assert.equal(new Set(t).size,t.length,id)},[load])});
test('the agreement check finds a missing device',()=>{const M=X.design(X.DEF);const i=M.L.O.findIndex(o=>o.dev!=null&&M.L.dev[o.dev].tag=='B1-DS1'),n=M.L.O[i].dev;M.L.O=M.L.O.filter(o=>o.dev!==n);assert.ok(X.agreement(M).some(r=>r[7]=='REVIEW'))});
test('the earth grid in the model has the spacing of the calculation or less',()=>all((M,id)=>{M.L.mesh.forEach(v=>assert.ok(v<=M.V.D+1e-9,id));const sum=M.L.O.filter(o=>o.k=='eg').reduce((a,o)=>a+Math.hypot(o.a[0]-o.b[0],o.a[1]-o.b[1]),0);assert.ok(Math.abs(sum-M.V.lc)<.1,id+' '+sum+' '+M.V.lc)}));
test('nothing is nearer than 2 m to the fence, and no mast blocks a transformer',()=>all((M,id)=>{assert.ok(M.L.fenceGap()>=2,id);M.L.O.filter(o=>o.k=='mast').forEach(m=>M.L.cols.filter(c=>c.t!=null).forEach(c=>assert.ok(!(Math.abs(m.x-c.x-M.L.ofs)<M.L.bw/2&&m.y>M.L.Y.bu&&m.y<M.L.Y.rd),id+' '+m.name)))}));
test('drawing sheets: title block complete, notes fit, text can be read',()=>{all((M,id)=>X.SHEETS.forEach(([k,,f])=>{const D=f(M),t=D.P.filter(a=>a.k=='t').map(a=>a.t);assert.ok(!D.over,id+' '+k);assert.deepEqual(D.box,[0,0,420,297]);['Drawing','Amendment','Scale','Checked','Authorised','Legend','Notes'].forEach(w=>assert.ok(t.includes(w),k+' '+w));D.P.forEach(a=>{if(a.k=='l')assert.ok(a.x1>=9&&a.x2<=411&&a.y1>=9&&a.y2<=288,id+' '+k)})}));
 X.SHEETS.forEach(([k,,f])=>assert.ok(f(X.design(X.DEF)).min>=1.8,k))});
