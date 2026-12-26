// A posable mannequin drawn live, as a marker sketch or as a 3D render.
// Axes: x forward, y up, z to the figure's right. Units are metres.
import * as T from './lib/three.module.min.js';
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),D=Math.PI/180;
const L={thigh:.43,shin:.42,ua:.29,fa:.31,wrist:.26};
const INK='#17171c',PAPER='#f7f4ea',RED='#d3202a';

/* ---------- materials ---------- */
const uni={uT:{value:0},uPR:{value:1}};
const sketchMat=(col,shade=1)=>new T.ShaderMaterial({uniforms:{...uni,c:{value:new T.Color(col)},s:{value:shade}},
 vertexShader:`varying vec3 n;void main(){n=normalize(normalMatrix*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec3 n;uniform vec3 c;uniform float s,uPR;void main(){float d=dot(normalize(n),normalize(vec3(-.45,.75,.5)));vec3 k=c;
 k*=mix(1.,.86,step(d,.35)*s);float h=mod((gl_FragCoord.x+gl_FragCoord.y)/uPR,5.);if(d<-.12&&s>0.&&h<1.2)k=mix(k,vec3(.09,.09,.11),.8);gl_FragColor=vec4(k,1.);\n#include <colorspace_fragment>\n}`});
const inkMat=new T.ShaderMaterial({side:T.BackSide,uniforms:uni,vertexShader:`uniform float uT;void main(){vec4 p=modelViewMatrix*vec4(position,1.);vec3 n=normalize(normalMatrix*normal);
 float w=.0085+.003*sin(position.y*37.+position.x*23.+uT*2.1);p.xyz+=n*w;gl_Position=projectionMatrix*p;}`,fragmentShader:`void main(){gl_FragColor=vec4(.009,.009,.012,1.);\n#include <colorspace_fragment>\n}`});
const pal={skin:['#fffdf6','#d9b48c',.62],joint:['#e9e3d3','#a97f58',.6],shorts:['#3b3d46','#23252c',.85],shoe:['#ffcf0d','#ffcf0d',.5],on:[RED,RED,.45],steel:['#c9ccd2','#b9bec7',.25],dark:['#4a4c55','#26272c',.6],wood:['#ead9b0','#c79a5b',.7],pad:['#5a6cae','#1b48b8',.6],rope:[RED,RED,.5],mat:['#dfe6f7','#8ea4dc',.9]};
const M={};for(const k in pal){const[a,b,r]=pal[k];M[k]={sk:sketchMat(a),re:new T.MeshStandardMaterial({color:b,roughness:r,metalness:k==='steel'?.8:0})}}

/* ---------- geometry ---------- */
const lathe=(pts,sx=1,sz=1)=>{const g=new T.LatheGeometry(new T.SplineCurve(pts.map(([r,y])=>new T.Vector2(Math.max(r,.0005),y))).getPoints(18).map(p=>new T.Vector2(Math.max(p.x,.0005),p.y)),20);g.scale(sx,1,sz);g.computeVertexNormals();return g};
const ball=(r,x=1,y=1,z=1)=>{const g=new T.SphereGeometry(r,20,14);g.scale(x,y,z);g.computeVertexNormals();return g};
const rbox=(x,y,z)=>{const g=new T.BoxGeometry(x,y,z);return g};
const cyl=(r,h,s=20)=>new T.CylinderGeometry(r,r,h,s);
class Part extends T.Group{constructor(geo,mat,ink=true){super();this.m=new T.Mesh(geo,M[mat].re);this.m.castShadow=true;this.m.receiveShadow=true;this.k=mat;this.add(this.m);if(ink){this.o=new T.Mesh(geo,inkMat);this.add(this.o)}}
 set mat(k){this.k=k}look(s){this.m.material=M[this.k][s?'sk':'re'];if(this.o)this.o.visible=s}}

