// Reads the 3D model as an electrical circuit: which conductors touch, and how near the phases are to each other.
// It does not use the single line diagram, so the two can be compared.
const P=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);
function segDist(p1,q1,p2,q2){const s=(a,b)=>a.map((v,i)=>v-b[i]),d=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],c=(v,a,b)=>Math.max(a,Math.min(b,v));const d1=s(q1,p1),d2=s(q2,p2),r=s(p1,p2),a=d(d1,d1),e=d(d2,d2),f=d(d2,r);let S,T;
 if(a<1e-9&&e<1e-9)return P(p1,p2);if(a<1e-9){S=0;T=c(f/e,0,1)}else{const k=d(d1,r);if(e<1e-9){T=0;S=c(-k/a,0,1)}else{const b=d(d1,d2),D=a*e-b*b;S=D>1e-9?c((b*f-k*e)/D,0,1):0;T=(b*S+f)/e;if(T<0){T=0;S=c(-k/a,0,1)}else if(T>1){T=1;S=c((b-k)/a,0,1)}}}
 return P(p1.map((v,i)=>v+d1[i]*S),p2.map((v,i)=>v+d2[i]*T))}
// live parts. "open" = set of device numbers that are open
function circuit(M,open=new Set()){const L=M.L,S=[];
 L.O.forEach(o=>{const z=o.dev!=null&&L.dev[o.dev];if(['con','bus'].includes(o.k))S.push({a:o.a,b:o.b,o});
  if(o.k=='bl'&&!open.has(o.dev))S.push({a:[...o.a.slice(0,2),o.a[2]-.05],b:[...o.b.slice(0,2),o.b[2]-.05],o});
  if(o.k=='cb'&&o.t=='l'&&!open.has(o.dev)){const u=[o.b[0]-o.a[0],o.b[1]-o.a[1]].map(v=>v/1.24),c=[(o.a[0]+o.b[0])/2,(o.a[1]+o.b[1])/2],h=o.a[2],top=L.O.find(q=>q.k=='bush'&&q.dev===o.dev).b[2];S.push({a:[c[0]-u[0]*.85,c[1]-u[1]*.85,top],b:[c[0]+u[0]*.85,c[1]+u[1]*.85,top],o})}
  if(o.k=='bush'&&o.t=='c')S.push({a:[o.x,o.y,o.z+o.h],b:[o.x,o.y,o.z+o.h],o,tx:z.bay})});
 const G=S.map((_,i)=>i),f=i=>{while(G[i]!=i)i=G[i]=G[G[i]];return i};
 for(let i=0;i<S.length;i++)for(let j=i+1;j<S.length;j++)if(f(i)!=f(j)&&segDist(S[i].a,S[i].b,S[j].a,S[j].b)<.12)G[f(i)]=f(j);
 S.forEach((s,i)=>s.g=f(i));
 const lines={},tx={};S.forEach(s=>{if(s.tx)(tx[s.tx]=tx[s.tx]||new Set()).add(s.g);if(s.o.k=='con'&&s.o.fdr!=null&&Math.abs(s.o.a[1]-L.Y.g)<.01)(lines['L'+(s.o.fdr+1)]=lines['L'+(s.o.fdr+1)]||new Set()).add(s.g)});
 return{S,lines,tx,groups:new Set(S.map(s=>s.g)).size}}
// smallest distance between two different phases, and from a conductor to a steel post
function clearance(M){const{S}=circuit(M);let pp=99,w='';for(let i=0;i<S.length;i++)for(let j=i+1;j<S.length;j++)if(S[i].g!=S[j].g){const d=segDist(S[i].a,S[i].b,S[j].a,S[j].b)-.1;if(d<pp){pp=d;w=[S[i],S[j]].map(s=>s.o.k+' '+(s.o.dev!=null?M.L.dev[s.o.dev].bay:s.o.tx!=null?'T'+(s.o.tx+1):'L'+((s.o.fdr??-1)+1))+' ('+s.a.map(v=>v.toFixed(1))+')').join(' - ')}}
 let pe=99,we='';M.L.O.filter(o=>o.k=='st'&&o.ty).forEach(o=>{const t=[o.x+o.dx/2,o.y+o.dy/2,0],u=[t[0],t[1],o.dz];S.forEach(s=>{const d=segDist(s.a,s.b,t,u)-o.dx/2;if(d<pe){pe=d;we=o.ty+' '+t.map(v=>v.toFixed(1))+' - '+s.o.k+' '+s.a.map(v=>v.toFixed(1))}})});
 return{pp,w,pe,we}}
module.exports={circuit,clearance,segDist};
