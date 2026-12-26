// Saves on the device first, then syncs when signed in. One record per path, newest edit wins.
import{URL_,KEY}from'./config.js';
const LS=(k,v)=>{try{if(v===undefined)return JSON.parse(localStorage.getItem(k));v===null?localStorage.removeItem(k):localStorage.setItem(k,JSON.stringify(v));return true}catch{return v===undefined?null:false}};
let D=LS('docs')||{},au=LS('auth'),since=LS('since')||'',on=()=>{},busy=null,again=false;
export const st={get email(){return au?.email},ready:!!URL_,state:'idle'};
export const watch=f=>on=f;
export const get=p=>D[p]&&!D[p].del?D[p].data:undefined;
export const list=c=>Object.keys(D).filter(p=>p.startsWith(c+'/')&&!D[p].del).map(p=>({id:p.slice(c.length+1),...D[p].data}));
const save=()=>LS('docs',D);
export const set=(p,data)=>{D[p]={data,at:Math.max(Date.now(),(D[p]?.at||0)+1),del:false,dirty:1};const ok=save();sync();return ok};
export const del=p=>{if(D[p]){D[p]={...D[p],at:Math.max(Date.now(),D[p].at+1),del:true,dirty:1};save();sync()}};
const err=async r=>{let m='';try{const j=await r.json();m=j.msg||j.message||j.error_description||''}catch{}const e=new Error(m||'Error '+r.status);e.status=r.status;return e};
const token=async(kind,body)=>{const r=await fetch(`${URL_}/auth/v1/${kind}`,{method:'POST',headers:{apikey:KEY,'content-type':'application/json'},body:JSON.stringify(body)});if(!r.ok)throw await err(r);const j=await r.json();if(!j.access_token)throw new Error('Check your email to confirm the account, then sign in.');au={t:j.access_token,r:j.refresh_token,x:Date.now()+(j.expires_in-60)*1000,email:j.user?.email,id:j.user?.id};LS('auth',au)};
export const signIn=async(email,password,create,code)=>{const last=LS('owner');await token(create?'signup':'token?grant_type=password',create?{email,password,data:{code}}:{email,password});if(last&&last!==au.id){D={};save()}LS('owner',au.id);since='';LS('since',since);await sync()};
export const signOut=async()=>{await sync();const left=Object.values(D).some(d=>d.dirty);if(left&&au)throw new Error('Some entries have not synced yet. Go online first, then sign out.');const t=au?.t;au=null;LS('auth',null);D={};save();since='';LS('since',since);if(t)fetch(`${URL_}/auth/v1/logout?scope=local`,{method:'POST',headers:{apikey:KEY,authorization:'Bearer '+t}}).catch(()=>{});on()};
const api=async(q,o={})=>{if(Date.now()>au.x)await token('token?grant_type=refresh_token',{refresh_token:au.r});const r=await fetch(`${URL_}/rest/v1/${q}`,{...o,headers:{apikey:KEY,authorization:'Bearer '+au.t,'content-type':'application/json',...o.headers}});if(!r.ok)throw await err(r);return r};
const run=async()=>{const up=Object.keys(D).filter(p=>D[p].dirty),sent=up.map(p=>({path:p,data:D[p].data??null,at:D[p].at,del:!!D[p].del}));
 if(sent.length){await api('docs?on_conflict=user_id,path',{method:'POST',headers:{prefer:'resolution=merge-duplicates,return=minimal'},body:JSON.stringify(sent)});for(const s of sent)if(D[s.path]?.at===s.at)delete D[s.path].dirty}
 let ch=false;for(;;){const rows=await(await api(`docs?select=path,data,at,del,srv&order=srv&limit=500${since?`&srv=gt.${encodeURIComponent(since)}`:''}`)).json();for(const r of rows){const h=D[r.path];if(!h||r.at>h.at){D[r.path]={data:r.data,at:r.at,del:r.del};ch=true}since=r.srv}if(rows.length<500)break}
 save();LS('since',since);return ch};
export const sync=()=>{if(!au||!URL_)return Promise.resolve();if(busy){again=true;return busy}st.state='syncing';let ch=false;
 busy=(async()=>{try{do{again=false;ch=await run()||ch}while(again);st.state='ok'}catch(e){st.state='offline';if(e.status===400||e.status===401){st.state='expired'}}finally{busy=null}on(ch)})();return busy};
addEventListener('online',sync);document.addEventListener('visibilitychange',()=>document.hidden||sync());
export const local=LS;