/* ---------- body ---------- */
export class Body extends T.Group{
 constructor(){super();this.seg={};this.mus={};
  const seg=n=>{const g=new T.Group();this.seg[n]=g;this.add(g);return g};
  const put=(g,geo,mat,p=[0,0,0],r=0,mu)=>{const a=new Part(geo,mat);a.position.set(...p);a.rotation.z=r;g.add(a);if(mu)(this.mus[mu]??=[]).push([a,mat]);return a};
  const pel=seg('pel'),lum=seg('lum'),tho=seg('tho'),hd=seg('head');
  put(pel,ball(.135,.82,.78,1.12),'shorts',[0,.045,0]);
  for(const s of[1,-1])put(pel,ball(.085,.95,1,.9),'shorts',[-.062,-.005,s*.07],0,'glutes');
  put(lum,ball(.115,.8,1.05,1.05),'skin',[0,.07,0]);
  put(lum,ball(.085,.55,1.25,.95),'skin',[.055,.075,0],0,'abs');
  for(const s of[1,-1]){put(lum,ball(.05,.7,1.6,.6),'skin',[-.065,.08,s*.035],0,'lowback');put(lum,ball(.05,1,1.7,.6),'skin',[.01,.07,s*.095],0,'obliques')}
  put(tho,ball(.165,.72,1.02,1.0),'skin',[-.005,.115,0]);
  for(const s of[1,-1]){put(tho,ball(.088,.55,.75,1.02),'skin',[.085,.145,s*.075],0,'chest');put(tho,ball(.1,.6,1.35,.62),'skin',[-.055,.08,s*.105],0,'lats');put(tho,ball(.07,.7,.9,1.2),'skin',[-.06,.2,s*.07],0,'traps')}
  put(hd,lathe([[.052,-.02],[.047,.05],[.05,.09]]),'skin',[0,0,0]);
  put(hd,ball(.098,1.0,1.22,.86),'skin',[.018,.165,0]);put(hd,ball(.02,1.1,1,.8),'skin',[.118,.15,0]);
  put(hd,ball(.1,1.0,.95,.9),'dark',[-.006,.2,0]);
  for(const s of['R','L']){const z=s==='R'?1:-1;let g=seg('ua'+s);
   put(g,ball(.068,1,1.12,.95),'skin',[0,-.012,z*.012],0,'delts');
   put(g,lathe([[.03,-.29],[.036,-.24],[.044,-.15],[.046,-.08],[.03,0]]),'skin');
   put(g,ball(.036,.85,2.1,.9),'skin',[.02,-.15,0],0,'biceps');put(g,ball(.036,.85,2.2,.9),'skin',[-.021,-.14,0],0,'triceps');
   g=seg('fa'+s);put(g,ball(.034),'joint');put(g,lathe([[.022,-.26],[.026,-.2],[.041,-.09],[.036,-.02],[.02,0]]),'skin',[0,0,0],0,'forearms');
   g=seg('ha'+s);put(g,ball(.042,.85,1.1,.72),'skin',[0,-.035,0]);this['fl'+s]=put(g,ball(.04,.42,1.5,.85),'skin',[0,-.07,0]);
   g=seg('th'+s);put(g,lathe([[.045,-.43],[.052,-.37],[.07,-.2],[.083,-.08],[.075,0],[.03,.05]]),'skin');
   put(g,lathe([[.079,-.2],[.09,-.1],[.09,0],[.05,.06]]),'shorts');
   put(g,ball(.058,.72,2.5,.98),'skin',[.032,-.235,0],0,'quads');put(g,ball(.05,.72,2.6,.95),'skin',[-.034,-.23,0],0,'hams');put(g,ball(.042,.9,2.4,.6),'skin',[0,-.18,-z*.045],0,'adductors');
   g=seg('sh'+s);put(g,ball(.048),'joint');put(g,lathe([[.028,-.42],[.031,-.36],[.046,-.18],[.05,-.1],[.03,0]]),'skin');
   put(g,ball(.044,.85,2.1,1),'skin',[-.022,-.14,0],0,'calves');
   g=seg('fo'+s);const f=new T.CapsuleGeometry(.042,.15,6,14);f.rotateZ(Math.PI/2);f.scale(1,.85,1.02);put(g,f,'shoe',[.055,-.043,0]);put(g,ball(.043),'shoe',[0,-.02,0]);
  }}
 target(list=[]){for(const k in this.mus)for(const[a,m]of this.mus[k])a.mat=list.includes(k)?'on':m}
}
const frame=(g,o,up,front)=>{const y=up.clone().normalize(),z=V().crossVectors(front,y);if(z.lengthSq()<1e-6)z.set(0,0,1);z.normalize();const x=V().crossVectors(y,z);g.position.copy(o);g.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(x,y,z))};
const ik=(a,t,l1,l2,pole)=>{const d=V().subVectors(t,a);let n=d.length();const mx=l1+l2-.002,mn=Math.abs(l1-l2)+.02,over=Math.max(0,n-mx);if(n<1e-5)d.set(0,-1,0),n=1;d.divideScalar(n);n=T.MathUtils.clamp(n,mn,mx);
 const c=(l1*l1+n*n-l2*l2)/(2*l1*n),h=l1*Math.sqrt(Math.max(0,1-c*c)),p=pole.clone().addScaledVector(d,-pole.dot(d));if(p.lengthSq()<1e-6)p.set(1,0,0).addScaledVector(d,-d.x);p.normalize();
 return{mid:a.clone().addScaledVector(d,l1*c).addScaledVector(p,h),end:a.clone().addScaledVector(d,n),pole:p,over}};

