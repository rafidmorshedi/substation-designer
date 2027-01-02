/* DRAWINGS: each drawing is a list of lines, rectangles, circles and text. SVG and DXF use the same list. */
const esc=t=>String(t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function Pen(){const P=[];return{P,l:(x1,y1,x2,y2,c='eq',f)=>P.push({k:'l',x1,y1,x2,y2,c,f}),r:(x,y,w,h,c='eq',f)=>P.push({k:'r',x,y,w,h,c,f}),c:(x,y,r,c='eq',f)=>P.push({k:'c',x,y,r,c,f}),t:(x,y,s,t,a='middle',c='tx',f)=>P.push({k:'t',x,y,s,t:String(t),a,c,f})}}
// SINGLE LINE DIAGRAM: it reads the device list (L.dev) and the switchgear panels (L.sw) of the 3D layout.
// It does not decide what equipment there is. Each symbol has the number of its device.
function sld(M){
 const{o,p,s,n,bus,L}=M,A=Pen(),v1='v1',v2='v2',bay=b=>L.dev.filter(d=>d.bay==b),dot=(x,y,c=v1,f)=>A.c(x,y,.28,c+' dot',f);
 // one device on a vertical line. y is the centre; the symbol draws its own piece of line, from y-h to y+h
 const sym=(d,x,y,h,side=1,c=v1)=>{const f=d.fut,tx=(t,X=x+side*1.7,a=side>0?'start':'end')=>A.t(X,y+.4,1.15,t,a,'tx',f);
  if(d.k=='cb'){A.l(x,y-h,x,y+h,c,f);A.r(x-.9,y-.9,1.8,1.8,c+' cbx',f);tx(d.tag)}
  else if(d.k=='ds'){A.l(x,y-h,x,y-1.1,c,f);A.l(x-.5,y-1.1,x+.5,y-1.1,c,f);A.l(x,y+1.1,x-side*1.2,y-.9,c,f);A.l(x,y+1.1,x,y+h,c,f);tx(d.tag)}
  else if(d.k=='ct'){A.l(x,y-h,x,y+h,c,f);A.c(x,y,.9,c,f);tx(d.tag)}
  else if(d.k=='sa'||d.k=='vt'){A.l(x,y-h,x,y+h,c,f);dot(x,y,c,f);A.l(x,y,x-3.4,y,c,f);if(d.k=='sa'){A.l(x-3.4,y,x-3.4,y+.5,c,f);A.r(x-3.9,y+.5,1,1.7,c,f);A.l(x-3.4,y+2.2,x-3.4,y+2.7,c,f);[.8,.5,.2].forEach((w,i)=>A.l(x-3.4-w,y+2.7+i*.3,x-3.4+w,y+2.7+i*.3,c,f));A.t(x-4.5,y+1.7,1.15,d.tag,'end','tx',f)}else{A.c(x-4.1,y,.75,c,f);A.c(x-5.1,y,.75,c,f);A.t(x-6.3,y+.4,1.15,d.tag,'end','tx',f)}}};
 const stp=k=>k=='sa'?5:4.4,chain=(D,x,y)=>{D.forEach(d=>{const h=stp(d.k)/2;sym(d,x,y+h,h);y+=2*h});return y},len=D=>D.reduce((a,d)=>a+stp(d.k),0);
 // a circuit breaker with its disconnectors along a busbar
 const inBus=(b,x,y)=>{const D=bay(b).sort((a,b)=>a.x-b.x),w=4.6;D.forEach((d,i)=>{const X=x+(i-(D.length-1)/2)*w,f=d.fut;if(d.k=='cb'){A.l(X-w/2,y,X+w/2,y,v1,f);A.r(X-.9,y-.9,1.8,1.8,v1+' cbx',f)}else{A.l(X-w/2,y,X-1.1,y,v1,f);A.l(X-1.1,y-.5,X-1.1,y+.5,v1,f);A.l(X+1.1,y,X-.9,y-1.2,v1,f);A.l(X+1.1,y,X+w/2,y,v1,f)}A.t(X,y+2.6,1.05,d.tag,'middle','tx',f)});return D.length*w/2};
 const cols=L.cols,N=cols.length,pit=bus=='double'?38:bus=='tail'?27:31,sw=L.sw.filter(a=>a.k!='r'),isF=k=>k.t!=null&&k.t>=n;
 // widths of the secondary busbar
 const sl=3.4,gp=3.2;let q=0;const pos=sw.map(a=>{if(a.k=='bs'){q+=gp;const x=q;q+=gp;return x}const x=q+sl/2;q+=sl;return x}),W2=q,W1=(N-1)*pit,px=cols.map((_,i)=>i*pit-W1/2),x0=-W2/2;
 const LD=k=>bay('L'+(k.f+1)),TD=k=>bay('T'+(k.t+1)).filter(d=>d.k!='tx'),sel=bus=='double'?2:0,top=9;
 const by=top+3+Math.max(0,...cols.filter(k=>k.f!=null).map(k=>{const D=LD(k);return len(D.slice(0,D.length-sel))}))+2,b2=bus=='double'?by+26:by,yc=(by+b2)/2;let yT=0;const bt={},tail=bus=='tail';
 // busbars
 if(!tail){const a=px[0]-(bus=='double'?25:bus=='ring'?27:12),b=px[N-1]+(bus=='double'?25:13),xs=[a,b],cut=L.dev.filter(d=>/^B\d/.test(d.bay)&&d.k=='cb');
  [by,...(bus=='double'?[b2]:[])].forEach((y,r)=>{const mine=bus=='double'?cut.filter(d=>Math.abs(d.y-L.Y[r?'b2':'b1'])<.01):cut;let u=a;mine.sort((a,b)=>a.x-b.x).forEach(d=>{const j=cols.filter(k=>k.x<d.x).length,X=j==0?px[0]-16:(px[j-1]+px[j])/2,h=3*4.6/2;A.l(u,y,X-h,y,v1+' busl');inBus(d.bay,X,y);u=X+h});A.l(u,y,b,y,v1+' busl');A.t(a,y-1.2,1.3,bus=='double'?'Busbar '+(r+1):'Busbar','start')});
  A.t(b+1.2,by+.5,1.5,`${p} kV`,'start','tx b');A.t(b+1.2,by+2.6,1.3,`${M.prate} A, ${SC[p]} kA`,'start');
  if(bus=='ring'){const y=3.4;A.l(a,by,a,y,v1);A.l(a,y,b,y,v1);A.l(b,y,b,by,v1)}
  if(bus=='double')L.dev.filter(d=>/^C\d/.test(d.bay)&&d.k=='cb').forEach(c=>{const x=c.x<cols[0].x?a+3:b-3,D=bay(c.bay).sort((a,b)=>a.y-b.y),h=(b2-by)/2/3;D.forEach((d,i)=>sym(d,x,by+h*(2*i+1),h,x<0?-1:1));dot(x,by);dot(x,b2)})}
 cols.forEach((k,i)=>{const x=px[i],f=isF(k);let y=top;
  if(k.f!=null){const ff=tail&&f,D=LD(k),H=D.slice(0,D.length-sel);A.t(x,y-1,1.5,'Line '+(k.f+1),'middle','tx b',ff);A.l(x-.9,y+1.6,x,y,v1,ff);A.l(x+.9,y+1.6,x,y,v1,ff);A.l(x,y,x,y+3,v1,ff);y=chain(H,x,y+3);
   if(bus=='double'){const X=x-8,m=yc-1.6;A.l(x,y,x,m,v1);A.l(x,m,X,m,v1);dot(X,m);const[a,b]=D.slice(-2);sym(a,X,by+(m-by)/2,(m-by)/2,-1);sym(b,X,m+(b2-m)/2,(b2-m)/2,-1);dot(X,by);dot(X,b2)}
   else if(!tail){A.l(x,y,x,by,v1);dot(x,by)}}
  if(k.t!=null){const D=TD(k),H=D.slice(sel);if(!tail)y=b2;
   if(bus=='double'){const X=x+8,m=yc+1.6;A.l(x,m,X,m,v1,f);A.l(x,m,x,b2,v1,f);dot(X,m,v1,f);const[a,b]=D;sym(a,X,by+(m-by)/2,(m-by)/2);sym(b,X,m+(b2-m)/2,(b2-m)/2);dot(X,by,v1,f);dot(X,b2,v1,f)}else if(!tail)dot(x,b2,v1,f);
   A.l(x,y,x,y+1,v1,f);y=chain(H,x,y+1);bt[k.t]={x,y,f};yT=Math.max(yT,y)}});
 // transformers
 const tb={};Object.entries(bt).forEach(([t,{x,y,f}])=>{t=+t;const Y=yT+3.6;A.l(x,y,x,Y-3.5,v1,f);A.c(x,Y-1.4,2.1,v1,f);A.c(x,Y+1.4,2.1,v2,f);A.l(x-3.2,Y+2.4,x+3,Y-3.2,'eq',f);A.l(x+3,Y-3.2,x+1.9,Y-2.9,'eq',f);A.l(x+3,Y-3.2,x+2.8,Y-2.1,'eq',f);
  A.t(x+4,Y-1.4,1.6,`T${t+1}${f?' (future)':t<o.reuse?' (existing)':''}`,'start','tx b',f);A.t(x+4,Y+.7,1.3,`${o.m} MVA, ${p}/${s} kV`,'start','tx',f);A.t(x+4,Y+2.5,1.3,`Z ${o.Z} pu${o.zstd?'':' (assumed)'}${M.VG?', '+M.VG:''}`,'start','tx',f);
  if(o.sts&&t<L.nAux){A.c(x-2.3,Y+.2,1.5,'eq',f);A.l(x-3.8,Y+.2,x-6,Y+.2,'eq',f);A.c(x-6.8,Y+.2,.8,'eq',f);A.c(x-7.9,Y+.2,.8,'eq',f);A.t(x-9.2,Y+.1,1.15,'AUX'+(t+1),'end','tx',f);A.t(x-9.2,Y+1.6,1.05,M.aux+' kVA','end','tx',f)}
  tb[t]={x,y:Y+3.5,f}});
 // secondary busbar, one position for each panel, in the order of the switchroom
 const nT=Object.keys(tb).length,y2=yT+3.6+3.5+nT*1.5+9,X=i=>x0+pos[i],secs=[...new Set(sw.map(a=>a.sec))];
 secs.forEach(c=>{const I=sw.map((a,i)=>a.sec==c&&a.k!='bs'?i:-1).filter(i=>i>=0),f=sw[I[0]].fut;A.l(X(I[0])-sl/2,y2,X(I[I.length-1])+sl/2,y2,v2+' busl',f)});
 sw.forEach((a,i)=>{const x=X(i),f=a.fut,box=(x,y)=>A.r(x-.8,y-.8,1.6,1.6,v2+' cbx',f);
  if(a.k=='tx'){const t=tb[a.t],yy=t.y+.8+(nT-1-a.t)*1.5+(a.t?0:0);A.l(t.x,t.y,t.x,yy,v2,f);A.l(t.x,yy,x,yy,v2,f);A.l(x,yy,x,y2,v2,f);if(L.sw.filter(b=>b.t===a.t).length>1)dot(t.x,yy,v2,f);box(x,y2-3.6);A.t(x+1.2,y2-3.2,1.05,a.n,'start','tx',f)}
  if(a.k=='f'||a.k=='aux'||a.k=='s'){A.l(x,y2,x,y2+(a.k=='s'?4.4:9),v2,f);box(x,y2+4);if(a.k=='f'){A.l(x-.7,y2+7.8,x,y2+9,v2,f);A.l(x+.7,y2+7.8,x,y2+9,v2,f);A.t(x,y2+11,1.2,a.n,'middle','tx',f)}else if(a.k=='s')A.t(x,y2+11,1,a.n,'middle','tx',f);else{A.c(x,y2+9.8,.8,v2,f);A.c(x,y2+10.9,.8,'eq',f);A.t(x,y2+13.6,1.1,a.n,'middle','tx',f);A.t(x,y2+15.2,1.05,M.aux+' kVA','middle','tx',f)}}
  if(a.k=='vt'){A.l(x,y2,x,y2+3.2,v2,f);A.c(x,y2+3.9,.7,v2,f);A.c(x,y2+4.9,.7,v2,f);A.t(x,y2+7.4,1.05,a.n,'middle','tx',f)}
  if(a.k=='bs'&&!a.loop){A.l(x-gp,y2,x+gp,y2,v2,f);box(x,y2);A.t(x,y2+2.4,1.05,a.n,'middle','tx',f);if(!o.sts)A.t(x,y2+3.9,1.05,'open','middle','tx',f)}
  if(a.loop){const y=y2+14,a0=x0,b=X(i-1)+sl/2,e=Math.max(b,X(sw.length-1)+sl/2)+1.5;A.l(a0,y2,a0-1.5,y2,v2);A.l(a0-1.5,y2,a0-1.5,y,v2);A.l(a0-1.5,y,e,y,v2);A.l(e,y,e,y2+1.6,v2);A.l(e,y2+1.6,X(i),y2+1.6,v2);A.l(X(i),y2+1.6,X(i),y2,v2);A.r(-.8,y-.8,1.6,1.6,v2+' cbx');A.t(0,y+2.4,1.05,a.n)}});
 secs.forEach(c=>{const i=sw.findIndex(a=>a.sec==c);A.t(X(i)-sl/2,y2+2,1.15,'S'+(c+1),'start','tx b',sw[i].fut)});
 A.t(x0+W2+2.4,y2+.5,1.5,`${s} kV`,'start','tx b');A.t(x0+W2+2.4,y2+2.6,1.3,`${o.srate} A, ${SC[s]} kA`,'start');
 return{P:A.P,legend:[['cb','v1','Circuit breaker (CB)'],['ds','v1','Disconnector (DS)'],['ct','v1','Current transformer (CT)'],['vt','v1','Voltage transformer (VT)'],['sa','v1','Surge arrester (SA)'],['l','v1',`${p} kV`],['l','v2',`${s} kV`],...(L.dev.some(d=>d.fut)?[['l','v1 fut','Future stage']]:[])],
  notes:['Each device has the same number on all drawings, in the lists and in the 3D file.',txcbNote(M),o.sts?`The ${s} kV busbars operate in parallel.`:`The ${s} kV bus-section circuit breakers are normally open.`,o.sts?'Auxiliary transformers connect to the tertiary windings (SDI 511).':'The backup for the auxiliary transformer is a street supply (SDI 511).','Not designed: earth switches, neutral earthing'+(M.VG?'.':' and vector group.')]}}
const txcbNote=M=>M.txcb||M.L.num('cb')?`Current transformers for ${M.p} kV protection are in the circuit breakers${M.L.num('ct')?', or are separate (CT)':''}.`:'The line circuit breakers are at the remote ends.';
const LAYER={gan:'v1',sa:'v1',vt:'v1',ct:'v1',cb:'v1 cbx',ds:'v1',dp:'v1',bl:'v1',con:'v1',bus:'v1 busl',st:'st',tank:'v1',pi:'v1',tx:'txf',rad:'txf',cons:'txf',bush:'v1',slab:'civ',bund:'civ',fw:'fw',bdg:'bld',roof:'civ',dock:'civ',pan:'v2',road:'road',fen:'fen',gate:'fen',aux:'txf',sepr:'civ',mast:'ms',eg:'eg',rod:'eg',cab:'v2'};
const hdim=(A,x1,x2,y,t)=>{A.l(x1,y,x2,y,'dm');A.l(x1,y-.5,x1,y+.5,'dm');A.l(x2,y-.5,x2,y+.5,'dm');A.t((x1+x2)/2,y-.45,1.05,t,'middle','tx')},vdim=(A,y1,y2,x,t)=>{A.l(x,y1,x,y2,'dm');A.l(x-.5,y1,x+.5,y1,'dm');A.l(x-.5,y2,x+.5,y2,'dm');A.t(x+.5,(y1+y2)/2+.35,1.05,t,'start','tx')};
const f1=v=>(Math.round(v*10)/10).toFixed(1);
// Equipment numbers on a plan
const tags=(A,M)=>{const L=M.L,ph=CL[M.p].c/1000,s=Math.max(.8,Math.min(1.1,L.d*.0105));L.dev.forEach(d=>{if(d.k=='tx')return;if(/^B\d/.test(d.bay)){const low=L.Y.b2&&Math.abs(d.y-L.Y.b2)<.01,o=d.k=='cb'?1.75:.95;A.t(d.x,low?d.y+ph+o+.7:d.y-ph-o,s,d.tag,'middle','tx hl',d.fut)}else if(d.bay=='C1')A.t(d.x-ph-.45,d.y+.3,s,d.tag,'end','tx hl',d.fut);else A.t(d.x+ph+.45,d.y+.3,s,d.tag,'start','tx hl',d.fut)})};
function plan(M,show={}){
 const L=M.L,A=Pen(),E=show.eg,skip={st:1,beam:1,plin:1,cpan:1,ctr:1,ptr:1,pit:1,pier:1,pad:1,roof:1,slab:1,cab:!show.cab,eg:!E,rod:!E,tank:1,pi:1,...(E?{con:1,bl:1,pan:1}:{})};
 const ord={road:0,bdg:1,bund:2},grey=a=>E&&!['eg','rod','mast','fen','gate'].includes(a.k);[...L.O].filter(a=>!skip[a.k]).sort((a,b)=>(ord[a.k]??5)-(ord[b.k]??5)).forEach(a=>{const c=grey(a)?(a.k=='road'?'road':'gh'):LAYER[a.k],f=a.fut;if(a.t=='b')A.r(a.x,a.y,a.dx,a.dy,c,f);else if(a.t=='c')A.c(a.x,a.y,Math.max(a.r,a.k=='rod'||a.k=='mast'?.35:0),c,f);else A.l(a.a[0],a.a[1],a.b[0],a.b[1],a.k=='cb'&&!E?'v1 cbb':c,f)});
 if(show.ls)L.O.filter(a=>a.k=='mast').forEach(m=>{const R=M.V.sph,H=20,h=CL[M.p].h1/1000,d=Math.sqrt(R*R-(R-H)**2)-Math.sqrt(R*R-(R-h)**2);A.c(m.x,m.y,d,'zone')});
 L.O.filter(a=>a.k=='mast').forEach(m=>A.t(m.x+(m.x>L.w-4?-.7:.7),m.y+.35,1,m.name,m.x>L.w-4?'end':'start','tx b hl'));
 L.cols.forEach(k=>{if(k.t!=null)A.t(k.x,(L.Y.bu+L.Y.be)/2+1.8,1.5,'T'+(k.t+1),'middle','tx b on hl',k.t>=M.n);if(k.f!=null)A.t(k.x,L.Y.g-1.2,1.2,'Line '+(k.f+1),'middle','tx b')});
 L.rooms.forEach(([x,w,t],i)=>{if(i)A.l(x,L.Y.bg,x,L.Y.bk,E?'gh':'bld');A.t(x+w/2,L.rows==2&&!i?L.Y.bg+1+L.pd+1.6:L.Y.bk-.7,i==2?.9:1.05,t,'middle','tx hl')});A.t(L.w-7,L.Y.rd+.4,1.1,'Road 5.2 m');A.t(.6,L.Y.rd+.4,1,'Gate','start');
 if(!E){tags(A,M);L.O.filter(a=>a.k=='aux').forEach((a,i)=>A.t(a.x+a.dx/2,a.y+a.dy+1,.75,'AUX'+(L.nAux>1?i+1:'')));L.O.filter(a=>a.k=='sepr').forEach(a=>A.t(a.x+a.dx/2,a.y+a.dy+.95,.75,'Separator'));const k=L.cols.find(k=>k.t===0);A.l(k.x+L.ofs,L.Y.be+.3,k.x+L.ofs,L.Y.rd-.2,'rem');A.l(k.x+L.ofs-.5,L.Y.rd-.9,k.x+L.ofs,L.Y.rd-.2,'rem');A.l(k.x+L.ofs+.5,L.Y.rd-.9,k.x+L.ofs,L.Y.rd-.2,'rem');
  for(let i=1;i<L.cols.length;i++)hdim(A,L.cols[i-1].x,L.cols[i].x,-2.2,f1(L.cols[i].x-L.cols[i-1].x)+' m');vdim(A,L.Y.be,L.Y.bg,L.w+1.6,f1(L.gapB)+' m')}
 hdim(A,0,L.w,-4.6,f1(L.w)+' m');vdim(A,0,L.d,L.w+5.4,f1(L.d)+' m');
 return{P:A.P,m:1,legend:E?[]:[['l','v1',`${M.p} kV conductors and equipment`],['r','v2',`${M.s} kV switchgear`],['r','fw','Fire wall, 4 hours'],['dot','ms','Lightning mast, 20 m'],['l','fen','Fence, 3.25 m'],['l','rem','Transformer removal path'],...(L.dev.some(d=>d.fut)?[['l','v1 fut','Future stage']]:[])],
  notes:['Dimensions are in metres, to the centre of the equipment.','Transformer sizes are from the standard drawings. Other equipment sizes are assumed.',`Phase distance ${CL[M.p].c/1000} m. Lowest live part ${f1(M.V.hgta)} m. Minimum section clearance ${(CL[M.p].S/1000)} m (SDI 527).`,'No object is nearer than 2 m to the fence (SDI 524).','A crane study must confirm the removal path.']}}
function earthPlan(M){const D=plan(M,{eg:1,ls:1}),L=M.L,w=L.w,d=L.d,V=M.V,A={P:D.P,l:0},s=L.mesh[0],B=Pen();B.r(-1.2,-1.2,w+2.4,d+2.4,'dm',1);hdim(B,-1,-1+s,d+3.4,f1(s)+' m mesh');vdim(B,-1,-1+L.mesh[1],w+1.9,f1(L.mesh[1])+' m');D.P.push(...B.P);
 D.legend=[['l','eg',`Earth grid, ${M.cu} mm² copper, 0.5 m deep`],['rod','eg',`Earth rod, 3 m (${V.nr})`],['dot','ms',`Lightning mast, 20 m (${L.nMast})`],['c','zone','Area that one mast protects alone'],['l','dm fut','Crushed rock strip, 1.2 m wide']];
 D.notes=[`Touch voltage ${fmt(V.emv)} V, limit ${fmt(V.vt)} V inside and ${fmt(V.vfr)} V at the fence.`,`Earth potential rise ${fmt(V.epr)} V. It needs a study outside the fence if it is more than ${fmt(V.vtp)} V.`,'Connect the fence, all structures and all equipment to the grid. Connections are not shown.',`The masts protect as a group. The tool tests ${L.nPts} points with a ${V.sph} m sphere (SDI 520).`];return D}
function section(M){
 const L=M.L,A=Pen(),ci=L.cols.findIndex(k=>k.t===0),k=L.cols[ci],T=30,z=v=>T-v,Y=L.Y,h1=CL[M.p].h1/1000,h2=CL[M.p].h2/1000;
 A.l(-3,z(0),L.d+3,z(0),'busl gr');
 const near=a=>Math.abs(a.x-k.x)<12,own=L.O.filter(a=>a.col===ci||a.tx===0||['bdg','roof','road','bus','fw'].includes(a.k)||a.k=='mast'&&near(a)||(a.k=='pi'||a.ty=='BUS')&&Math.abs(a.x-k.x)<9).filter(a=>!(a.t=='b'&&a.z<-.01));const fi=ci>=0&&k.f==null&&M.bus=='ring'?ci-1:-1;if(fi>=0)own.push(...L.O.filter(a=>a.col===fi&&a.fdr!=null));
 own.sort((a,b)=>(a.k=='mast'?0:1)-(b.k=='mast'?0:1)).forEach(a=>{const c=a.k=='mast'?'gh':LAYER[a.k];if(a.k=='fw'&&own.find(b=>b.k=='fw')!==a)return;if(a.t=='b')A.r(a.y,z(a.z+a.dz),a.dy,a.dz,a.k=='fw'?'fwl':c);else if(a.t=='c')A.r(a.y-a.r,z(a.z+a.h),2*a.r,a.h,c);else if(a.k=='bus')A.c(a.a[1],z(a.a[2]),.12,'v1 busl');else if(a.k=='cons')A.c(a.a[1],z(a.a[2]),.35,c);else A.l(a.a[1],z(a.a[2]),a.b[1],z(a.b[2]),c)});
 [0,L.d].forEach(y=>A.r(y-.05,z(3.25),.1,3.25,'fen'));A.l(.6,z(2.44),Y.ts,z(2.44),'dm',1);
 const nm={sa:'SA',vt:'VT',ld:'DS',tct:'CT',cb:'CB',bd:'DS',b1:'Busbar',b2:'Busbar 2',td:'DS',tc:'CB',ts:'SA'};Object.entries(nm).forEach(([a,b])=>Y[a]!=null&&A.t(Y[a],z(0)+1.4,.8,b));if(Y.b2)[-1,1].forEach(i=>A.t((Y.b1+Y.b2)/2+i*L.dSel,z(0)+1.4,.8,'DS'));A.t((Y.bu+Y.be)/2,z(0)+1.4,.8,'T1');A.t(Y.rd,z(0)+1.4,.8,'Road');A.t((Y.bg+Y.bk)/2,z(0)+1.4,.8,'Switchroom');
 const ht=(y,h,t)=>{A.l(y-.4,z(h),y+.4,z(h),'dm');A.l(y,z(0),y,z(h),'dm');A.t(y+.3,z(h)-.35,.8,t,'start')};ht(-1.6,3.25,'3.25 m');const mz=own.find(a=>a.k=='mast');if(mz)A.t(mz.y+.5,z(mz.h)+.9,.8,'Mast 20 m','start');A.t(Y.g+.5,z(ATT[M.p]+2.88)+.2,.8,`Landing structure, crossarm ${ATT[M.p]} m`,'start');
 if(Y.b1!=null){A.t(Y.b1,z(h2)-1.5,.8,`Busbar ${h2} m`)}A.t((Y.sa+(Y.vt||Y.sa))/2,z(h1)-.6,.8,`${h1} m`);A.t((Y.bu+Y.be)/2,z(.4+L.G.h)-1,.8,`${f1(.4+L.G.h)} m`);A.t((Y.bg+Y.bk)/2,z(5.05)-.6,.8,'5.1 m');
 const yd=z(0)+4.2;[[0,Y.bu],[Y.bu,Y.be],[Y.be,Y.bg],[Y.bg,Y.bk],[Y.bk,L.d]].forEach(([a,b])=>hdim(A,a,b,yd,f1(b-a)+' m'));hdim(A,0,L.d,yd+2.6,f1(L.d)+' m');
 return{P:A.P,m:1,legend:[['l','v1',`${M.p} kV conductors and equipment`],['l','st','Support structure'],['l','gh','Lightning mast behind the section'],['r','fwl','Fire wall behind the section'],['l','dm fut','2.44 m ground safety height']],notes:['Dimensions are in metres. Heights are above the yard surface.','SA surge arrester, VT voltage transformer, DS disconnector, CT current transformer, CB circuit breaker.',`The height of the conductors is ${h1} m, and the tube busbar is at ${h2} m (SDI 527).`,'The ground is assumed to be level.']}}
const svgOf=({P,box})=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box.map(v=>v.toFixed(2)).join(' ')}" role="img">`+P.map(a=>{const c=` class="${a.c}${a.f?' fut':''}"`,n=v=>+v.toFixed(3);return a.k=='l'?`<line${c} x1="${n(a.x1)}" y1="${n(a.y1)}" x2="${n(a.x2)}" y2="${n(a.y2)}"/>`:a.k=='r'?`<rect${c} x="${n(a.x)}" y="${n(a.y)}" width="${n(a.w)}" height="${n(a.h)}"/>`:a.k=='c'?`<circle${c} cx="${n(a.x)}" cy="${n(a.y)}" r="${n(a.r)}"/>`:`<text${c} x="${n(a.x)}" y="${n(a.y)}" font-size="${a.s}" text-anchor="${a.a}">${esc(a.t)}</text>`}).join('')+'</svg>';
