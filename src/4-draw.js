/* DRAWINGS: each drawing is a list of lines, rectangles, circles and text. SVG and DXF use the same list. */
const esc=t=>String(t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function Pen(){const P=[];return{P,l:(x1,y1,x2,y2,c='eq',f)=>P.push({k:'l',x1,y1,x2,y2,c,f}),r:(x,y,w,h,c='eq',f)=>P.push({k:'r',x,y,w,h,c,f}),c:(x,y,r,c='eq',f)=>P.push({k:'c',x,y,r,c,f}),t:(x,y,s,t,a='middle',c='tx',f)=>P.push({k:'t',x,y,s,t:String(t),a,c,f})}}
function sld(M){
 const{o,p,s,n,ult,bus,txcb,L}=M,A=Pen(),v1='v1',v2='v2',cb=(x,y,c,f)=>A.r(x-.8,y-.8,1.6,1.6,c+' cbx',f),ds=(x,y,c,f)=>{A.l(x,y-1,x+1.1,y+.9,c,f);A.l(x-.4,y-1,x+.4,y-1,c,f)};
 const secs=o.secs,multi=o.multi,fw=3.4,gap=5.5,sw=secs.map(k=>Math.max(k,2)*fw),tot=sw.reduce((a,b)=>a+b,0)+gap*(secs.length-1);
 const els=L.cols,minP=bus=='ring'?17:25,W=Math.max(tot,(els.length-(bus=='ring'?0:0))*minP),px=els.map((k,i)=>(i+.5)*W/els.length);
 const by=34,tx={},dd=bus=='double'?9:0,y2=(bus=='tail'?58:72)+dd;
 const isF=k=>k.t!=null&&k.t>=n;
 // primary
 if(bus!='tail'){const y=by,ee=bus=='double'?8:5,ends=[px[0]-ee,px[px.length-1]+ee];let u=ends[0];const cuts=(L.brk||[]).map(([,i,f])=>{const ts=els.map((k,j)=>k.t!=null?j:-1).filter(j=>j>=0);return bus=='ring'?[(px[i]+px[i-1])/2,f]:[(px[ts[i+1]]+px[ts[i]])/2,f]});
  const lines=bus=='double'?[y,y+8]:[y];lines.forEach(yy=>{u=ends[0];[...cuts,[ends[1]+2.6]].forEach(([X,f])=>{A.l(u,yy,X-2.6,yy,v1+' busl');if(X<ends[1]){A.l(X-2.6,yy,X-.8,yy,v1,f);cb(X,yy,v1,f);A.l(X+.8,yy,X+2.6,yy,v1,f)}u=X+2.6})});
  if(bus=='ring'){const yr=y-26.5;A.l(ends[0],y,ends[0],yr,v1);A.l(ends[0],yr,ends[1],yr,v1);A.l(ends[1],yr,ends[1],y,v1);cb((ends[0]+ends[1])/2,yr,v1)}
  if(bus=='double')ends.forEach((X,i)=>{const x=X+(i?-1:1);A.l(x,y,x,y+8,v1);cb(x,y+4,v1)});
  A.t(ends[1]+1.6,y+.6,1.9,`${p} kV, ${M.prate} A, ${SC[p]} kA`,'start')}
 els.forEach((k,i)=>{const x=px[i],f=isF(k);
  if(k.f!=null){const ff=bus=='tail'&&f,top=bus=='tail'?14:11,x2=x;A.l(x2,top,x2,bus=='tail'?26:by,v1,ff);A.l(x2-.9,top+1.6,x2,top,v1,ff);A.l(x2+.9,top+1.6,x2,top,v1,ff);A.t(x2,top-1,1.9,'Line '+(k.f+1),'middle','tx',ff);
   if(bus!='tail'){ds(x2,17,v1);if(bus!='ring')cb(x2,23.5,v1);ds(x2,bus=='double'?32:29,v1);if(bus=='double'){A.l(x2,30,x2-3.4,30,v1);A.l(x2-3.4,30,x2-3.4,by+8,v1);ds(x2-3.4,by+4,v1)}A.c(x2,20.3,.55,v1);A.c(x2,21.1,.55,v1)}
   A.l(x2,14.6,x2-2.4,14.6,v1,ff);A.r(x2-3.1,14.9,1.4,2.2,v1,ff);A.l(x2-2.4,17.1,x2-2.4,18.2,v1,ff)}
  if(k.t!=null){const st=bus=='tail'?26:bus=='double'?by+8:by,yt=(bus=='tail'?38:52)+dd;if(bus=='double'){A.l(x,by+10.6,x+3.4,by+10.6,v1,f);A.l(x+3.4,by+10.6,x+3.4,by,v1,f);ds(x+3.4,by+4,v1,f)}tx[k.t]=x;A.l(x,st,x,yt-4.4,v1,f);ds(x,st+(bus=='tail'?3:bus=='double'?1.3:4),v1,f);if(txcb)cb(x,st+9,v1,f);
   A.c(x,yt-2.2,2.4,v1,f);A.c(x,yt+1.2,2.4,v2,f);A.l(x-3.6,yt+2.8,x+3.4,yt-4,'eq',f);A.t(x+4,yt-1.6,2,`T${k.t+1}${f?' (future)':k.t<o.reuse?' (existing)':''}`,'start','tx b',f);A.t(x+4,yt+.9,1.7,`${o.m} MVA, ${p}/${s} kV`,'start','tx',f);A.t(x+4,yt+3.1,1.7,`Z ${o.Z} pu${o.zstd?'':' (assumed)'}`,'start','tx',f)}});
 // secondary
 const x0=(W-tot)/2;let x=x0;const sc=secs.map((k,i)=>{const c={a:x,b:x+sw[i],m:x+sw[i]/2};x+=sw[i]+gap;return c});
 const map=multi?(n==2?[[0,2],[1,3]]:n==1?[[0,1]]:n==3?[[0,5],[1,2],[3,4]]:secs.reduce((a,_,i)=>{const t=secTx(o,secs.length,i);(a[t]=a[t]||[]).push(i);return a},[])):secs.map((_,i)=>[i]);
 const tie=i=>multi?(n==3?i%2==0:n==2?i%2==0:i%2==0):true,yt=(bus=='tail'?38:52)+dd;let fn=1;
 sc.forEach((c,i)=>{A.l(c.a,y2,c.b,y2,v2+' busl');A.t(c.a,y2-1.1,1.6,'S'+(i+1),'start');for(let k=0;k<secs[i];k++){const X=c.a+(k+.5)*sw[i]/secs[i];A.l(X,y2,X,y2+9,v2);cb(X,y2+4,v2);A.l(X-.7,y2+7.8,X,y2+9,v2);A.l(X+.7,y2+7.8,X,y2+9,v2);A.t(X,y2+11.2,1.6,'F'+fn++)}
  if(i<sc.length-1&&tie(i)){A.l(c.b,y2,sc[i+1].a,y2,v2);cb((c.b+sc[i+1].a)/2,y2,v2);A.t((c.b+sc[i+1].a)/2,y2+2.8,1.5,o.sts?'':'open')}});
 map.forEach((ss,t)=>{if(tx[t]==null)return;const X=tx[t],yy=yt+6+(n-t)*1.7*(multi?1:.6);A.l(X,yt+3.6,X,yy,v2);ss.forEach((i,j)=>{const off=(sc[i].b-sc[i].a)*.5,q=sc[i].a+off;A.l(X,yy,q,yy,v2);A.l(q,yy,q,y2,v2);cb(q,y2-3.4,v2)})});
 if(o.scheme=='loop'){const yl=y2+15;A.l(sc[0].a,y2,sc[0].a-2.5,y2,v2);A.l(sc[0].a-2.5,y2,sc[0].a-2.5,yl,v2);A.l(sc[0].a-2.5,yl,sc[sc.length-1].b+2.5,yl,v2);A.l(sc[sc.length-1].b+2.5,yl,sc[sc.length-1].b+2.5,y2,v2);A.l(sc[sc.length-1].b+2.5,y2,sc[sc.length-1].b,y2,v2);cb((sc[0].a+sc[sc.length-1].b)/2,yl,v2)}
 A.t(x0,y2+15.6+(o.scheme=='loop'?3:0),1.9,`${s} kV, ${o.srate} A, ${SC[s]} kA, ${M.nfd} feeder circuit breakers`,'start');
 const lo=Math.min(x0,px[0]-8)-4,hi=Math.max(x0+tot,px[px.length-1]+33)+3;A.t(lo+2,3.4,2.6,`${M.I.name}: single line diagram`,'start','tx b');A.t(lo+2,6.4,1.7,'Concept only. Not for construction.','start');
 return{P:A.P,box:[lo,0,hi-lo,y2+22]}}
const LAYER={gan:'v1',sa:'v1',vt:'v1',ct:'v1',cb:'v1 cbx',ds:'v1',dp:'v1',bl:'v1',con:'v1',bus:'v1 busl',st:'st',tank:'v1',pi:'v1',tx:'txf',rad:'txf',cons:'txf',bush:'v1',slab:'civ',bund:'civ',fw:'fw',bdg:'bld',roof:'civ',dock:'civ',pan:'v2',road:'road',fen:'fen',gate:'fen',aux:'txf',sepr:'civ',mast:'ms',eg:'eg',rod:'eg',cab:'v2'};
const hdim=(A,x1,x2,y,t)=>{A.l(x1,y,x2,y,'dm');A.l(x1,y-.5,x1,y+.5,'dm');A.l(x2,y-.5,x2,y+.5,'dm');A.t((x1+x2)/2,y-.45,1.05,t,'middle','tx')},vdim=(A,y1,y2,x,t)=>{A.l(x,y1,x,y2,'dm');A.l(x-.5,y1,x+.5,y1,'dm');A.l(x-.5,y2,x+.5,y2,'dm');A.t(x+.5,(y1+y2)/2+.35,1.05,t,'start','tx')};
const f1=v=>(Math.round(v*10)/10).toFixed(1);
function plan(M,show={}){
 const L=M.L,A=Pen(),skip={st:1,beam:1,plin:1,cpan:1,ctr:1,ptr:1,pit:1,pier:1,pad:1,roof:1,slab:1,cab:!show.cab,eg:!show.eg,rod:!show.eg,tank:1,pi:1};
 const ord={road:0,bdg:1,bund:2};[...L.O].filter(a=>!skip[a.k]).sort((a,b)=>(ord[a.k]??5)-(ord[b.k]??5)).forEach(a=>{const c=LAYER[a.k],f=a.fut;if(a.t=='b')A.r(a.x,a.y,a.dx,a.dy,c,f);else if(a.t=='c')A.c(a.x,a.y,Math.max(a.r,a.k=='rod'||a.k=='mast'?.35:0),c,f);else A.l(a.a[0],a.a[1],a.b[0],a.b[1],c,f)});
 if(show.ls){L.O.filter(a=>a.k=='mast').forEach(m=>{const R=M.V.sph,H=20,h=CL[M.p].h1/1000,d=Math.sqrt(R*R-(R-H)**2)-Math.sqrt(R*R-(R-h)**2);A.c(m.x,m.y,d,'zone')})}
 L.O.filter(a=>a.k=='mast').forEach(m=>A.t(m.x+.7,m.y+1.2,1,m.name,m.x>L.w-3?'end':'start'));
 L.cols.forEach(k=>{if(k.t!=null){A.t(k.x,(L.Y.bu+L.Y.be)/2+1.8,1.5,'T'+(k.t+1),'middle','tx b on',k.t>=M.n);}if(k.f!=null)A.t(k.x,L.Y.g-1.2,1.2,'Line '+(k.f+1),'middle')});
 L.rooms.forEach(([x,w,t],i)=>{if(i)A.l(x,L.Y.bg,x,L.Y.bk,'bld');A.t(x+w/2,L.rows==2&&!i?L.Y.bg+1+L.pd+1.6:L.Y.bk-.7,i==2?.75:1.05,t)});A.t(L.w-7,L.Y.rd+.4,1.1,'Road 5.2 m');
 for(let i=1;i<L.cols.length;i++)hdim(A,L.cols[i-1].x,L.cols[i].x,-2.2,f1(L.cols[i].x-L.cols[i-1].x)+' m');hdim(A,0,L.w,-4.6,f1(L.w)+' m');vdim(A,0,L.d,L.w+2.2,f1(L.d)+' m');vdim(A,L.Y.be,L.Y.bg,L.w+5.8,f1(L.gapB)+' m');
 A.t(0,-7,1.7,`${M.I.name}: site plan, ${M.p} kV ${M.bus} busbar, ${M.n} x ${M.o.m} MVA`,'start','tx b');A.t(0,L.d+3,1.1,'Concept only. Not for construction. Transformer sizes are from the standard drawings. Other equipment sizes are assumed.','start');
 return{P:A.P,box:[-3,-9.5,L.w+14,L.d+14]}}
function section(M){
 const L=M.L,A=Pen(),ci=L.cols.findIndex(k=>k.t===0),k=L.cols[ci],T=30,z=v=>T-v;
 A.l(-3,z(0),L.d+3,z(0),'busl gr');
 const own=L.O.filter(a=>a.col===ci||a.tx===0||['bdg','roof','road','bus','fw','mast'].includes(a.k)||(a.k=='pi'||a.ty=='BUS')&&Math.abs(a.x-k.x)<9).filter(a=>!(a.t=='b'&&a.z<-.01));const fi=ci>=0&&k.f==null&&M.bus=='ring'?ci-1:-1;if(fi>=0)own.push(...L.O.filter(a=>a.col===fi&&a.fdr!=null));
 own.forEach(a=>{const c=LAYER[a.k];if(a.k=='fw'&&own.find(b=>b.k=='fw')!==a)return;if(a.t=='b')A.r(a.y,z(a.z+a.dz),a.dy,a.dz,a.k=='fw'?'fwl':c);else if(a.t=='c')A.r(a.y-a.r,z(a.z+a.h),2*a.r,a.h,c);else if(a.k=='bus')A.c(a.a[1],z(a.a[2]),.12,'v1 busl');else if(a.k=='cons')A.c(a.a[1],z(a.a[2]),.35,c);else A.l(a.a[1],z(a.a[2]),a.b[1],z(a.b[2]),c)});
 [0,L.d].forEach(y=>A.r(y-.05,z(3.25),.1,3.25,'fen'));A.l(1,z(2.44),L.Y.ts,z(2.44),'dm');A.t(1.2,z(2.44)+1.1,.95,'2.44 m ground safety','start');
 const Y=L.Y,h1=CL[M.p].h1/1000,h2=CL[M.p].h2/1000;if(Y.b1!=null)A.t(Y.b1,z(h2)-1.6,1.05,`Busbar ${h2} m`);
 const nm={sa:'SA',vt:'VT',ld:'DS',tct:'CT',cb:'CB',bd:'DS',b1:'Bus',b2:'Bus 2',td:'DS',tc:'CB',ts:'SA'};Object.entries(nm).forEach(([a,b])=>Y[a]!=null&&A.t(Y[a],z(0)+1.5,1,b));A.t((Y.bu+Y.be)/2,z(0)+1.5,1,'T1 in bund');A.t(Y.rd,z(0)+1.5,1,'Road');A.t((Y.bg+Y.bk)/2,z(0)+1.5,1,'Switchroom');
 hdim(A,0,Y.bu,z(0)+4.2,f1(Y.bu)+' m');hdim(A,Y.bu,Y.be,z(0)+4.2,f1(L.bl)+' m');hdim(A,Y.be,Y.bg,z(0)+4.2,f1(L.gapB)+' m');hdim(A,Y.bg,Y.bk,z(0)+4.2,f1(L.bdd)+' m');
 A.t(0,2.5,1.7,`${M.I.name}: section through T1`,'start','tx b');A.t(0,4.6,1.1,'Concept only. Not for construction. SA surge arrester, VT voltage transformer, DS disconnector, CT current transformer, CB circuit breaker.','start');
 return{P:A.P,box:[-4,0,L.d+9,38]}}
const svgOf=({P,box})=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box.map(v=>v.toFixed(2)).join(' ')}" role="img">`+P.map(a=>{const c=` class="${a.c}${a.f?' fut':''}"`,n=v=>+v.toFixed(3);return a.k=='l'?`<line${c} x1="${n(a.x1)}" y1="${n(a.y1)}" x2="${n(a.x2)}" y2="${n(a.y2)}"/>`:a.k=='r'?`<rect${c} x="${n(a.x)}" y="${n(a.y)}" width="${n(a.w)}" height="${n(a.h)}"/>`:a.k=='c'?`<circle${c} cx="${n(a.x)}" cy="${n(a.y)}" r="${n(a.r)}"/>`:`<text${c} x="${n(a.x)}" y="${n(a.y)}" font-size="${a.s}" text-anchor="${a.a}">${esc(a.t)}</text>`}).join('')+'</svg>';