/* ---------- pose ---------- */
// Upper-case keys are the figure's left side. Missing left keys mirror the right.
export const BASE={p:[0,.93,0],r:[0,0,0],sp:[0,0,0,0],hd:0,hy:0,sh:[0,0],f:[0,.08,.1,0,0],h:[.03,-.57,.07],e:[-.6,-.25,.35],k:0,kr:0,ph:0};
const HC=(m,a)=>m==='c'?a:a;
export function solve(b,q,o){const S=b.seg,rot=(p,y,r)=>new T.Quaternion().setFromEuler(new T.Euler(0,y*D,0)).multiply(new T.Quaternion().setFromEuler(new T.Euler(r*D,0,0))).multiply(new T.Quaternion().setFromEuler(new T.Euler(0,0,-p*D)));
 let over=0;const P=V(...q.p),Q=rot(...q.r),ax=(Q,x,y,z)=>V(x,y,z).applyQuaternion(Q);
 S.pel.position.copy(P);S.pel.quaternion.copy(Q);
 const w=P.clone().add(ax(Q,0,.12,0)),Q1=Q.clone().multiply(rot(q.sp[0],q.sp[2]*.4,q.sp[3]*.5));S.lum.position.copy(w).add(ax(Q1,0,-.03,0));S.lum.quaternion.copy(Q1);
 const c=w.clone().add(ax(Q1,0,.16,0)),Q2=Q1.clone().multiply(rot(q.sp[1],q.sp[2]*.6,q.sp[3]*.5));S.tho.position.copy(c);S.tho.quaternion.copy(Q2);
 const t=c.clone().add(ax(Q2,0,.24,0)),Q3=Q2.clone().multiply(rot(q.hd,q.hy,0));S.head.position.copy(t).add(ax(Q2,-.005,.0,0));S.head.quaternion.copy(Q3);
 const J={hip:P,chest:t,Q,Q2};
 for(const s of['R','L']){const z=s==='R'?1:-1,g=(k)=>{const l=k.toUpperCase();return s==='L'&&q[l]?q[l]:q[k]},own=k=>s==='L'&&q[k.toUpperCase()]!==undefined;
  // leg
  const hip=P.clone().add(ax(Q,0,0,z*.095)),f=g('f'),kn=(own('k')?q.K:q.k)*D,fz=own('f')?f[2]:z*f[2],yaw=(f[4]||0)*(own('f')?1:z);
  const tgt=o.fm==='c'?hip.clone().add(ax(Q,f[0],f[1],own('f')?f[2]:z*f[2])):V(f[0],f[1],fz);
  const kr=own('kr')?q.KR:z*q.kr;const pole=ax(Q,Math.cos(kn),0,z*Math.sin(kn));if(o.kw)pole.set(...(o.kw.length?o.kw:[1,0,0])).setZ(pole.z+z*Math.sin(kn));
  const A=ik(hip,tgt,L.thigh,L.shin,pole);over=Math.max(over,A.over);
  const front=A.pole;frame(S['th'+s],hip,V().subVectors(hip,A.mid),front);frame(S['sh'+s],A.mid,V().subVectors(A.mid,A.end),front);
  const F=S['fo'+s];F.position.copy(A.end);if(o.fm==='c'){F.quaternion.copy(S['sh'+s].quaternion).multiply(rot(f[3]||0,0,0))}else F.quaternion.copy(rot(f[3]||0,-yaw,0).premultiply(new T.Quaternion()));
  if(o.fm!=='c')F.quaternion.copy(new T.Quaternion().setFromEuler(new T.Euler(0,-yaw*D-(o.fy||0)*D,0)).multiply(new T.Quaternion().setFromEuler(new T.Euler(0,0,-(f[3]||0)*D))));
  // arm
  const sh=t.clone().add(ax(Q2,q.sh[1]*.05,-.035+q.sh[0]*.045,z*.185)),h=g('h'),e=own('e')?q.E:[q.e[0],q.e[1],z*q.e[2]];
  const hz=own('h')?h[2]:z*h[2],ht=(s==='L'&&o.HM||o.hm)==='w'?V(h[0],h[1],hz):sh.clone().add(ax(Q2,h[0],h[1],hz));
  const flat=o.flat&&(s==='R'||!o.oneFlat);const B=ik(sh,ht,L.ua,flat?L.wrist:L.fa,ax(Q2,...e));over=Math.max(over,B.over);
  const inn=V().subVectors(B.mid,sh).cross(V().subVectors(B.end,B.mid));frame(S['ua'+s],sh,V().subVectors(sh,B.mid),B.pole.clone().negate());frame(S['fa'+s],B.mid,V().subVectors(B.mid,B.end),B.pole.clone().negate());
  const H=S['ha'+s];b['fl'+s].visible=!!flat||!!o.open;
  if(flat){H.position.copy(B.end);const yw=(o.flat===true?0:o.flat)*D;const dir=V(Math.cos(yw),0,-z*Math.sin(yw)*(o.turn?1:1));const nrm=o.fn?V(...o.fn):V(0,1,0);if(o.fd)dir.set(...o.fd);frame(H,B.end,dir.clone().negate(),nrm)}
  else{const dv=V().subVectors(B.end,B.mid).normalize();H.position.copy(B.mid).addScaledVector(dv,L.wrist);H.quaternion.copy(S['fa'+s].quaternion)}
  J['hand'+s]=flat?B.end.clone():B.end.clone();J['foot'+s]=A.end.clone();J['Qf'+s]=F.quaternion.clone();J['Qh'+s]=H.quaternion.clone();J['knee'+s]=A.mid.clone();J['elb'+s]=B.mid.clone()}
 J.over=over;return J}

