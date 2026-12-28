// Checks the exercise data and every pose without a browser: node tools/check.mjs
import{E,T,SL,SORE,SHORT,LAD,ALSO,NOTE,REST}from'../app/data.js';import{A}from'../app/moves.js';import{Body,sample,solve,countAt}from'../app/figure.js';
let n=0,bad=0;const ok=(c,m)=>{n++;if(!c){bad++;console.log('FAIL',m)}};
const GYMLESS=Object.keys(E).filter(k=>E[k].q===0),inS=(k,s)=>E[k].s===s||!!ALSO[s]?.includes(k);
// data
for(const e of Object.values(E)){ok(SL[e.s],`${e.id}: unknown group ${e.s}`);ok(A[e.fig],`${e.id}: no figure ${e.fig}`);ok(e.n&&e.how&&e.bad,`${e.id}: missing text`);ok([0,1,2].includes(e.g),`${e.id}: shoulder gate`);ok(!/\u2014/.test(e.n+e.how+e.bad),`${e.id}: em dash`)}
for(const[t,[,,w,b]]of Object.entries(T)){ok(w>0,t);for(const[s]of b)ok(SL[s],`${t}: unknown group ${s}`);for(const s of SHORT[t])ok(b.some(x=>x[0]===s),`${t}: short session uses ${s}`);const m=b.reduce((a,x)=>a+x[1],0);ok(m>=50&&m<=66,`${t}: ${m} minutes`)}
for(const[s,l]of Object.entries(ALSO))for(const k of l)ok(E[k]&&SL[s],`ALSO ${s}: ${k}`);
for(const[,l]of LAD)for(const[k]of l)ok(E[k],`ladder: ${k}`);for(const k of REST)ok(E[k],`rest: ${k}`);for(const k in NOTE)ok(T[k],`note: ${k}`);
// runner and dance sessions must work with a sore shoulder, in a room, with a real choice in every block
for(const t of['rleg','dance'])for(const[s]of T[t][3]){const l=GYMLESS.filter(k=>inS(k,s)&&E[k].g===0);ok(l.length>=2,`${t}/${s}: only ${l.length} choices when sore`)}
const NEW=Object.keys(E).filter(k=>/^(single|hinge|calves|dshuf|dama|dhip|djump)$/.test(E[k].s));
for(const k of NEW){const a=A[E[k].fig];ok(!(a.P||[]).some(p=>/^(db|bb|bbat|cable|pdbar|pdband|rope|rig)$/.test(p[0])),`${k}: something in the hands`);ok(a.hm!=='w'&&a.HM!=='w',`${k}: weight on the hands`)}
// poses: limbs reach, soles stay above the floor and out of the boxes, both halves of a dance step are even
const body=new Body(),sole=[];
for(const k of NEW){const id=E[k].fig,a=A[id],boxes=(a.P||[]).filter(p=>p[0]==='box'&&!p[8]);let over=0,low=9,inside=0,knee=9;const N=240;
 for(let i=0;i<N;i++){const J=solve(body,sample(a,a.dur?a.dur*i/N:0),a);over=Math.max(over,J.over);
  for(const s of['R','L']){const f=J['foot'+s],q=J['Qf'+s];for(const[x,y]of[[-.05,-.075],[.15,-.075]]){const p=f.clone().set(x,y,0).applyQuaternion(q).add(f);low=Math.min(low,p.y);for(const[,bx,by,bz,w,h,d]of boxes)if(Math.abs(p.x-bx)<w/2-.02&&Math.abs(p.z-bz)<d/2-.02)inside=Math.max(inside,by+h/2-p.y)}
   const hip=J.hip,fwd=f.clone().set(1,0,0).applyQuaternion(J.Q),mid=hip.clone().add(f).multiplyScalar(.5);knee=Math.min(knee,J['knee'+s].clone().sub(mid).dot(fwd))}}
 ok(over<.02,`${id}: a limb is ${over.toFixed(2)} m short`);ok(low>-.035,`${id}: a foot goes ${(-low).toFixed(3)} m under the floor`);ok(inside<.035,`${id}: a foot goes ${inside.toFixed(3)} m into the step`);ok(knee>-.03,`${id}: a knee bends backwards ${knee.toFixed(2)}`);
 if(/^d(shuf|ama|hip|jump)$/.test(E[k].s)){const l=a.k.filter(x=>x[2]).map(x=>x[2]);ok(l[0]==='1',`${id}: starts on ${l[0]}`);const nums=l.filter(x=>x!=='&').map(Number);ok(nums.every((v,i)=>v===i+1),`${id}: counts ${l}`);let t=0;for(const[d,,c]of a.k){t+=d;if(c)ok(countAt(a,t+.005)===c,`${id}: shows ${countAt(a,t+.005)} on ${c}`)}}else ok(countAt(a,0)==='',`${id}: should not count`)}
ok(countAt(A.squat,1)==='','squat should not count');
console.log(`${n-bad} of ${n} checks passed, ${Object.keys(E).length} moves, ${Object.keys(A).length} figures`);process.exit(bad?1:0);
