/* ENGINE: one formula for each calculation. The page evaluates it here, and Excel gets the same formula. */
const FN={SQRT:Math.sqrt,PI:()=>Math.PI,LN:Math.log,EXP:Math.exp,MAX:Math.max,MIN:Math.min,ABS:Math.abs,IF:(a,b,c)=>a?b:c,AND:(...a)=>a.every(Boolean),ROUNDUP:(x,n)=>{const k=10**n;return Math.ceil(x*k-1e-9)/k},ROUND:(x,n)=>{const k=10**n;return Math.round(x*k)/k}};
function evalF(src,get){
 const t=src.match(/\{\w+\}|\d*\.?\d+(?:E-?\d+)?|"[^"]*"|[A-Z]+|>=|<=|[-+*/^(),<>=]/g);let i=0;
 const cmp=()=>{let a=add();while(/^(>=|<=|<|>|=)$/.test(t[i]||'')){const o=t[i++],b=add();a=o=='>='?a>=b:o=='<='?a<=b:o=='<'?a<b:o=='>'?a>b:a===b}return a};
 const add=()=>{let a=mul();while(t[i]=='+'||t[i]=='-')a=t[i++]=='+'?a+mul():a-mul();return a};
 const mul=()=>{let a=pow();while(t[i]=='*'||t[i]=='/')a=t[i++]=='*'?a*pow():a/pow();return a};
 const pow=()=>{let a=un();while(t[i]=='^'){i++;a=a**un()}return a};
 const un=()=>t[i]=='-'?(i++,-un()):prim();
 const prim=()=>{const k=t[i++];if(k=='('){const v=cmp();i++;return v}if(k[0]=='{')return get(k.slice(1,-1));if(k[0]=='"')return k.slice(1,-1);
  if(/^[A-Z]/.test(k)){i++;const a=[];while(t[i]!=')'){a.push(cmp());if(t[i]==',')i++}i++;return FN[k](...a)}return+k};
 return cmp()}
const cur=(m,kv)=>m*1000/(Math.sqrt(3)*kv);
const up=(x,list)=>list.find(a=>a>=x-1e-6);

function gridCalc(g){ // IEEE 80 simplified method, square mesh
 const{Lx,Ly,D,rho,d,h,rl,nr,ig}=g,nx=Math.ceil(Ly/D-1e-9)+1,ny=Math.ceil(Lx/D-1e-9)+1,LC=nx*Lx+ny*Ly,LP=2*(Lx+Ly),A=Lx*Ly,LR=nr*rl;
 const n=2*LC/LP*Math.sqrt(LP/(4*Math.sqrt(A))),Kh=Math.sqrt(1+h),Ki=.644+.148*n;
 const Km=(Math.log(D*D/(16*h*d)+(D+2*h)**2/(8*D*d)-h/(4*d))+(g.kii||1)/Kh*Math.log(8/(Math.PI*(2*n-1))))/(2*Math.PI);
 const LM=nr?LC+(1.55+1.22*rl/Math.sqrt(Lx*Lx+Ly*Ly))*LR:LC;
 return{LC,LR,n,Km,Ki,LM,Em:rho*Km*Ki*ig/LM,Rg:rho*(1/(LC+LR)+1/Math.sqrt(20*A)*(1+1/(1+h*Math.sqrt(20/A))))}}

function options(I){
 const[p,s]=I.pair.split('/').map(Number),std=T1[I.pair]||[],need=I.load*(1+I.growth/100)**I.years,L=[];
 const add=(n,m,st)=>{
  const sts=s==33,firm=(n-1)*m,cap=I.sec=='N'?n*m:firm,I2=cur(m,s),multi=!sts&&I2*1.3>2500,t2=T2[s+':'+m],per=Math.ceil((I.sec=='N'?cap:n>1?firm:m)/(Math.sqrt(3)*s*.22)/(multi?2*n:n)-1e-9);
  let secs=[];const ns=multi?2*n:n;
  if(sts){const tot=Math.max(2*n,I.sf||Math.ceil((firm||m)/(Math.sqrt(3)*33*.6)));for(let k=0;k<ns;k++)secs.push(Math.floor(tot/ns)+(k<tot%ns?1:0))}
  else for(let k=0;k<ns;k++)secs.push(t2&&ns<=t2.length?(I.sec=='N'?Math.max(t2[k],per):t2[k]):Math.max(per,2));
  const o={n,m,st,firm,cap,need,ok:cap>=need-1e-9,secs,multi,sts,scheme:sts?(firm>120?'loop':'single'):multi?'multiple':n==1?'single section':'single',
   Z:(T6[I.pair]||{})[m]??ZGAP[I.pair+':'+m],zstd:!!(T6[I.pair]||{})[m],oil:OIL[I.pair+':'+m]||OILA[m],oilstd:!!OIL[I.pair+':'+m],util:need/cap*100};
  o.bs=sts?(o.scheme=='loop'?n:n-1):multi?n:n-1;o.txs=multi?2*n:n;o.srate=multi?2000:up(I2*1.3,sts?[1250,2000,2500,3150]:AMPS)||3150;
  o.id=n+'x'+m;const reuse=I.emva==m?Math.min(I.en,n):0;o.reuse=reuse;
  // relative cost index: assumed weights, 1.0 = one new 25 MVA transformer
  o.idx=(n-reuse)*(m/25)**.7+(I.nf+(n-1))*.25*p/66+(o.secs.reduce((a,b)=>a+b,0)+o.txs+o.bs)*.04+n*.12;
  o.year=n>1&&I.growth>0&&I.load>0?Math.log(firm/I.load)/Math.log(1+I.growth/100):null;L.push(o)};
 std.forEach(([n,m])=>add(n,m,'standard'));
 if(s==33)[60,120].forEach(m=>[2,3,4].forEach(n=>add(n,m,'site')));
 else Object.keys(T6[I.pair]).map(Number).forEach(m=>[1,2,3,4].forEach(n=>{if(!std.some(q=>q[0]==n&&q[1]==m))add(n,m,'deviation')}));
 const r={standard:0,site:0,deviation:1};
 return L.sort((a,b)=>b.ok-a.ok||(a.ok?r[a.st]-r[b.st]||a.idx-b.idx:b.cap-a.cap))}