/* ---------- timeline ---------- */
const num=(a,b,u)=>a+(b-a)*u,cat=(a,b,c,d,u)=>.5*((2*b)+(c-a)*u+(2*a-5*b+4*c-d)*u*u+(3*b-a-3*c+d)*u**3);
const sl=(a,b,u)=>{const A=V(...a),B=V(...b),la=A.length(),lb=B.length();if(la<1e-4||lb<1e-4)return a.map((x,i)=>num(x,b[i],u));const w=A.angleTo(B);if(w<1e-3||w>3.1)return a.map((x,i)=>num(x,b[i]??x,u));const s=Math.sin(w),v=A.multiplyScalar(Math.sin((1-u)*w)/s/la).add(B.multiplyScalar(Math.sin(u*w)/s/lb)).multiplyScalar(num(la,lb,u));return[v.x,v.y,v.z,...a.slice(3).map((x,i)=>num(x,b[i+3]??0,u))]};
export function prep(a){if(a.K)return a;const b={...BASE,...a.b};a.K=a.k.map(([d,o])=>({d,q:{...b,...o}}));const keys=new Set(a.K.flatMap(k=>Object.keys(k.q)));
 for(const k of a.K)for(const n of keys)if(k.q[n]===undefined){const l=n.toLowerCase(),v=k.q[l];k.q[n]=n==='E'||n==='F'||n==='H'?[v[0],v[1],-v[2],...v.slice(3).map((x,i)=>i===1?-x:x)]:n==='KR'?-v:v}
 a.dur=a.K.reduce((s,k)=>s+k.d,0);return a}
