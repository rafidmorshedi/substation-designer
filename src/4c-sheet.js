/* DRAWING SHEETS: each drawing goes on an A3 sheet with a title block, a legend, notes and a scale (SDI 515).
   All sizes on a sheet are millimetres on A3 paper. D.k changes them to real millimetres for DXF. */
const SHW=420,SHH=297,COLW=88,SCALES=[10,20,25,50,75,100,125,150,200,250,300,400,500,600,750,1000,1250,1500,2000,2500];
const bbox=P=>{let a=1e9,b=1e9,c=-1e9,d=-1e9;const e=(x,y)=>{a=Math.min(a,x);b=Math.min(b,y);c=Math.max(c,x);d=Math.max(d,y)};P.forEach(o=>{if(o.k=='l'){e(o.x1,o.y1);e(o.x2,o.y2)}else if(o.k=='r'){e(o.x,o.y);e(o.x+o.w,o.y+o.h)}else if(o.k=='c'){e(o.x-o.r,o.y-o.r);e(o.x+o.r,o.y+o.r)}else{const w=o.s*o.t.length*(/ b/.test(o.c)?.58:.53),x=o.x-({middle:.5,end:1}[o.a]||0)*w;e(x,o.y-.75*o.s);e(x+w,o.y+.2*o.s)}});return[a,b,c-a,d-b]};
const move=(P,k,dx,dy)=>P.map(a=>{const b={...a};['x','x1','x2'].forEach(q=>{if(q in b)b[q]=b[q]*k+dx});['y','y1','y2'].forEach(q=>{if(q in b)b[q]=b[q]*k+dy});['w','h','r','s'].forEach(q=>{if(q in b)b[q]*=k});return b});
const wrap=(t,n)=>{const L=[];let l='';t.split(' ').forEach(w=>{if((l+' '+w).trim().length>n){if(l)L.push(l);l=w}else l=(l+' '+w).trim()});if(l)L.push(l);return L};
const docNo=i=>'D-'+String(i+1).padStart(2,'0');
function sheet(D,i,M,t){
 const A=Pen(),bb=bbox(D.P),X=10,Y=10,R=SHW-10,B=SHH-10,C=R-COLW,aw=C-X-10,ah=B-Y-10,fit=Math.min(aw/bb[2],ah/bb[3]);
 const sc=D.m?SCALES.find(s=>1000/s<=fit)||Math.ceil(1000/fit/500)*500:0,k=D.m?1000/sc:Math.min(fit,2.6),ox=X+5+(aw-bb[2]*k)/2-bb[0]*k,oy=Y+5+(ah-bb[3]*k)/2-bb[1]*k;
 const min=Math.min(...D.P.filter(a=>a.k=='t').map(a=>a.s*k)),size=min>=1.45?'A3':min>=1.05?'A2':'A1';
 A.P.push(...move(D.P,k,ox,oy));
 A.r(X,Y,R-X,B-Y,'fr');A.l(C,Y,C,B,'fr');const x=C+4,w=COLW-8,T=(X,y,s,t,a='start',c='tx')=>A.t(X,y,s,t,a,c),H=(y,t)=>T(x,y,2.6,t,'start','tx b'),ln=y=>A.l(C,y,R,y,'dm');
 // legend with the same symbols as the drawing
 let y=Y+7;H(y,'Legend');y+=5.5;(D.legend||[]).forEach(([s,c,t])=>{const L=wrap(t,40),m=y-.8,x1=x+1,cx=x+6;
  if(s=='l')A.l(x1,m,x+11,m,c+(/fut|v1|v2|g1|ctr|ptr/.test(c)?' lg':''));else if(s=='r')A.r(x+2,m-1.5,8,3,c.replace(' fut',''),/fut/.test(c));else if(s=='c')A.c(cx,m,1.7,c);else if(s=='dot'){A.c(cx,m,.9,c)}else if(s=='rod')A.c(cx,m,1,c.replace(' fut',''),/fut/.test(c));
  else if(s=='cb'){A.l(x1,m,x+11,m,c);A.r(cx-1.4,m-1.4,2.8,2.8,c+' cbx')}else if(s=='ds'){A.l(x1,m,cx-2,m,c);A.l(cx-2,m-.9,cx-2,m+.9,c);A.l(cx+2,m,cx-1.5,m-2,c);A.l(cx+2,m,x+11,m,c)}else if(s=='ct'){A.l(x1,m,x+11,m,c);A.c(cx,m,1.4,c)}else if(s=='vt'){A.l(x1,m,cx-1,m,c);A.c(cx+.2,m,1.2,c);A.c(cx+1.9,m,1.2,c)}else if(s=='sa'){A.l(x1,m,cx-2,m,c);A.r(cx-2,m-1,4,2,c);A.l(cx+2,m,cx+3.4,m,c);A.l(cx+3.4,m-1.2,cx+3.4,m+1.2,c)}
  L.forEach((l,j)=>T(x+14,y+j*3.1,2.3,l));y+=Math.max(4.8,L.length*3.1+1.4)});
 y+=3;H(y,'Notes');y+=4.6;const ns=[...(D.notes||[])];ns.forEach((t,j)=>{T(x,y,2.3,(j+1)+'.');wrap(t,58).forEach((l,q)=>{T(x+4.5,y,2.3,l);y+=3.1});y+=.9});
 // from the bottom: title block, signatures, amendments, scale bar
 let b=B;const row=(h,f)=>{b-=h;ln(b);f(b)},cell=(X,y,l,v,bold,s=2.6)=>{T(X,y+3,1.8,l,'start','tx lb');T(X,y+7,s,v,'start',bold?'tx b':'tx')};
 row(8,y=>T(C+COLW/2,y+5.3,2.7,VSTAT,'middle','tx b wn'));
 row(9,y=>{cell(x,y,'Design code',designId(M));cell(x+29,y,'Tool version',VERSION);cell(x+55,y,'Sheet',size=='A3'?'1 of 1, A3':'1 of 1, print at '+size,0,size=='A3'?2.6:2.1);A.l(C+30,y,C+30,y+9,'dm');A.l(C+56,y,C+56,y+9,'dm')});
 row(9,y=>{cell(x,y,'Drawing',docNo(i),1,3.4);cell(x+29,y,'Amendment','A',1,3.4);cell(x+55,y,'Scale',D.m?'1:'+sc+' at A3':'Not to scale');A.l(C+30,y,C+30,y+9,'dm');A.l(C+56,y,C+56,y+9,'dm')});
 const tl=wrap(t,36);row(6+tl.length*4.6,y=>{T(x,y+3,1.8,'Title','start','tx lb');tl.forEach((l,j)=>T(x,y+7.6+j*4.6,3.6,l,'start','tx b'))});
 const pn=wrap(M.I.name,44).slice(0,2);row(6+pn.length*3.8,y=>{T(x,y+3,1.8,'Project','start','tx lb');pn.forEach((l,j)=>T(x,y+7+j*3.8,3,l))});
 row(9,y=>cell(x,y,'Client or organisation',M.I.client||'Not given'));
 row(6.5*5,y=>{['','Name','Signature','Date'].forEach((h,j)=>T([x,x+21,x+45,x+66][j],y+4.2,1.8,h,'start','tx lb'));['Designed','Drawn','Checked','Authorised'].forEach((r,j)=>{const q=y+6.5*(j+1);A.l(C,q,R,q,'dm');T(x,q+4.3,2.2,r);if(r=='Drawn')T(x+21,q+4.3,2.2,'Design tool')});[19,43,64].forEach(d=>A.l(C+d+1,y,C+d+1,y+32.5,'dm'))});
 row(13,y=>{['Amendment','Description','Checked','Date'].forEach((h,j)=>T([x,x+17,x+50,x+66][j],y+4,1.8,h,'start','tx lb'));A.l(C,y+6,R,y+6,'dm');T(x,y+10.4,2.2,'A');T(x+17,y+10.4,2.2,'First issue, concept');[15,48,64].forEach(d=>A.l(C+d+1,y,C+d+1,y+13,'dm'))});
 if(D.m){const st=[1,2,5,10,20,50].find(v=>v*k>=12)||50,n=Math.min(4,Math.floor(50/(st*k)))||1;row(15,y=>{T(x,y+4,1.8,'Scale bar, m','start','tx lb');for(let j=0;j<n;j++)A.r(x+j*st*k,y+6,st*k,1.6,j%2?'eq':'sb');for(let j=0;j<=n;j++)T(x+j*st*k,y+11.2,2,String(j*st),j?'middle':'start')
   ;if(D.north!==0){const q=R-9;A.l(q,y+12.5,q,y+3,'eq');A.l(q-1.3,y+5.4,q,y+3,'eq');A.l(q+1.3,y+5.4,q,y+3,'eq');T(q-2,y+6.6,1.9,'Line side','end');T(q-2,y+10,1.9,'North: see survey','end')}})}
 const c=move([{k:'r',x:bb[0],y:bb[1],w:bb[2],h:bb[3]}],k,ox,oy)[0];
 return{P:A.P,box:[0,0,SHW,SHH],view:[c.x-3,c.y-3,c.w+6,c.h+6],k:D.m?sc:1,scale:sc,over:y>b,min}}
