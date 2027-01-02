/* LAYOUT: makes one list of simple solids. Plan, section, 3D, DXF and IFC all read this list.
   x = across the site, y = from the line side to the building side, z = up. Metres. */
function layout(I,o,q){
 const{p,s,n,ult,bus,nf,txcb}=q,c=CL[p],ph=c.c/1000,h1=c.h1/1000,h2=c.h2/1000,S=c.S/1000,es=EQ[p],O=[],G=txGeom(I.pair,o.m),ih=INS[p],[A,plate]=STAND[p],[,padL,padW,padT]=CBD[p],e=es*.28,cbh=.85;
 const F=[],dev=[],tr=[],L={O,F,dev,tr,G,count:k=>O.filter(a=>a.k==k&&!a.fut).length};
 let cd=null; // number of the device that the next solids belong to
 const box=(k,x,y,z,dx,dy,dz,m={})=>{const a={k,t:'b',x,y,z,dx,dy,dz,...m};if(cd!=null)a.dev=cd;O.push(a);return a},cyl=(k,x,y,z,r,h,m={})=>{const a={k,t:'c',x,y,z,r,h,...m};if(cd!=null)a.dev=cd;O.push(a);return a},lin=(k,a,b,r,m={})=>{const e={k,t:'l',a,b,r,...m};if(cd!=null)e.dev=cd;O.push(e);return e};
 const col=(ty,x,y,z,m,w=.2)=>{box('st',x-w/2,y-w/2,0,w,w,z,{...m,ty});F.push({ty,x,y,fut:m.fut})};
 const reg=(k,bay,x,y,m)=>{cd=dev.push({k,bay,x,y,fut:!!m.fut})-1};
 // bund: increase the margin until the wall is 1.0 m or less
 let mg=1.2;const X0=G.l1+G.l2,Y0=G.a+G.b,vol=a=>Math.max(1.5*o.oil/1000,o.oil/1000+I.rain/1000*a);while(vol((X0+2*mg)*(Y0+2*mg))/((X0+2*mg)*(Y0+2*mg)*.7)>1&&mg<3)mg+=.1;
 const bw=X0+2*mg,bl=Y0+2*mg,ofs=(G.l2-G.l1)/2;L.bw=bw;L.bl=bl;L.ofs=ofs;
 const sep=(v,a)=>v<1900?a[0]:v<=19000?a[1]:a[2];L.sepT=sep(o.oil,[3,7.6,15.2]);L.sepB=sep(o.oil,I.wall2h=='yes'?[3,4.6,7.6]:[3,7.6,15.2]);
 // columns
 const pe=c.pe/1000,win=2*pe+.76,Lx=bus=='double'?3*ph+Math.max(0,win-ph):0,tE=bus=='double'?pe+.5:1,
  pT=Math.max(bus=='tail'?c.bay/1000:c.sec/1000,bw+2.8,bus=='tail'?0:2*(Lx+ph+pe+es+e)+1.1),pB=Math.max(c.bay/1000,bus=='double'?2*Lx+2*ph+win:0),cols=[];
 if(bus=='ring'){let f=nf,t=ult,i=0;while(f||t){if(f){cols.push({x:i*pT,f:nf-f--});i++}if(t){cols.push({x:i*pT,t:ult-t--});i++}}}
 else{for(let i=0;i<ult;i++)cols.push({x:i*pT,t:i,f:i<nf?i:undefined});for(let i=ult;i<nf;i++){const l=(i-ult)%2;cols.sort((a,b)=>a.x-b.x);cols.push(l?{x:cols[0].x-pB,f:i}:{x:cols[cols.length-1].x+pB,f:i})}}
 cols.sort((a,b)=>a.x-b.x);
 const tcs=cols.filter(k=>k.t!=null);L.gapT=tcs.length>1?Math.min(...tcs.slice(1).map((k,i)=>k.x-tcs[i].x))-bw:999;const wall=L.gapT<L.sepT;
 L.minSec=pT;L.needSpan=2*(ph+pe)+.6;L.minBay=nf>ult&&bus!='ring'?pB:999;
 // switchroom. The width of the power trench comes from the number of conduits.
 const wP=Math.ceil((3*Math.ceil(cur(o.m,s)*1.3/650-1e-9)+2)/2)*.25+.2;
 const[pw,pd]=PANEL[s],uSecs=ult>n?(T2[s+':'+o.m]||o.secs):o.secs,sw=[];let fn=0;
 uSecs.forEach((k,i)=>{const fut=i>=o.secs.length,t=secTx(o,uSecs.length,i);sw.push({n:'T'+(t+1),k:'tx',sec:i,fut,t});for(let j=0;j<k;j++)sw.push({n:'F'+ ++fn,k:'f',sec:i,fut});sw.push({n:'VT',k:'vt',sec:i,fut});if(i<uSecs.length-1&&(!o.multi||i%2==0))sw.push({n:'BS',k:'bs',sec:i,fut:i+1>=o.secs.length},{n:'Riser',k:'r',sec:i,fut:i+1>=o.secs.length})});if(o.scheme=='loop')sw.push({n:'BS',k:'bs',sec:uSecs.length-1,loop:true},{n:'Riser',k:'r',sec:uSecs.length-1});sw.push(o.sts?{n:'Spare',k:'s',sec:uSecs.length-1}:{n:'AUX',k:'aux',sec:uSecs.length-1,fut:uSecs.length>o.secs.length});{let b=0;sw.forEach(a=>{if(a.k=='vt')a.n='VT'+(a.sec+1);if(a.k=='bs')a.n='BS'+ ++b})}
 const np=sw.length,rows=np>26?2:1,per=Math.ceil(np/rows),rl=per*pw,bdd=rows==1?Math.max(1+pd+2.2,7):1+pd+2.6+pd+1;L.sw=sw;L.uSecs=uSecs;
 // control room: rows of panels with 0.6 m behind and 1.2 m in front
 const cper=Math.max(3,Math.floor((bdd-2.2)/.8+1e-6)),crow=Math.ceil(q.cp.length/cper),ccw=Math.max(5,crow*2.4+1.2),bdw=rl+3+ccw+3.5;L.bdw=bdw;L.bdd=bdd;L.np=np;L.rows=rows;L.pd=pd;L.ccw=ccw;L.rl=rl;
 // side margins and width
 const ext=bus=='double'?Lx+3*ph+win:ph,exL=bus=='ring'?2*es+2.6:0;L.ext=ext;const side=Math.max(S+ext+1.2,bw/2+Math.abs(ofs)+wP+3.8,LAND[p]/2+3,p==132?ext+7.3:6),x0=cols[0].x,x1=cols[cols.length-1].x;let w=Math.max(x1-x0+2*side+exL,bdw+9);const ox=(w-(x1-x0)-exL)/2+exL-x0;cols.forEach(k=>k.x+=ox);L.w=w;L.cols=cols;
 // rows from the line side
 L.dSel=2.5*ph+e+.3;let y=S+1.5;const Y={g:y};Y.sa=y+=Math.max(es*.8,2);Y.vt=y+=es*.8;
 if(bus!='tail'){Y.ld=y+=es*1.2;if(bus!='ring')Y.cb=y+=es*1.05;if(bus=='single')Y.bd=y+=es*1.1;Y.b1=y+=es*.9+ph;if(bus=='double'){y+=2*(L.dSel+e+ph+1);Y.b2=y}y+=ph}
 if(bus=='double'){Y.tc=y+=es*1.05;Y.td=y+=es*1.1}else{Y.td=y+=es*1.1;if(txcb)Y.tc=y+=es*1.05}if(!txcb) Y.tct=y+=es*.9;Y.ts=y+=es*(txcb?1:.8);y+=Math.max(es*.6,3)+.1;Y.bu=y;y+=bl;Y.be=y;Y.cl=Y.bu+mg+G.a;
 const res=o.sts?11:9.4;L.gapB=Math.max(res,L.sepB);Y.rd=y+L.gapB/2;y+=L.gapB;Y.bg=y;y+=bdd;Y.bk=y;L.d=y+5;L.Y=Y;
 const bx=(w-bdw)/2;L.bx=bx;
 // cable trenches: No. 1 cables use the west trunk, No. 2 cables use the east trunk
 const bo=bus=='double'?(ph+pe+.71+Lx-A/2-.525)/2:p==132&&bus!='tail'?5.05:Math.max(ph,padL/2)+1,yc=Y.bu-1.25,ft=tcs[0],lt=tcs[tcs.length-1],xW=ft.x+ofs-bw/2-1.2,xE=lt.x+ofs+bw/2+wP+2.1,xr=bx+rl+3;
 L.route={yc,W:{x:xW,yf:Y.bg-1.3,xe:xr+.9},E:{x:xE,yf:Y.bg-.7,xe:xr+ccw-.9},br:{}};
 let xl=-99;const T=(ty,a,b,m={})=>tr.push({ty,a,b,...m});
 cols.forEach(k=>{const bay=[k.f!=null?'L'+(k.f+1):0,k.t!=null?'T'+(k.t+1):0].filter(Boolean),xb=k.x+bo;bay.forEach(b=>L.route.br[b]=xb);T('C3',[xb,k.f!=null?Y.vt-.6:bus=='double'?Y.b1:Y.td-.6],[xb,yc],{fut:k.t>=n&&k.f==null})});
 const xs0=Math.min(xW,...cols.map(k=>k.x+bo)),xs1=Math.max(xE,...cols.map(k=>k.x+bo));T('C1',[xs0,yc],[xs1,yc]);
 ['W','E'].forEach(k=>{const r=L.route[k];T('C1',[r.x,yc],[r.x,r.yf],{k});T('C1',[Math.min(r.x,r.xe),r.yf],[Math.max(r.x,r.xe),r.yf],{k});T('C1',[r.xe,r.yf],[r.xe,Y.bg],{k})});
 tcs.forEach((k,i)=>{const xp=k.x+ofs+bw/2+.45+wP/2,fut=k.t>=n,yl=Y.bg-2.7-wP/2-(tcs.length-1-i)*(wP+.3),pi=sw.map((a,j)=>a.k=='tx'&&a.t==k.t?j:-1).filter(j=>j>=0),j0=pi[0]??0;T('P',[k.x+G.l2-.5,Y.cl],[xp,Y.cl],{fut,tx:k.t});let xi=bx+1.5+(j0%per+.5)*pw;if(i&&xi<xl+wP+.3)xi=xl+wP+.3;const kw=wP/2+1.3;if(Math.abs(xi-xW)<kw)xi=xW+kw;if(Math.abs(xi-xE)<kw)xi=xE-kw;if(Math.abs(xi-xp)<.6)xi=xp;xl=xi;T('P',[xp,Y.cl],[xp,xi==xp?Y.bg:yl],{fut,tx:k.t});if(xi!=xp){T('P',[Math.min(xp,xi),yl],[Math.max(xp,xi),yl],{fut,tx:k.t});T('P',[xi,yl],[xi,Y.bg],{fut,tx:k.t})}});
 {let i0=0;uSecs.forEach((_,i)=>{const g=sw.filter(a=>a.sec==i).length,r=Math.floor(i0/per),X=bx+1.5+((i0%per)+Math.min(g,per-(i0%per))/2)*pw+(r?.9:0);T('F',[X,Y.bk],[X,L.d-.5],{fut:i>=o.secs.length,sec:i});i0+=g})}
 const three=f=>[-1,0,1].forEach(i=>f(i*ph));
 const zb=(h,k=1)=>Math.max(h-ih*k,2.44);
 const post=(k,bay,x,y,m,R=.14)=>{reg(k,bay,x,y,m);three(d=>{const z=zb(h1,1.05);col('POST',x+d,y,z,m);cyl(k,x+d,y,z,R,h1-z,m)});cd=null};
 // d='y': blades point along y and phases are along x
 const P3=(d,x,y,u,v)=>d=='y'?[x+v,y+u]:[x+u,y+v];
 const dis=(bay,d,x,y,h,m)=>{reg('ds',bay,x,y,m);const z=zb(h);[-A/2,A/2].forEach(v=>{const[a,b]=P3(d,x,y,0,v);col('DISC',a,b,z-.2,m,.25)});[-e,e].forEach(u=>{const[a,b]=P3(d,x,y,u,-ph-.2),[f,g]=P3(d,x,y,u,ph+.2);lin('beam',[a,b,z-.1],[f,g,z-.1],.09,m)});three(v=>{const[a,b]=P3(d,x,y,-e,v),[f,g]=P3(d,x,y,e,v);cyl('ds',a,b,z,.1,h-z,m);cyl('dp',f,g,z,.1,h-z,m);lin('bl',[a,b,h+.05],[f,g,h+.05],.045,m)});cd=null};
 const brk=(bay,d,x,y,h,m)=>{reg('cb',bay,x,y,m);F.push({ty:'CB',x,y,d,fut:m.fut});const zt=Math.max(h-ih-.45,1.7);[-1,1].forEach(v=>[-.45,.45].forEach(u=>{const[a,b]=P3(d,x,y,u,v*(ph+.1));box('st',a-.06,b-.06,0,.12,.12,zt,m)}));three(v=>{const[a,b]=P3(d,x,y,-.62,v),[f,g]=P3(d,x,y,.62,v);lin('cb',[a,b,zt],[f,g,zt],.27,m);[-1,1].forEach(u=>{const[r,t]=P3(d,x,y,u*.42,v),[i,j]=P3(d,x,y,u*cbh,v);lin('bush',[r,t,zt+.2],[i,j,h],.11,m)})});const[a,b]=P3(d,x,y,0,ph+.75);box('tank',a-.35,b-.3,.5,.7,.6,1.5,m);cd=null};
 const con=(x,a,b,za,zb,m)=>three(d=>lin('con',[x+d,a,za],[x+d,b,zb],.03,m));
 // A connection passes below the other phases at the lower height, then goes straight up to its own tube.
 const toBus=(x,y,B,m,z=h2)=>[-1,0,1].forEach(i=>{lin('con',[x+i*ph,y,h1],[x+i*ph,B+i*ph,h1],.03,m);lin('con',[x+i*ph,B+i*ph,h1],[x+i*ph,B+i*ph,z],.03,m)});
 // Double busbar, SDI 501 Figure 3: one disconnector to each busbar, in a lane beside the bay. side: -1 = line from the north, 1 = transformer from the south.
 const lane=(bay,x,side,yEnd,m)=>{const yc=(Y.b1+Y.b2)/2,X=x+side*Lx,d=L.dSel;dis(bay,'y',X,yc-d,h1,m);dis(bay,'y',X,yc+d,h1,m);toBus(X,yc-d-e,Y.b1,m);toBus(X,yc+d+e,Y.b2,m);con(X,yc-d+e,yc+d-e,h1,h1,m);
  [-1,0,1].forEach(i=>{const a=x+i*ph,b=X+i*ph,t=yc+side*1.5*ph+i*ph;lin('con',[a,yEnd,h1],[a,t,h1],.03,m);lin('con',[a,t,h1],[a,t,h2],.03,m);lin('con',[a,t,h2],[b,t,h2],.03,m);lin('con',[b,t,h2],[b,t,h1],.03,m)})};
 cols.forEach((k,ci)=>{
  const m={col:ci};
  if(k.f!=null){const mf={...m,fdr:k.f,fut:bus=='tail'&&k.t>=n},b='L'+(k.f+1),g=LAND[p]/2,at=ATT[p];[-g,g].forEach(d=>{cyl('gan',k.x+d,Y.g,0,.2,at+2.88,mf);F.push({ty:'GAN',x:k.x+d,y:Y.g,fut:mf.fut})});box('arm',k.x-g-.15,Y.g-.28,at-.08,2*g+.3,.15,.15,mf);con(k.x,Y.g,Y.sa,at,h1,mf);post('sa',b,k.x,Y.sa,mf,.11);post('vt',b,k.x,Y.vt,mf,.17);
   if(bus!='tail'){dis(b,'y',k.x,Y.ld,h1,mf);con(k.x,Y.sa,Y.ld-e,h1,h1,mf);if(bus=='ring')toBus(k.x,Y.ld+e,Y.b1,mf);else{brk(b,'y',k.x,Y.cb,h1,mf);con(k.x,Y.ld+e,Y.cb-cbh,h1,h1,mf)}
    if(bus=='single'){con(k.x,Y.cb+cbh,Y.bd-e,h1,h1,mf);dis(b,'y',k.x,Y.bd,h1,mf);toBus(k.x,Y.bd+e,Y.b1,mf)}if(bus=='double')lane(b,k.x,-1,Y.cb+cbh,mf)}}
  if(k.t!=null){const fut=k.t>=n,ex=k.t<o.reuse,mt={...m,tx:k.t,fut,ex},b='T'+(k.t+1),X=k.x,cl=Y.cl;
   if(bus=='double'){lane(b,X,1,Y.tc-cbh,mt);brk(b,'y',X,Y.tc,h1,mt);con(X,Y.tc+cbh,Y.td-e,h1,h1,mt);dis(b,'y',X,Y.td,h1,mt);con(X,Y.td+e,Y.ts,h1,h1,mt)}
   else{if(bus=='tail')con(X,Y.sa,Y.td-e,h1,h1,mt);else toBus(X,Y.td-e,Y.b1,mt);dis(b,'y',X,Y.td,h1,mt)}
   if(bus=='double');else if(txcb){brk(b,'y',X,Y.tc,h1,mt);con(X,Y.td+e,Y.tc-cbh,h1,h1,mt);con(X,Y.tc+cbh,Y.ts,h1,h1,mt)}else{post('ct',b,X,Y.tct,mt,.19);con(X,Y.td+e,Y.ts,h1,h1,mt)}post('sa',b,X,Y.ts,mt,.11);
   reg('tx',b,X-G.TL/2,cl-G.a,mt);const zt=.4,ht=G.h*.6;
   box('tx',X-G.TL/2,cl-G.TW/2,zt,G.TL,G.TW,ht,{...mt,name:b});box('rad',X-G.TL*.48,cl+G.TW/2+.38,.8,G.TL*.96,G.b-G.TW/2-.38,ht*.95,mt);lin('cons',[X-G.l1+.6,cl-1.1,zt+ht+.6],[X-G.l1+.6,cl+1.3,zt+ht+.6],.42,mt);box('rad',X-G.TL/2+.3,cl-G.a,.7,1,G.a-G.TW/2,1.7,mt);box('lvb',X+G.TL/2-.3,cl-.85,zt,G.l2-G.TL/2+.3,1.7,ht*.75,mt);
   [-1,0,1].forEach(i=>cyl('bush',X+i*G.bs,cl-G.bo,zt+ht,.13,G.h*.3,mt));cd=null;[-1,0,1].forEach(i=>{lin('con',[X+i*ph,Y.ts,h1],[X+i*G.bs,cl-G.bo,zt+ht+G.h*.3],.03,mt)});
   box('slab',X+ofs-bw/2,Y.bu,0,bw,bl,.12,mt);box('plin',X-G.TL/2-.38,cl-G.TW/2-.38,.12,G.TL+.76,G.TW+.76,.28,mt)}});
 L.finishBunds=bh=>{L.bh=bh;tcs.forEach(k=>{const mt={tx:k.t,fut:k.t>=n,col:cols.indexOf(k)},a=k.x+ofs-bw/2,b=.2;box('bund',a-b,Y.bu-b,0,bw+2*b,b,bh,mt);box('bund',a-b,Y.be,0,bw+2*b,b,bh,mt);box('bund',a-b,Y.bu,0,b,bl,bh,mt);box('bund',a+bw,Y.bu,0,b,bl,bh,mt)})};
 // fire walls
 L.wallH=.4+G.h*.9+.3;L.nWall=0;if(wall)tcs.slice(1).forEach((k,i)=>{const X=(k.x+tcs[i].x)/2+ofs+.45,fut=k.t>=n;box('fw',X-.15,Y.bu-.6,0,.3,bl+1.2,L.wallH,{fut,name:'4 h fire wall'});L.nWall++});
 // primary busbars
 L.tubeLen=0;
 if(bus!='tail'){const a=cols[0].x-ext-tE-exL,b=cols[cols.length-1].x+ext+tE,B=[];if(bus=='ring')for(let i=1;i<cols.length;i++)B.push([(cols[i].x+cols[i-1].x)/2,i,cols[i].t>=n||cols[i-1].t>=n]);else tcs.slice(1).forEach((k,i)=>B.push([(k.x+tcs[i].x)/2,i,k.t>=n]));L.brk=B;
  const all=bus=='ring'?[[a+es+1,-1,false],...B]:B;L.nBS=all.length;
  all.forEach(([X,,f],i)=>{const xt=bus=='double'?X+padW/2+.2:X;L.route.br['B'+(i+1)]=xt;if(bus=='double')L.route.br['B'+(i+1+all.length)]=xt;T('C4',[xt,bus=='double'?Y.b1:Y.b1+padL/2+.1],[xt,yc],{fut:f})});
  const xt=tr.filter(t=>t.a[0]==t.b[0]&&t.a[1]<yc-.1).map(t=>t.a[0]);
  let xc=[];const tubes=(yb,z)=>[-1,0,1].forEach(i=>{let u=a;[...all,[b+es+e]].forEach(([X])=>{const v=Math.min(X-es-e,b),v1=v,y=yb+i*ph;if(v-u>.4){lin('bus',[u,y,z],[v,y,z],.06);L.tubeLen+=v-u;const zz=zb(z),sp=Math.min(q.span||6,9),pass=xc.filter(c=>c[1]<y+.3&&c[2]>y-.3).map(c=>c[0]),bad=v=>xt.some(t=>Math.abs(t-v)<.53)||F.some(f=>f.ty!='CB'&&Math.hypot(f.x-v,f.y-y)<.95)||pass.some(t=>Math.abs(t-v)<c.pe/1000+.13);
   const ok=[];for(let g=u+.12;g<v-.1;g+=.05)if(!bad(g))ok.push(g);if(!ok.length)ok.push((u+v)/2);const end=ok[ok.length-1];let P=ok[0];const put=[P];while(P<end-.75){const n=Math.ceil((end-P)/sp-1e-6),want=P+(end-P)/n,can=ok.filter(g=>g>P+.75&&g<=P+sp+1e-6),nx=can.length?can.reduce((a,g)=>Math.abs(g-want)<Math.abs(a-want)?g:a):ok.find(g=>g>P+.75)??end;L.maxSpan=Math.max(L.maxSpan||0,nx-P);P=nx;put.push(P)}L.maxSpan=Math.max(L.maxSpan||0,put[0]-u,v-P);
   put.forEach(X2=>{col('BUS',X2,y,zz,{});cyl('pi',X2,y,zz,.1,z-zz)})}u=X+es+e})});
  L.drawBus=()=>{L.tubeLen=0;L.maxSpan=0;
   if(bus=='double')[a+tE+ph,b-tE-ph].forEach((X,i)=>{const yc=(Y.b1+Y.b2)/2,nm='C'+(i+1),d=es*1.15;L.route.br[nm]=i?L.route.br['T'+(lt.t+1)]:cols[0].x+bo;dis(nm,'y',X,yc-d,h1,{});brk(nm,'y',X,yc,h1,{});dis(nm,'y',X,yc+d,h1,{});toBus(X,yc-d-e,Y.b1,{});toBus(X,yc+d+e,Y.b2,{});con(X,yc-d+e,yc-cbh,h1,h1,{});con(X,yc+cbh,yc+d-e,h1,h1,{})});
   xc=O.filter(a=>a.k=='con'&&a.a[0]==a.b[0]&&Math.abs(a.a[2]-h1)<.01).map(a=>[a.a[0],Math.min(a.a[1],a.b[1]),Math.max(a.a[1],a.b[1])]);(bus=='double'?[Y.b1,Y.b2]:[Y.b1]).forEach((yb,r)=>{all.forEach(([X,,f],i)=>{const m={fut:f},nm='B'+(r*all.length+i+1);dis(nm,'x',X-es,yb,h2,m);brk(nm,'x',X,yb,h2,m);dis(nm,'x',X+es,yb,h2,m);three(d=>{lin('con',[X-es+e,yb+d,h2],[X-cbh,yb+d,h2],.04,m);lin('con',[X+cbh,yb+d,h2],[X+es-e,yb+d,h2],.04,m)})});tubes(yb,h2)});
   if(bus=='ring')[-1,0,1].forEach(i=>{const yy=Y.b1+i*ph,z=h2+c.V/1000*.6+1;lin('con',[a,yy,h2],[a,yy,z],.03);lin('con',[a,yy,z],[b,yy,z],.03);lin('con',[b,yy,z],[b,yy,h2],.03)});}}
 else{L.nBS=0;L.drawBus=()=>{}}
 L.xBus=[cols[0].x-ext-(bus=='tail'?0:tE+exL),cols[cols.length-1].x+ext+(bus=='tail'?0:tE)];
 // building
 box('bdg',bx,Y.bg,0,bdw,bdd,4.8,{name:'Switchroom and control building'});box('roof',bx-.4,Y.bg-.4,4.8,bdw+.8,bdd+.8,.25);box('dock',bx-2.4,Y.bg+1,0,2.4,3,1.1,{name:'Loading dock'});
 L.rooms=[[bx,rl+3,s+' kV switchroom'],[xr,ccw,'Control room'],[xr+ccw,3.5,'Battery']];
 sw.forEach((a,i)=>{const r=Math.floor(i/per);a.x=bx+1.5+(i%per)*pw;a.y=Y.bg+(r?1+pd+2.6:1);a.w=pw*.97;a.d=pd;box('pan',a.x,a.y,0,a.w,pd,2.3,{name:a.n,fut:a.fut})});
 L.cp=q.cp.map((a,i)=>{const r=Math.floor(i/cper),X=xr+.6+r*2.4,yy=Y.bg+1.1+(i%cper)*.8;box('cpan',X,yy,0,.6,.79,2,{name:a.n,fut:a.fut});return{...a,no:i+1,x:X,y:yy}});
 // road, gate, fence, auxiliary plant
 box('road',0,Y.rd-2.6,0,w,5.2,.08,{name:'Road 5.2 m'});
 const Fe=(x,y,dx,dy)=>box('fen',x,y,0,dx,dy,3.25);Fe(0,0,w,.06);Fe(0,L.d-.06,w,.06);Fe(w-.06,0,.06,L.d);Fe(0,0,.06,Y.rd-3.05);Fe(0,Y.rd+3.05,.06,L.d-Y.rd-3.05);box('gate',0,Y.rd-3.05,0,.08,6.1,2.4,{name:'Gate 6.1 m'});
 L.nAux=o.sts?Math.min(2,n):1;for(let i=0;i<L.nAux;i++)box('aux',bx+bdw+.6,Y.bg+1+i*2.6,0,1.6,1.8,1.8,{name:'Auxiliary transformer'+(L.nAux>1?' '+(i+1):'')});box('sepr',Math.max(2.2,bx-2.4),Y.bk+1.2,0,3,1.6,1.4,{name:'Oil and water separator'});
 L.liveFence=Math.min(Y.g,L.xBus[0],w-L.xBus[1]);L.liveRoad=Y.rd-2.6-(Y.cl-G.bo);
 // underground solids
 L.dig=()=>{const D={C1:[.6,.42,.33],C3:[.45,.235,.33],C4:[.3,.25,.33],P:[.75,.5,.85],F:[.9,.5,.6]};tr.forEach(t=>{const[w0,h,cv]=D[t.ty],W=t.ty=='P'?L.wP||w0:w0*(t.ty=='C1'?(t.k?L['n'+t.k]:Math.max(L.nW,L.nE))||1:1),x=Math.min(t.a[0],t.b[0]),y=Math.min(t.a[1],t.b[1]),v=t.a[0]==t.b[0];box(t.ty[0]=='C'?'ctr':'ptr',v?x-W/2:x,v?y:y-W/2,-cv-h,v?W:Math.abs(t.b[0]-t.a[0]),v?Math.abs(t.b[1]-t.a[1]):W,h,{fut:t.fut,name:({C1:'Main control trench',C3:'Branch control trench',C4:'Single conduit trench',P:'Transformer cable trench',F:'Feeder cable trench'})[t.ty]})});
  const pit=(x,y)=>box('pit',x-.38,y-.38,-.75,.76,.76,.8);Object.values(L.route.br).filter((x,i,a)=>a.indexOf(x)==i).forEach(x=>pit(x,yc));['W','E'].forEach(k=>{const r=L.route[k];pit(r.x,yc);pit(r.x,r.yf);pit(r.xe,r.yf)});L.nPit=O.filter(a=>a.k=='pit').length};
 L.foot=D=>{F.forEach(f=>{const d=D[f.ty];if(f.ty=='CB'){const a=f.d=='y'?[padL,padW]:[padW,padL];box('pad',f.x-a[0]/2,f.y-a[1]/2,.1-padT,a[0],a[1],padT,{fut:f.fut})}else cyl('pier',f.x,f.y,-d.L,d.d/2,d.L+.1,{fut:f.fut})});O.forEach(a=>{const d=a.ty&&D[a.ty];if(d&&d.b){const x=a.x+a.dx/2,y=a.y+a.dy/2;a.x=x-d.b/2;a.y=y-d.b/2;a.dx=a.dy=d.b}})};
 L.earth=(D,nr)=>{L.mesh=[(w+2)/Math.ceil((w+2)/D-1e-9),(L.d+2)/Math.ceil((L.d+2)/D-1e-9)];const nx=Math.ceil((w+2)/D-1e-9),ny=Math.ceil((L.d+2)/D-1e-9);for(let i=0;i<=nx;i++)lin('eg',[-1+i*(w+2)/nx,-1,-.5],[-1+i*(w+2)/nx,L.d+1,-.5],.02);for(let i=0;i<=ny;i++)lin('eg',[-1,-1+i*(L.d+2)/ny,-.5],[w+1,-1+i*(L.d+2)/ny,-.5],.02);
  const per=2*(w+L.d+4);for(let i=0;i<nr;i++){let t=per*i/nr,P;const a=w+2,b=L.d+2;P=t<a?[t,0]:t<a+b?[a,t-a]:t<2*a+b?[2*a+b-t,b]:[0,per-t];cyl('rod',P[0]-1,P[1]-1,-3.5,.03,3)}};
 // rolling sphere: a mast blocks a direction if the sphere that touches the point cannot get there
 L.masts=(R,H)=>{const P=[],add=(x,y,z)=>P.push([x,y,z]);cols.forEach(k=>{const ys=[];if(k.f!=null)ys.push(Y.sa,Y.vt,Y.ld,Y.cb,Y.bd);if(k.t!=null)ys.push(Y.td,Y.tc,Y.tct,Y.ts);ys.filter(v=>v!=null).forEach(v=>{add(k.x-ph,v,h1);add(k.x+ph,v,h1)});if(k.t!=null){[-1,1].forEach(i=>add(k.x+i*G.bs,Y.cl-G.bo,.4+G.h*.9));add(k.x-G.l1+.6,Y.cl,.4+G.h*.6+1)}});
  if(bus=='double')cols.forEach(k=>[-L.dSel,L.dSel].forEach(d=>[k.f!=null?-1:0,k.t!=null?1:0].filter(Boolean).forEach(v=>add(k.x+v*(Lx+ph),(Y.b1+Y.b2)/2+d,h1))));
  if(bus!='tail')for(let x=L.xBus[0];x<=L.xBus[1];x+=4)P.push([x,Y.b1-ph,h2],[x,Y[bus=='double'?'b2':'b1']+ph,h2]);
  [[bx,Y.bg],[bx+bdw,Y.bg],[bx,Y.bk],[bx+bdw,Y.bk],[bx+bdw/2,Y.bg],[bx+bdw/2,Y.bk]].forEach(a=>P.push([...a,5.05]));
  const seg=[];O.forEach(o=>{if(o.k=='con'||o.k=='bus'||o.k=='bl')seg.push([o.a[0],o.a[1],o.b[0],o.b[1]])});const ts=tr.map(t=>[...t.a,...t.b,(t.ty=='C1'?.3*((t.k?L['n'+t.k]:Math.max(L.nW,L.nE))||1):(L.wP||wP)/2*(t.ty=='P')+(t.ty=='F'?.45:t.ty=='P'?0:.23))+.55]);
  const near=(x,y,sg=seg)=>sg.reduce((m,[a,b,c,d])=>{const u=c-a,v=d-b,q=u*u+v*v||1,t=Math.max(0,Math.min(1,((x-a)*u+(y-b)*v)/q));return Math.min(m,Math.hypot(x-a-t*u,y-b-t*v))},99);
  const hitB=(x,y)=>(y>Y.bg-1.2&&y<Y.bk+.8&&x>bx-2.8&&x<bx+bdw+2.8)||Math.abs(y-Y.rd)<3.2||tcs.some(k=>Math.abs(x-k.x-ofs)<bw/2+.8&&y>Y.bu-.8&&y<Y.rd)||O.some(a=>a.k=='fw'&&x>a.x-.8&&x<a.x+1.1&&y>a.y-.8&&y<a.y+a.dy+.8)||F.some(f=>Math.hypot(f.x-x,f.y-y)<1.6);
  const Cd=[],xs=[2.2,w-2.2,w/2,3.4,w-3.4],ys=[2.2,Y.g,Y.sa,Y.vt,Y.ld,Y.cb,Y.bd,Y.b1,Y.td,Y.tc,Y.ts,Y.bu-2,(Y.bu+Y.be)/2,Y.be+1.2,Y.bg+bdd/2,Y.bk+2.5,(Y.g+Y.b1)/2,(Y.b1+(Y.b2||Y.td))/2,Y.b2+3,L.d-2.2].filter(v=>v>0);cols.forEach((k,i)=>{xs.push(k.x,k.x+ofs-bw/2-2.2,k.x+ofs+bw/2+3);if(i){const z=(k.x+cols[i-1].x)/2;xs.push(z,z-1.4,z+1.4,z-2.8,z+2.8,k.x-6.2,k.x+6.2)}});
  xs.forEach(x=>ys.forEach(y=>{if(x>2.1&&x<w-2.1&&y>2.1&&y<L.d-2.1&&!hitB(x,y)&&ts.every(t=>near(x,y,[t])>=t[4])&&near(x,y)>=5)Cd.push([x,y])}));
  const dirs=[];for(let a=0;a<24;a++)for(let e=0;e<6;e++){const A=a*Math.PI/12,El=e*Math.PI/12;dirs.push([Math.cos(A)*Math.cos(El),Math.sin(A)*Math.cos(El),Math.sin(El)])}
  const El=[];P.forEach(p=>dirs.forEach(u=>{const C=[p[0]+R*u[0],p[1]+R*u[1],p[2]+R*u[2]];if(C[2]>=R)El.push(C)}));
  P.forEach(p=>{const dz=R-p[2],hz=Math.sqrt(R*R-dz*dz);for(let a=0;a<48;a++)El.push([p[0]+hz*Math.cos(a*Math.PI/24),p[1]+hz*Math.sin(a*Math.PI/24),R])});
  const hit=(C,m)=>{const d=Math.hypot(C[0]-m[0],C[1]-m[1]);return C[2]<=H?d<R-1e-6:Math.hypot(d,C[2]-H)<R-1e-6};
  let left=El,sel=[];while(left.length&&sel.length<26){let best=0,bi=-1;Cd.forEach((m,i)=>{const v=left.reduce((a,C)=>a+hit(C,m),0);if(v>best){best=v;bi=i}});if(bi<0)break;sel.push(Cd[bi]);const q=Cd[bi];left=left.filter(C=>!hit(C,q));for(let i=Cd.length;i--;)if(Math.hypot(Cd[i][0]-q[0],Cd[i][1]-q[1])<3)Cd.splice(i,1)}
  sel.forEach((m,i)=>{cyl('mast',m[0],m[1],0,.16,H,{name:'M'+(i+1)});F.push({ty:'MAST',x:m[0],y:m[1]})});L.nMast=sel.length;L.mastLive=Math.min(...sel.map(m=>near(m[0],m[1])));L.nPts=P.length;L.nBad=left.length};
 // one number for each device. All drawings, lists and the 3D file use it.
 const KT={cb:'CB',ds:'DS',vt:'VT',ct:'CT',sa:'SA',tx:''};
 L.tagAll=()=>{dev.forEach(d=>{const same=dev.filter(a=>a.bay==d.bay&&a.k==d.k);d.tag=d.k=='tx'?d.bay:d.bay+'-'+KT[d.k]+(same.length>1?same.indexOf(d)+1:'')})};
 L.num=(k,fut=false)=>dev.filter(d=>d.k==k&&(fut||!d.fut)).length;L.panels=(k,fut=false)=>sw.filter(a=>a.k==k&&(fut||!a.fut)).length;
 L.fenceGap=()=>Math.min(...O.filter(a=>a.t!='l'&&!['road','fen','gate','eg','rod','ctr','ptr','pit','pier','pad'].includes(a.k)).map(a=>{const r=a.t=='c'?a.r:0,dx=a.dx||0,dy=a.dy||0;return Math.min(a.x-r,a.y-r,w-a.x-dx-r,L.d-a.y-dy-r)}));
 L.span=v=>{q.span=v};return L}