export function sample(a,t){prep(a);t=((t%a.dur)+a.dur)%a.dur;let i=0,s=0;const n=a.K.length;while(t>s+a.K[i].d&&i<n-1)s+=a.K[i++].d;const B=a.K[i],A=a.K[(i+n-1)%n];let u=B.d?(t-s)/B.d:1;const q={};
 if(!a.lin)u=u*u*(3-2*u);const Z=a.K[(i+n-2)%n],C=a.K[(i+1)%n];
 for(const k in B.q){const x=A.q[k],y=B.q[k];if(typeof y==='number'){q[k]=a.lin&&k!=='ph'?cat(Z.q[k],x,y,C.q[k],u):num(x,y,u);continue}
  const l=k.toLowerCase(),polar=(l==='h'&&(k==='H'&&a.HM||a.hm)!=='w')||(l==='f'&&a.fm==='c');
  q[k]=a.lin?y.map((v,j)=>cat(Z.q[k][j]??0,x[j]??0,v??0,C.q[k][j]??0,u)):polar?sl(x,y,u):y.map((v,j)=>num(x[j]??0,v??0,u))}
 q.u=t/a.dur;return q}

/* ---------- props ---------- */
const Z90=new T.Quaternion().setFromEuler(new T.Euler(Math.PI/2,0,0));
const tube=(pts,r=.008)=>new T.TubeGeometry(new T.CatmullRomCurve3(pts),Math.max(8,pts.length*2),r,6);
function barbell(len=1.9,pr=.225){const g=new T.Group(),a=(geo,m,z)=>{geo.rotateX(Math.PI/2);const p=new Part(geo,m);p.position.z=z;g.add(p)};a(cyl(.014,len),'steel',0);for(const s of[1,-1]){a(cyl(pr,.045,28),'on',s*(len/2-.2));a(cyl(pr*.75,.035,28),'dark',s*(len/2-.155));a(cyl(.03,.1),'steel',s*(len/2-.08))}return g}
function dumbbell(){const g=new T.Group();const a=(geo,m,z)=>{geo.rotateX(Math.PI/2);const p=new Part(geo,m);p.position.z=z;g.add(p)};a(cyl(.014,.2),'steel',0);for(const s of[1,-1])a(cyl(.055,.07,12),'dark',s*.1);return g}
const PR={
 bb:()=>{const g=barbell();return[g,J=>g.position.addVectors(J.handR,J.handL).multiplyScalar(.5)]},
 bbat:(w,x,y,len)=>{const g=barbell(len);return[g,J=>g.position.copy(w==='hip'?J.hip:J.chest).add(V(x,y,0).applyQuaternion(w==='hip'?J.Q:J.Q2))]},
 db:(who='RL',rx=0,ry=0)=>{const g=new T.Group(),l=[...who].map(s=>{const d=dumbbell();g.add(d);return[s,d]});return[g,J=>l.forEach(([s,d])=>{d.position.copy(J['hand'+s]);d.rotation.set(rx*D,ry*D,0)})]},
 box:(x,y,z,w,h,d,m='wood',rz=0)=>{const p=new Part(rbox(w,h,d),m);p.position.set(x,y,z);p.rotation.z=rz*D;return[p]},
 rod:(x,y,z,len,ax='z',m='steel',r=.017)=>{const c=cyl(r,len,14);if(ax==='z')c.rotateX(Math.PI/2);if(ax==='x')c.rotateZ(Math.PI/2);const p=new Part(c,m);p.position.set(x,y,z);return[p]},
 rig:(y=2.25,x=0,w=.75)=>{const g=new T.Group();const a=(gm,q)=>{const p=new Part(gm,'steel');p.position.set(...q);g.add(p)};const c=cyl(.017,w*2+.1,14);c.rotateX(Math.PI/2);a(c,[x,y,0]);for(const s of[1,-1])a(cyl(.025,y,12),[x,y/2,s*(w+.05)]);return[g]},
 mat:(x=0,w=1.9,d=.75)=>{const p=new Part(rbox(w,.015,d),'mat');p.position.set(x,.004,0);return[p]},
 follow:(w,x,y,sx,sy,sz,m='pad',off=0)=>{const p=new Part(rbox(sx,sy,sz),m);return[p,J=>{if(w==='feet'){p.position.addVectors(J.footR,J.footL).multiplyScalar(.5).add(V(x,y,0).applyQuaternion(J.QfR));p.quaternion.copy(J.QfR)}else{const c=w==='hip';p.position.copy(c?J.hip:J.chest).add(V(x,y,0).applyQuaternion(c?J.Q:J.Q2));p.quaternion.copy(c?J.Q:J.Q2)}}]},
 cable:(x,y,z,who='RL',m='dark',mirror=true)=>{const g=new T.Group();const l=[...who].map(s=>{const p=new Part(tube([V(),V(0,.1,0)]),m);g.add(p);return[s,p]});return[g,J=>l.forEach(([s,p])=>{const a=V(x,y,mirror&&s==='L'?-z:z),t=tube([a,a.clone().lerp(J['hand'+s],.5),J['hand'+s]],.007);p.m.geometry.dispose();p.m.geometry=t;p.o.geometry=t})]},
 pdbar:(w=.5)=>{const c=cyl(.016,w*2,12);c.rotateX(Math.PI/2);const p=new Part(c,'steel');return[p,J=>p.position.addVectors(J.handR,J.handL).multiplyScalar(.5)]},
 rope:(turns=1,ph=0,o={})=>{const p=new Part(tube([V(),V(0,.1,0)]),'rope');return[p,(J,q)=>{const a=-(q.u*turns+ph)*Math.PI*2-Math.PI/2,R=o.R||Math.max(.5,(J.handR.y+J.handL.y)/2-.02),n=22,pts=[];for(let i=0;i<=n;i++){const s=i/n,b=Math.pow(Math.sin(Math.PI*s),.55),c=J.handR.clone().lerp(J.handL,s);const wide=Math.sin(Math.PI*2*s)*.12;pts.push(c.add(V(Math.cos(a)*b*R,Math.sin(a)*b*R,wide*(o.x?-1:1))))}const t=tube(pts,.0075);p.m.geometry.dispose();p.m.geometry=t;p.o.geometry=t}]},
 pdband:()=>{const p=new Part(tube([V(),V(0,.1,0)]),'rope');return[p,J=>{const t=tube([J.handR,J.handR.clone().lerp(J.handL,.5),J.handL],.012);p.m.geometry.dispose();p.m.geometry=t;p.o.geometry=t}]},
 flow:()=>{const p=new Part(tube([V(),V(0,.1,0)]),'rope');return[p,(J,q)=>{const A=J.handR,B=J.handL,a=q.u*Math.PI*4,s=Math.sin(q.u*Math.PI*2)>0?1:-1,pts=[];for(let i=0;i<=20;i++){const k=i/20,b=Math.sin(Math.PI*k);pts.push(A.clone().lerp(B,k).add(V(Math.sin(a)*b*.55,-Math.cos(a)*b*.6,s*b*.5)))}const t=tube(pts,.012);p.m.geometry.dispose();p.m.geometry=t;p.o.geometry=t}]},
};