// Which transformer supplies secondary section i, when there are ns sections
const secTx=(o,ns,i)=>!o.multi?i:ns==4?i%2:Math.ceil(i/2)%(ns/2);
// Share of the total load on each transformer, with transformer "out" out of service (-1 = none).
// Zone substations operate with open bus-section circuit breakers: the load of a lost section moves to one adjacent section.
// 33 kV substations operate in parallel, so the transformers in service share the load equally.
function loadShare(o,out=-1){const n=o.n,T=Array(n).fill(0);if(n==1&&out==0)return T;if(o.sts)return T.map((_,i)=>i==out?0:1/(n-(out>=0)));
 const k=o.secs,ns=k.length,tot=k.reduce((a,b)=>a+b,0),on=i=>secTx(o,ns,i);k.forEach((f,i)=>{if(on(i)!=out)T[on(i)]+=f/tot});
 k.forEach((f,i)=>{if(on(i)!=out)return;const near=(o.multi?[i%2?i-1:i+1]:[i-1,i+1]).filter(j=>j>=0&&j<ns&&on(j)!=out).map(on);if(near.length)T[near.sort((a,b)=>T[a]-T[b])[0]]+=f/tot});return T}

function design(I,id){
 const[p,s]=I.pair.split('/').map(Number),opts=options(I),o=opts.find(x=>x.id==id)||opts[0],c=CL[p],mm=k=>c[k]/1000,W=[],sts=o.sts;
 const n=o.n,ult=I.future=='yes'&&!sts&&n==2&&(T1[I.pair]||[]).some(q=>q[0]==3&&q[1]==o.m)?3:n;
 const bus=I.bus,nf=bus=='tail'?ult:Math.max(1,I.nf),txcb=bus=='ring'||bus=='tail'?false:I.txcb=='yes'||bus=='double'||(I.txcb=='auto'&&nf!=n);
 // calculation rows
 const C=[],V={},row=(sec,id,label,unit,kind,v,ref,note)=>{const r={sec,id,label,unit,kind,ref:ref||'',note:note||''};if(kind=='calc'||kind=='check'){r.f=v;r.v=evalF(v,k=>{if(!(k in V))throw Error('no '+k);return V[k]})}else r.v=v;if(id in V)throw Error('duplicate '+id);V[id]=r.v;C.push(r);return r.v};
 let sec='';const inp=(i,l,u,v)=>row(sec,i,l,u,'input',v),std=(i,l,u,v,r,q)=>row(sec,i,l,u,'standard',v,r,q),asm=(i,l,u,v,q)=>row(sec,i,l,u,'assumed',v,'',q),sel=(i,l,u,v,q)=>row(sec,i,l,u,'selected',v,'',q),cal=(i,l,u,f,r,q)=>row(sec,i,l,u,'calc',f,r,q),chk=(i,l,f,r,q)=>row(sec,i,l,'','check',`IF(${f},"OK","REVIEW")`,r,q);
 sec='Load and transformers';
 inp('load','Load now','MVA',I.load);inp('g','Load growth','% each year',I.growth);inp('yr','Design period','years',I.years);
 cal('need','Load at the end of the design period','MVA','{load}*(1+{g}/100)^{yr}');
 std('n','Number of transformers','',n,'SDI501|5.3, Table 1|14');std('m','Transformer rating','MVA',o.m,'SDI501|Table 1 and Table 6|14');
 cal('firm','Firm capacity with one transformer out of service','MVA','({n}-1)*{m}','SDI501|Table 2|15');
 if(I.sec=='N')cal('cap','Capacity for the selected security (N)','MVA','{n}*{m}');else cal('cap','Capacity for the selected security (N-1)','MVA','{firm}','SDI501|5.1|10');
 chk('kcap','Capacity is not less than the load','{cap}>={need}','SDI501|5.1|10');cal('util','Load divided by capacity','%','IF({cap}>0,{need}/{cap}*100,0)');
 std('ovl','Temporary overload allowance','%',130,'SDI501|5.3, Table 2|14','Verify it for each transformer.');
 if(n==3&&!o.multi&&!sts){cal('mid','Maximum load on the middle busbar section at firm load','MVA','2*{ovl}/100*{m}-{firm}','SDI501|5.3|14','Two adjacent sections must not be more than the overload rating of one transformer.');cal('end','Load on each end section at that condition','MVA','({firm}-{mid})/2','SDI501|5.3|14')}
 {const nm=Array.from({length:n},(_,i)=>i),worst=n>1&&I.sec!='N'?nm.map(i=>Math.max(...loadShare(o,i))):[Math.max(...loadShare(o))],sh=Math.max(...worst);
  cal('shx',`Largest part of the load on one transformer, ${n>1&&I.sec!='N'?'with one transformer out of service':'all in service'}`,'',sh.toFixed(4),'',sts?'The 33 kV busbars operate in parallel, so the load is shared equally.':'From the feeders on each section. The bus-section circuit breakers are open, and the load of a lost section moves to one adjacent section.');
  cal('lmx','Largest load on one transformer in that condition','MVA','{need}*{shx}');cal('lpc','Largest transformer loading in that condition','% of rating','{lmx}/{m}*100');
  const lim=I.sec=='N'||n==1?100:130;chk('kld',`Largest transformer loading is not more than ${lim}%`,lim==130?'{lpc}<={ovl}':'{lpc}<=100','SDI501|5.3, Table 2|14',lim==130?'More than 100% is a temporary overload. The transformer supplier must confirm it.':'');
  if(V.lpc>100&&lim==130)W.push(['SDI501|5.3, Table 2|14',`If one transformer is out of service in year ${I.years}, a different transformer has a load of ${Math.round(V.lpc)}% of its rating. This is a temporary overload. Confirm how long the transformer can supply it, and plan how to move load.`])}
 inp('pf','Load power factor','',I.pf);cal('mvar','Reactive support to get a power factor of 0.95','MVAr','{need}*MAX(0,SQRT(1-{pf}^2)-{pf}*SQRT(1-0.95^2)/0.95)','SDI501|8.1.2|30','Space for a capacitor bank is not in the layout.');
 sec='Currents and ratings';
 inp('kv1','Primary voltage','kV',p);inp('kv2','Secondary voltage','kV',s);
 cal('i1','Transformer primary current at rating','A','{m}*1000/(SQRT(3)*{kv1})');cal('i2','Transformer secondary current at rating','A','{m}*1000/(SQRT(3)*{kv2})');
 cal('i2o','Transformer secondary current at overload','A','{i2}*{ovl}/100','SDI501|7.5|27');
 std('srate','Secondary busbar and transformer circuit breaker rating','A',o.srate,sts?'SDI501|Table 8|27':'SDI501|Table 2|15');
 chk('ksr','Secondary rating is sufficient',o.multi?'{srate}>={i2o}/2':'{srate}>={i2o}','SDI501|7.5|27',o.multi?'Each transformer supplies two sections.':'');
 if(sts&&o.srate>2500)W.push(['SDI501|Table 8|27','A 120 MVA transformer at 130% needs more than 2500 A at 33 kV. SDI 501 Table 8 shows 33 kV transformer bays only up to 2500 A. An engineer must set the overload limit or select special switchgear.']);
 cal('ibus','Primary busbar current, firm load plus the overload of one transformer','A','(MAX({firm},{m})+{m}*({ovl}/100-1))*1000/(SQRT(3)*{kv1})','','A cautious value: it puts all load on one busbar section.');
 const prate=up(Math.max(V.ibus,V.i1*1.3),T8[p])||3150;std('prate','Primary busbar rating selected','A',prate,'SDI501|Table 8|27');chk('kpr','Primary busbar rating is sufficient','{prate}>={ibus}','SDI501|Table 8|27');
 const nfd=o.secs.reduce((a,b)=>a+b,0);
 if(!sts){std('ifd','Diversified feeder load','A',220,'SDI501|8.4, Table 2|32');cal('fneed','Feeders necessary for the design load','','ROUNDUP({need}/(SQRT(3)*{kv2}*{ifd}/1000),0)','SDI501|8.4|32')}
 else{asm('ifd','Load on each 33 kV feeder','A',600,'SDI 501 does not give a value for 33 kV feeders.');cal('fneed','Feeders necessary for the design load','','ROUNDUP({need}/(SQRT(3)*{kv2}*{ifd}/1000),0)')}
 std('nfd','Feeder circuit breakers installed','',nfd,sts?'SDI501|5.4|16':'SDI501|Table 2|15');chk('kfd','Feeder quantity is sufficient','{nfd}>={fneed}','SDI501|8.4|32');
 sec='Fault levels';
 inp('flt','Three-phase fault level at the primary busbar','kA',I.flt);std('sc1','Primary equipment short-circuit rating (1 s)','kA',SC[p],'SDI501|8.3, Table 10|31');chk('ksc1','Primary fault level is within the rating','{flt}<={sc1}','SDI501|Table 10|31');
 std('cf','Voltage factor for the maximum fault level','',1.1,'PDI1000|5.9.2, Tables 3 and 4');cal('zs','Source impedance on 100 MVA','pu','{cf}*100/(SQRT(3)*{kv1}*{flt})','','The fault level that you give must be the maximum value.');row(sec,'zt','Transformer impedance on 100 MVA','pu',o.zstd?'standard':'assumed',o.Z,o.zstd?'SDI501|7.3.1, Table 6|25':'',o.zstd?'Standard minimum value':'SDI 501 Table 6 does not have this transformer.');
 cal('f1','Secondary fault level, one transformer','kA','{cf}*100/(SQRT(3)*{kv2}*({zs}+{zt}))','','Impedances are added as magnitudes. The transformer correction factor of IEC 60909 is not included.');
 std('sc2','Secondary equipment short-circuit rating (1 s)','kA',SC[s],'SDI501|Table 10|31');
 if(n>1)cal('f2','Secondary fault level, two transformers in parallel','kA','{cf}*100/(SQRT(3)*{kv2}*({zs}+{zt}/2))');
 if(!sts){std('flim','Maximum design fault level','kA',13.1,'SDI501|Table 10|31');chk('kf1','Fault level is within the limit with split busbars','{f1}<={flim}','SDI501|5.3|14');
  if(n>1)row(sec,'kf2','Is parallel operation within the limit?','','calc','IF({f2}<={flim},"Yes","No: keep the busbars split")','SDI501|5.3|14')}
 else{cal('fa','Secondary fault level, all transformers in parallel','kA','{cf}*100/(SQRT(3)*{kv2}*({zs}+{zt}/{n}))');chk('kf1','Fault level is within the rating, all in parallel','{fa}<={sc2}','SDI501|Table 10|31')}

 // layout
 const cp=panelList(I,{p,s,n,ult,bus,nf,txcb}),LO=layout(I,o,{p,s,n,ult,bus,nf,txcb,prate,cp}),TG=LO.G;
 sec='Primary busbar';
 const vw=I.coast=='yes'?1:.5;std('vw','Transverse wind speed for the rating','m/s',vw,'SDI517|5.2.2, Table 1|6');std('ta','Ambient temperature','°C',40,'SDI517|Table 4|7');std('tc','Maximum conductor temperature','°C',90,'SDI517|5.2.2(h)|7');std('em','Emissivity and solar absorption, grey conductor','',.8,'SDI517|Tables 2 and 3|7');std('sun','Solar radiation','W/m²',1000,'SDI517|5.2.2(c)|6');
 const amp=([D,w])=>{const d=D/1000,A=Math.PI*(D-w)*w,Re=d*vw*1.03/2.035e-5,qc=Math.max(1.01+1.35*Re**.52,.754*Re**.6)*.0286*50,qr=17.8*d*.8*(3.63**4-3.13**4);return Math.sqrt((qc+qr-800*d)/(3.93e-8/(A*1e-6)*1.03))};
 const nsp=bus=='tail'?0:LO.needSpan,tube=TUBE.find(t=>amp(t)>=Math.max(V.ibus,V.i1)&&t[2]>=nsp)||TUBE[5],twin=amp(tube)<V.ibus;
 std('od','Tube outside diameter','mm',tube[0],'SDI517|Annexure 1');std('wt','Tube wall thickness','mm',tube[1],'SDI517|Annexure 1');
 cal('ta2','Tube cross-section','mm²','PI()*({od}-{wt})*{wt}');cal('re','Reynolds number','','{od}/1000*{vw}*1.03/0.00002035','','Air properties at 65 °C');
 cal('qc','Heat lost by convection','W/m','MAX(1.01+1.35*{re}^0.52,0.754*{re}^0.6)*0.0286*({tc}-{ta})','SDI517|5.2.2(a)|6','IEEE 605 method');
 cal('qr','Heat lost by radiation','W/m','17.8*{od}/1000*{em}*((({tc}+273)/100)^4-(({ta}+273)/100)^4)','SDI517|5.2.2(a)|6');cal('qs','Heat gained from the sun','W/m','{em}*{sun}*{od}/1000','SDI517|5.2.2(c)|6');
 asm('res','Resistivity of 6101-T6 at 90 °C','Ωm x 10^-8',3.93,'55% IACS');asm('skin','Skin effect factor','',1.03);
 cal('amp','Tube current rating','A','SQRT(({qc}+{qr}-{qs})/({res}*10^-8/({ta2}*10^-6)*{skin}))','SDI517|5.2.2(a)|6');chk('kamp','Tube rating is sufficient','{amp}>={ibus}','SDI517|5.2.2|6');
 std('pc','Phase centres of the busbar','m',mm('c'),'SDI527|4, Table 1');asm('pkf','Peak factor','',2.5,'Peak current divided by RMS current');
 cal('fsc','Short-circuit force on the middle phase','N/m','SQRT(3)/2*2*10^-7*({pkf}*{sc1}*1000)^2/{pc}','SDI517|5.3.1|7','Rated fault level is used, not the actual fault level.');
 std('vu','Ultimate wind speed','m/s',48,'SDI518|5.2.3');cal('fw','Wind force','N/m','0.5*1.2*{vu}^2*1.2*{od}/1000','SDI518|5.2.3','Drag factor 1.2 is assumed.');
 {const k=up(nsp*(V.fsc+V.fw)/500,[10,12.5,16,20,25])||25;if(k==10)std('ins','Insulator strength','kN',10,'SDI517|Annexure 1');else{sel('ins','Insulator strength','kN',k,`SDI 517 uses 10 kN insulators. This busbar needs a stronger class, because no support can stand below the connections of a bay (${nsp.toFixed(1)} m).`);W.push(['SDI517|Annexure 1',`The busbar supports are up to ${nsp.toFixed(1)} m apart at each bay, so they need ${k} kN insulators. SDI 517 uses 10 kN insulators. Confirm the insulator class, or select a busbar arrangement with supports nearer to each other.`])}}asm('insf','Part of the insulator strength used','',.5,'Safety factor of 2');std('smax','Maximum unsupported length of the tube','m',tube[2],'SDI517|Annexure 1');
 cal('span','Maximum support spacing','m','MIN({smax},{ins}*1000*{insf}/({fsc}+{fw}))','SDI517|5.3.1|7');LO.span(V.span);LO.drawBus();LO.tagAll();if(bus!='tail'){cal('spa','Largest support spacing in the layout','m',LO.maxSpan.toFixed(3),'','The tool measures the 3D model.');chk('kspn','Busbar supports are not too far apart','{spa}<={span}+0.001','SDI517|5.3.1|7')}
 if(twin)W.push(['SDI517|Annexure 1','No single tube in the table carries the total busbar current. Use two tubes, or show that load does not go through one section.']);

 sec='Transformer size';
 row(sec,'txl','Transformer length',"m",TG.real?'standard':'assumed',+(TG.l1+TG.l2).toFixed(2),TG.r+'|',TG.real?'':'No drawing shows this rating. The tool scales the nearest drawing.');row(sec,'txw','Transformer width','m',TG.real?'standard':'assumed',+(TG.a+TG.b).toFixed(2),TG.r+'|',o.m==60?'The radiator size is scaled from the drawing.':'');asm('tmass','Transformer mass with oil','t',TXM[o.m],'Replace it with the vendor value.');
 sec='Oil containment and fire separation';
 row(sec,'oil','Oil volume of one transformer','L',o.oilstd?'standard':'assumed',o.oil,o.oilstd?'SDI540|5.3.4':'',o.oilstd?'Typical minimum value':'Replace it with the nameplate value.');
 inp('rain','Rain, 1 in 20 years, 24 hours','mm',I.rain);cal('ba','Bund area','m²',`${LO.bw.toFixed(2)}*${LO.bl.toFixed(2)}`,'','From the layout');
 cal('bv','Minimum bund volume','m³','MAX(1.5*{oil}/1000,{oil}/1000+{rain}/1000*{ba})','SDI540|5.3.4');asm('plin','Part of the bund that the transformer base fills','%',30);
 cal('bh','Minimum bund wall height','m','ROUNDUP({bv}/({ba}*(1-{plin}/100)),1)','SDI540|5.3.4','AS 1940 crest locus is not checked.');
 row(sec,'sept','Bund to bund separation without a wall','m','standard',LO.sepT,'SDI503|5.5.2');cal('gapt','Bund to bund distance in the layout','m',String(+LO.gapT.toFixed(2)));
 row(sec,'fwall','4 hour fire wall between transformers','','calc','IF({gapt}<{sept},"Necessary: in the layout","Not necessary")','SDI503|5.5.2');
 row(sec,'sepb','Bund to building separation, '+(I.wall2h=='yes'?'building wall with a 2 hour rating':'non-combustible wall'),'m','standard',LO.sepB,'SDI503|5.5.2');cal('gapb','Bund to building distance in the layout','m',String(+LO.gapB.toFixed(2)));chk('kgb','Building separation is sufficient','{gapb}>={sepb}','SDI503|5.5.2');
 LO.finishBunds(V.bh);

 sec='Layout and clearances';
 const cc=(i,l,a,b,r,q)=>{std(i+'r',l+': minimum','m',b,r,q);cal(i+'a',l+': in the layout','m',String(+a.toFixed(3)));chk('k'+i,l,`{${i}a}>={${i}r}`,r)};
 if(bus!='tail'){cc('bay','Bay centres with a bus section',LO.minSec,mm('sec'),'SDI527|Annexure 2|17');if(LO.minBay<99)cc('bay2','Bay centres without a bus section',LO.minBay,mm('bay'),'SDI527|Annexure 2|17')}
 const live=LO.O.filter(a=>['con','bus','bl'].includes(a.k)),by=[...new Set(LO.O.filter(a=>a.k=='bus').map(a=>+a.a[1].toFixed(3)))].sort((a,b)=>a-b),rd=LO.O.find(a=>a.k=='road'),gt=LO.O.find(a=>a.k=='gate');
 if(by.length>1)cc('phc','Phase centres of the busbar',Math.min(...by.slice(1).map((y,i)=>y-by[i])),mm('c'),'SDI527|4, Table 1','The tool measures the 3D model.');cc('hgt','Height of the lowest live part',Math.min(...live.map(a=>Math.min(a.a[2],a.b[2])-a.r)),mm('S'),'SDI527|4, Table 1','Section safety clearance. The tool measures the 3D model.');
 cc('fen','Live parts to the mesh fence',LO.liveFence,mm('S'),'SDI527|4.2, Table 2');cc('rd','Live parts to the road',LO.liveRoad,3,'SDI527|4.6','Mobile plant distance');
 cc('road','Road width',rd.dy,5.2,'SDI514|5.5.13.2, Table 2');cc('gate','Vehicle gate width',gt.dy,6.1,'SDI524|5.7.3');
 cal('area','Area inside the fence','m²',`${LO.w.toFixed(2)}*${LO.d.toFixed(2)}`);
 if(I.sw>0&&I.sd>0){inp('sw','Site width available','m',I.sw);inp('sd','Site depth available','m',I.sd);chk('kfit','The layout fits the site',`AND({sw}>=${LO.w.toFixed(2)},{sd}>=${LO.d.toFixed(2)})`,'','The tool also tries the layout turned by 90 degrees.');
  if(V.kfit!='OK'&&I.sw>=LO.d&&I.sd>=LO.w)W.push(['','The layout fits only if you turn it by 90 degrees.'])}

 sec='Earthing';
 inp('rho','Soil resistivity','Ωm',I.rho);inp('ef','Earth fault current, primary','kA',I.ef);inp('spl','Part of the current that goes into the soil','%',I.split);inp('tcl','Fault clearing time','s',I.tclr);
 cal('ig','Grid current','A','{ef}*1000*{spl}/100');std('dep','Grid depth','m',.5,'EDI516|5.7.1.1');
 const duty=(sts?EDUTYS:EDUTY)[p];std('ed','Earth fault duty for the conductor','kA',duty[0],'EDI516|Table 5-2');std('et','Duration for the conductor','s',duty[1],'EDI516|Table 5-2');std('e70','Part of the duty for buried bare conductor','%',70,'EDI516|5.2.7.1');
 cal('kcu','Copper withstand at 250 °C from 25 °C, 1 s','kA/mm²','SQRT(3.42*10^-4/(0.00381*1.78)*LN((242+250)/(242+25)))','EDI516|5.2.7.1','Bolted or compression joints. IEEE 80 equation, hard-drawn copper.');
 cal('amin','Minimum conductor area','mm²','{ed}*{e70}/100*SQRT({et})/{kcu}','EDI516|5.2.7.1');
 const cu=up(V.amin,[95,120,150,185,240,300]);std('acu','Conductor area selected, bare copper','mm²',cu,'EDI516|5.7.1.1','95 mm² is the standard size.');chk('kcu2','Conductor area is sufficient','{acu}>={amin}','EDI516|5.2.7.1');
 asm('rock','Crushed rock resistivity, wet','Ωm',I.rock,'Confirm it with EDI 516.');std('hs','Crushed rock thickness','m',.1,'SDI523|5.5, Figure 2');
 cal('cs','Surface layer factor Cs','','1-0.09*(1-{rho}/{rock})/(2*{hs}+0.09)','EDI001|5.3.1|25','IEEE 80 equation');
 cal('vt','Touch voltage limit in the substation, 70 kg','V','0.157/SQRT({tcl})*(1000+1.5*{cs}*{rock})','EDI001|5.3.1, Table 5-10|25');cal('vs','Step voltage limit in the substation, 70 kg','V','0.157/SQRT({tcl})*(1000+6*{cs}*{rock})','EDI001|Table 5-10|25');
 cal('vtp','Touch voltage limit at the fence, 50 kg, soil surface','V','0.116/SQRT({tcl})*(1000+1.5*{rho})','EDI001|Table 5-10|25');
 sel('strip','Width of the crushed rock strip outside the fence','m',1.2,'The tool adds this strip. A person who touches the fence from the outside stands on it.');cal('vfr','Touch voltage limit at the fence, 50 kg, on the strip','V','0.116/SQRT({tcl})*(1000+1.5*{cs}*{rock})','EDI001|Table 5-10|25');
 const dc=Math.sqrt(4*cu/Math.PI/.75)/1000,Lx=LO.w+2,Ly=LO.d+2;let G,D;
 for(D=10;D>=2.5;D-=.5){const nr=4+2*Math.floor(Lx/(2*D))+2*Math.floor(Ly/(2*D));G={Lx,Ly,D,rho:I.rho,d:dc,h:.5,rl:3,nr,ig:V.ig};if(gridCalc(G).Em<=Math.min(V.vt,V.vfr))break}
 if(D<2.5){D=2.5;G.D=D}const gc=gridCalc(G);LO.earth(D,G.nr);
 cal('lx','Grid length','m',Lx.toFixed(2),'','1 m outside the fence');cal('ly','Grid width','m',Ly.toFixed(2));sel('D','Mesh spacing selected','m',D,'The tool selects the largest spacing that passes, from 10 m to 2.5 m.');
 sel('dc','Conductor diameter','m',+dc.toFixed(5),'Stranded, 75% fill');sel('nr','Earth rods, 3 m','',G.nr);
 cal('lc','Total grid conductor','m','(ROUNDUP({ly}/{D},0)+1)*{lx}+(ROUNDUP({lx}/{D},0)+1)*{ly}','','The real spacing is not larger than the selected spacing.');cal('lr','Total rod length','m','{nr}*3');
 cal('ng','Geometric factor n','','2*{lc}/(2*({lx}+{ly}))*SQRT(2*({lx}+{ly})/(4*SQRT({lx}*{ly})))','','IEEE 80 method');
 cal('km','Mesh factor Km','','(LN({D}^2/(16*{dep}*{dc})+({D}+2*{dep})^2/(8*{D}*{dc})-{dep}/(4*{dc}))+1/SQRT(1+{dep})*LN(8/(PI()*(2*{ng}-1))))/(2*PI())');cal('ki','Irregularity factor Ki','','0.644+0.148*{ng}');
 cal('lm','Effective length LM','m','{lc}+(1.55+1.22*3/SQRT({lx}^2+{ly}^2))*{lr}');cal('emv','Mesh touch voltage','V','{rho}*{km}*{ki}*{ig}/{lm}');chk('kem','Touch voltage in the substation is within the limit','{emv}<={vt}','EDI001|5.3.1|25');chk('kfn','Touch voltage at the fence, from the outside, is within the limit','{emv}<={vfr}','EDI001|5.3.1|25','The mesh voltage is a cautious value for the fence.');
 cal('ks','Step factor Ks','','(1/(2*{dep})+1/({D}+{dep})+(1-0.5^({ng}-2))/{D})/PI()');cal('esv','Step voltage','V','{rho}*{ks}*{ki}*{ig}/(0.75*{lc}+0.85*{lr})');chk('kes','Step voltage is within the limit','{esv}<={vs}','EDI001|5.3.1|25');
 cal('rg','Grid resistance','Ω','{rho}*(1/({lc}+{lr})+1/SQRT(20*{lx}*{ly})*(1+1/(1+{dep}*SQRT(20/({lx}*{ly})))))');cal('epr','Earth potential rise','V','{ig}*{rg}');
 chk('kepr','Earth potential rise is safe outside the fence without a study','{epr}<={vtp}','EDI001|5.3.2|26','If this check is not OK, calculate the touch, step and transfer voltages outside the fence.');
 if(V.kepr!='OK')W.push(['EDI001|5.3.2|26',`The earth potential rise is ${Math.round(V.epr).toLocaleString('en-AU')} V. The public touch limit on soil is ${Math.round(V.vtp)} V. Before approval, a study must include the area outside the fence: water pipes, metal fences, telephone cables, low voltage neutrals and adjacent buildings.`]);

 const X={I,p,s,o,n,ult,bus,nf,txcb,V,W,L:LO,cp,nfd,tube,row:(...a)=>row(sec,...a),std,asm,sel,cal,chk,inp,sec:t=>sec=t},PR=secondary(X);
 sec='Lightning and surge protection';
 std('sph','Rolling sphere radius','m',SPH[p],'SDI520|Annexure C, Table 11|30','For a ground flash density of 3 and the area of one mast. Calculate it again for the site.');std('mh','Mast height','m',20,'SDI520|4.2');
 LO.masts(SPH[p],20);cal('nm','Masts in the layout','',String(LO.nMast),'','The tool tests '+LO.nPts+' equipment points against the sphere from 144 directions.');cal('npt','Points that a sphere can touch','',String(LO.nBad));cc('ml','Masts to live parts',LO.mastLive,5,'SDI520|4.2');cc('obj','Equipment, masts and buildings to the fence',LO.fenceGap(),2,'SDI524|5.10|12','A person can use an object near the fence to climb over it.');chk('kls','All test points are protected','{npt}=0','SDI520|4.2');
 [p,s].forEach((k,j)=>{std('ur'+j,`Surge arrester rated voltage, ${k} kV`,'kV',ARR[k][0],'SDI520|Table 4','Effectively earthed system');std('li'+j,`Lightning impulse withstand, ${k} kV`,'kV',LIWV[k],'SDI501|8.3, Table 10|31')});
 sec='Auxiliary supplies';
 const aux=I.afic=='no'||V.firm<=70&&V.firm>50?315:V.firm<=50?200:500;std('aux','Auxiliary transformer','kVA',aux,'SDI501|Table 11|33');std('naux','Auxiliary transformers','',LO.nAux,sts?'SDI511|5.2.1|5':'SDI511|5.2.3|5',sts?'Two supplies, from the tertiary windings of two power transformers.':`It has its own ${s} kV circuit breaker. The backup is a street supply with a changeover.`);
 const big=sts||p==132&&V.firm>20;std('ah','110 V battery, two systems','Ah',big?300:200,'SDI501|9.1.5, Table 12');std('chg','110 V battery charger','A',big?35:25,'SDI501|Table 12');std('b48','48 V battery','Ah',200,'SDI501|Table 12');

 const CV=civil(X);LO.dig();LO.foot(CV.D);
 // warnings
 if(o.st=='deviation')W.push(['SDI505|5.1|5','This arrangement is not in SDI 501 Table 1. A deviation needs written approval, and it must give an equal or better risk-cost benefit.']);
 if(sts)W.push(['SDI501|5.4|16','SDI 501 does not give fixed quantities for subtransmission substations. The design must be specific to the site.']);
 if(bus=='ring'||bus=='double')W.push([`SDI501|${bus=='ring'?'5.2.2':'5.2.3'}|${bus=='ring'?11:12}`,`A ${bus} busbar is permitted only if a risk-cost analysis supports it.`]);
 if(bus=='tail')W.push(['SDI501|5.2.4|13','Tail-ended transformers have no primary circuit breaker. Use an intertrip, a fault thrower or distance protection.'+(I.nf!=ult?` The tool uses ${ult} incoming feeders, one for each transformer.`:'')]);
 if(bus=='ring'&&(nf!=ult||nf<2||nf>3))W.push(['SDI501|5.2.2|12','A ring busbar works best with two or three pairs of feeders and transformers. This design does not have equal pairs.']);
 if(!txcb&&bus=='single')W.push(['SDI501|5.2.1 and 6.2|11','The transformer bays have motorised disconnectors, not circuit breakers. Confirm the switching duty and the protection scheme.']);
 if(!o.zstd)W.push(['SDI501|Table 6|25',`SDI 501 Table 1 permits ${o.m} MVA at ${I.pair} kV, but Table 6 gives no impedance for it. The tool uses an assumed value.`]);
 if(o.m==45&&!sts)W.push(['SDI501|Table 2|15',s==11?'Table 2 gives a total of 22 feeder circuit breakers for 3 x 45 MVA, but the six sections add up to 24. The tool uses the section values.':'Table 2 gives a total of 11 feeder circuit breakers for 3 x 45 MVA, but the three sections add up to 15. The tool uses the section values.']);
 if(I.afic=='yes'&&V.firm==70)W.push(['SDI501|Table 11|33','At a firm capacity of 70 MVA, two rows of Table 11 apply (315 kVA and 500 kVA). The tool uses 315 kVA.']);
 if(!o.ok)W.unshift(['SDI501|5.1|10',`The capacity of ${o.cap} MVA is less than the load of ${o.need.toFixed(1)} MVA. Select a different option.`]);
 W.push(['SDI501|6.2|20','A probabilistic analysis of load at risk is necessary before the final configuration.']);
 const checks=C.filter(r=>r.kind=='check');
 // real = the result depends on the inputs; sized = the tool selected a size that passes; layout = the tool set the dimension
 checks.forEach(c=>c.cls=/^k(cap|sr|pr|amp|cu2|em|fn|ct|vt|ls|kn|[bdtp](post|disc|bus|gan|mast))$/.test(c.id)?'sized':/^k(bay2?|phc|hgt|fen|rd|road|gate|gb|ml|spn|obj)$/.test(c.id)?'layout':'real');
 // equipment list
 // All quantities come from the device list and the switchgear panels of the layout. The single line diagram reads the same two lists.
 const E=[],q=(item,num,spec,ref)=>num&&E.push({item,num,spec,ref:ref||''}),ncb=LO.num('cb'),new_=n-o.reuse,VG=sts?'YNyn0d1':'';
 q('Power transformer, new',new_,`${I.pair} kV, ${o.m} MVA, ${o.Z} pu on 100 MVA, on-load tap changer${VG?', '+VG:''}`,'SDI501|Table 6|25');q('Power transformer, existing',o.reuse,`${o.m} MVA, keep and verify the condition`);
 q(`${p} kV circuit breaker, 3-phase`,ncb,`${prate} A, ${SC[p]} kA for 1 s`,'SDI501|Tables 8 and 10|27');q(`${p} kV disconnector, 3-phase`,LO.num('ds'),`${prate} A`,'SDI501|Table 8|27');q(`${p} kV current transformer, 1-phase`,3*LO.num('ct'),`${CTS(p)}`,'PDI1000|Tables 34 and 35|46');q(`${p} kV voltage transformer, 1-phase`,3*LO.num('vt'),`${p} kV`);
 q(`${p} kV surge arrester, 1-phase`,3*LO.num('sa'),`Ur ${ARR[p][0]} kV`,'SDI520|Table 4');if(bus!='tail')q(`${p} kV busbar support insulator`,LO.O.filter(a=>a.k=='pi').length,`${V.ins} kN`,'SDI517|Annexure 1');q(`${p} kV tube busbar`,Math.ceil(LO.tubeLen),`${tube[0]} x ${tube[1]} mm 6101-T6, metres`,'SDI517|Annexure 1');
 q(`${s} kV feeder panel`,LO.panels('f'),`${sts?1250:630} A, ${SC[s]} kA`,'SDI501|Table 2|15');q(`${s} kV transformer panel`,LO.panels('tx'),`${o.srate} A, ${SC[s]} kA`,'SDI501|Table 2|15');q(`${s} kV bus-section circuit breaker`,LO.panels('bs'),`${o.srate} A`,'SDI501|Table 2|15');q(`${s} kV busbar riser panel`,LO.panels('r'),`${o.srate} A`);q(`${s} kV busbar voltage transformer panel`,LO.panels('vt'),`${s} kV`);q(`${s} kV auxiliary transformer panel`,LO.panels('aux'),`${SC[s]} kA`,'SDI511|5.2.3|6');q(`${s} kV spare panel`,LO.panels('s'),'Space or spare');
 q('Auxiliary transformer',LO.nAux,`${aux} kVA`,'SDI501|Table 11|33');q('110 V battery and charger',2,`${big?300:200} Ah, ${big?35:25} A`,'SDI501|Table 12');q('48 V battery and charger',1,'200 Ah, 25 A','SDI501|Table 12');
 q('Oil bund',n,`${LO.bw.toFixed(1)} x ${LO.bl.toFixed(1)} x ${V.bh} m`,'SDI540|5.3.4');q('Fire wall, 4 hour',LO.nWall,`${LO.wallH.toFixed(1)} m high`,'SDI503|5.5.2');q('Oil and water separator',1,'10 mg/L maximum discharge','SDI540|5.2');q('Lightning mast',LO.nMast,'20 m','SDI520|4.2');
 q('Earth grid conductor',Math.ceil(V.lc),`${cu} mm² bare copper, metres`,'EDI516|5.7.1.1');q('Crushed rock strip outside the fence',Math.ceil(2*(LO.w+LO.d)),'1.2 m wide, 100 mm thick, metres','EDI001|5.3.1|25');q('Earth rod',G.nr,'3 m copper-clad','EDI516|5.7.1.2');q('Security fence',Math.ceil(2*(LO.w+LO.d)),'3.25 m effective height, metres','SDI524|5.4.2');q('Switchroom and control building',1,`${LO.bdw.toFixed(1)} x ${LO.bdd.toFixed(1)} m`,'SDI510|6.1|22');
 PR.E.forEach(a=>q(...a));CV.E.forEach(a=>q(...a));
 return{I,p,s,o,opts,PR,CV,T:[...PR.T,...CV.T],n,ult,bus,nf,txcb,V,C,W,E,checks,L:LO,tube,prate,ncb,nfd,cu,D,aux,VG}}
