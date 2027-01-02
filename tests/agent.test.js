// The command line tool, the input list, the links and the summary.
const test=require('node:test'),assert=require('node:assert'),fs=require('fs'),os=require('os'),path=require('path'),{spawnSync}=require('child_process');
const X=require('../engine.js'),R=path.join(__dirname,'..'),run=(...a)=>spawnSync(process.execPath,[path.join(R,'cli.js'),...a],{encoding:'utf8',maxBuffer:1e8});

test('the input list agrees with the defaults and the form',()=>{
 assert.deepEqual(Object.keys(X.INPUTS).sort(),Object.keys(X.DEF).sort());assert.deepEqual(X.checkInputs(X.DEF).errors,[]);
 const h=fs.readFileSync(path.join(R,'src/page.html'),'utf8');
 for(const[k,d]of Object.entries(X.INPUTS)){if(d[1]===undefined)continue;
  if(typeof d[1]=='object'){const s=new RegExp(`<select id="${k}">(.*?)</select>`).exec(h)[1];assert.deepEqual([...s.matchAll(/value="([^"]+)"/g)].map(m=>m[1]).sort(),Object.keys(d[1]).sort(),k)}
  else{const t=new RegExp(`<input id="${k}"[^>]*>`).exec(h)[0];assert.equal(+/min="([^"]+)"/.exec(t)[1],d[2],k);assert.equal(+/max="([^"]+)"/.exec(t)[1],d[3],k);assert.equal(!/step="any"/.test(t),!!d[4],k)}}});

test('bad inputs give an error and no design',()=>{
 for(const a of[['--load','abc'],['--load','0'],['--load','2000'],['--load',''],['--load','0x10'],['--nf','2.5'],['--pair','66/12'],['--bus','constructor'],['--foo','1'],['--__proto__','1'],['--option','9x99'],['--option','x'],['--load'],['stray'],['--files','pdf','--load','20'],['--input','/none.json'],['--name','a\nb']]){
  const r=run(...a);assert.equal(r.status,2,a.join(' '));assert.ok(JSON.parse(r.stdout).errors.length,a.join(' '))}});

test('the command line tool writes all files and an input file works',()=>{
 const d=fs.mkdtempSync(path.join(os.tmpdir(),'sub-')),f=path.join(d,'in.json');fs.writeFileSync(f,JSON.stringify({pair:'132/11',load:30,soil:'stiff'}));
 const r=run('--input',f,'--load=45','--files','json,ifc,report,dxf,svg','--out',path.join(d,'o'));assert.equal(r.status,0,r.stderr);
 const s=JSON.parse(r.stdout);assert.equal(s.inputs.load,45);assert.equal(s.inputs.pair,'132/11');assert.equal(s.files.length,4+2*X.SHEETS.length);
 s.files.forEach(n=>assert.ok(fs.statSync(path.join(s.folder,n)).size>300,n));assert.ok(!s.defaults_used.includes('soil')&&s.defaults_used.includes('growth'));
 assert.deepEqual(JSON.parse(fs.readFileSync(path.join(s.folder,'summary.json'))),s);fs.rmSync(d,{recursive:true})});

test('a load that no option can supply is reported',()=>{
 const s=JSON.parse(run('--pair','33/11','--load','500').stdout);assert.equal(s.capacity_sufficient,false);assert.match(s.result,/NOT sufficient/);assert.ok(s.checks.review.length)});

test('the link in the summary gives the same design',()=>{
 for(const i of[{},{pair:'132/33',load:90,bus:'double'},{pair:'66/11',load:12,soil:'loose',name:'A & B, 50% +"x"',option:'3x25'}]){
  const c=X.checkInputs(i),a=X.summary(X.design(c.I,c.option)),q=Object.fromEntries(new URL(a.page).searchParams),k=X.checkInputs(q);
  assert.deepEqual(k.errors,[]);assert.deepEqual(X.summary(X.design(k.I,k.option)),a)}});

test('schema.json is the current build',()=>assert.deepEqual(JSON.parse(fs.readFileSync(path.join(R,'schema.json'))),X.inputSchema()));