/* ---------- stage: one renderer, many small canvases ---------- */
export class Stage{
 constructor(){const r=this.r=new T.WebGLRenderer({antialias:true,alpha:false,preserveDrawingBuffer:true});r.shadowMap.enabled=true;r.shadowMap.type=T.PCFShadowMap;r.setClearColor(PAPER);r.autoClear=false;
  const s=this.s=new T.Scene();this.cam=new T.PerspectiveCamera(26,1,.1,30);s.add(this.body=new Body());
  s.add(this.amb=new T.HemisphereLight('#fff','#c9b999',1.7));const d=this.sun=new T.DirectionalLight('#fff',2.6);d.position.set(1.6,4,2.6);d.castShadow=true;d.shadow.mapSize.set(1024,1024);d.shadow.radius=4;Object.assign(d.shadow.camera,{left:-2.2,right:2.2,top:2.6,bottom:-1.6,near:.5,far:9});d.shadow.bias=-.0006;d.shadow.normalBias=.02;s.add(d);
  this.floor=new T.Mesh(new T.PlaneGeometry(40,40),new T.ShadowMaterial({opacity:.26}));this.floor.rotation.x=-Math.PI/2;this.floor.receiveShadow=true;s.add(this.floor);this.cache=new Map()}
 load(id,a){let c=this.cache.get(id);if(!c){prep(a);c={g:new T.Group(),up:[],over:0};for(const[n,...x]of a.P||[]){const[o,u]=PR[n](...x);c.g.add(o);if(u)c.up.push(u)}
   const bx=new T.Box3(),big=new T.Box3();for(let i=0;i<12;i++){const q=sample(a,a.dur*i/12),J=solve(this.body,q,a);c.over=Math.max(c.over,J.over);this.body.updateMatrixWorld(true);bx.setFromObject(this.body);big.union(bx)}
   if(a.fit)big.union(new T.Box3(V(...a.fit[0]),V(...a.fit[1])));c.box=big;c.ctr=big.getCenter(V());c.rad=big.getSize(V()).length()/2;this.cache.set(id,c)}return c}
 draw(id,a,t,cv,{az,el,wipe=0,w,h,dpr=2}={}){const c=this.load(id,a),W=Math.round(w*dpr),H=Math.round(h*dpr),r=this.r;if(r.domElement.width<W||r.domElement.height<H)r.setSize(Math.max(W,r.domElement.width),Math.max(H,r.domElement.height),false);
  if(this.g!==c.g){if(this.g)this.s.remove(this.g);this.s.add(this.g=c.g);this.body.target(a.m)}
  const q=sample(a,t),J=solve(this.body,q,a);c.up.forEach(u=>u(J,q));
  const y=(az??a.c?.[0]??32)*D,e=(el??a.c?.[1]??9)*D,asp=W/H,cam=this.cam,fv=cam.fov*D;cam.aspect=asp;
  // fit: project the box corners on the view axes
  const dir=V(Math.sin(y)*Math.cos(e),Math.sin(e),Math.cos(y)*Math.cos(e)),rt=V(Math.cos(y),0,-Math.sin(y)),up=V().crossVectors(dir,rt);let mw=0,mh=0;const b=c.box;for(let i=0;i<8;i++){const p=V(i&1?b.max.x:b.min.x,i&2?b.max.y:b.min.y,i&4?b.max.z:b.min.z).sub(c.ctr);mw=Math.max(mw,Math.abs(p.dot(rt)));mh=Math.max(mh,Math.abs(p.dot(up)))}
  const dist=Math.max(mh*1.1/Math.tan(fv/2),mw*1.08/(Math.tan(fv/2)*asp))+c.rad*.45;cam.position.copy(c.ctr).addScaledVector(dir,dist);cam.lookAt(c.ctr);cam.updateProjectionMatrix();
  uni.uT.value=Math.floor(performance.now()/130)%60;uni.uPR.value=dpr;
  r.setViewport(0,0,W,H);r.setScissorTest(true);r.setScissor(0,0,W,H);r.clear();const cut=Math.round(W*wipe),P=k=>this.s.traverse(o=>o.look?.(k));
  if(cut<W){r.setScissor(cut,0,W-cut,H);P(true);this.floor.material.opacity=.16;r.render(this.s,cam)}
  if(cut>0){r.setScissor(0,0,cut,H);P(false);this.floor.material.opacity=.28;r.render(this.s,cam)}
  if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H}cv.getContext('2d').drawImage(r.domElement,0,r.domElement.height-H,W,H,0,0,W,H);return c}
}
