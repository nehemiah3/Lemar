export const DISP=['Inquiry Resolved','Information Provided','Complaint','Technical Support','Follow-Up Required','Escalated','No Answer'];
export const PRI=['Low','Medium','High','Urgent'],TST=['Open','In Progress','Pending','Resolved','Closed'],AV=['Available','Busy','Break','Offline'];
export async function api(method:string,path:string,body?:any):Promise<any>{
  const r=await fetch('/api/v1'+path,{method,credentials:'include',headers:body?{'Content-Type':'application/json'}:{},body:body?JSON.stringify(body):undefined});
  const j=await r.json().catch(()=>({}));
  if(!r.ok){const e:any=new Error(j.error?.message||'Request failed');e.code=j.error?.code;e.status=r.status;throw e}
  return j;
}
export const fmt=(s:number)=>[Math.floor(s/3600),Math.floor(s/60)%60,s%60].map(x=>String(x).padStart(2,'0')).join(':');
export function liveDur(c:any,t=Date.now()){ // mirrors backend calcDur
  if(!c.answered_at)return 0;const end=c.ended_at?Date.parse(c.ended_at):t;let h=c.held_ms||0;
  if(c.hold_started_at)h+=end-Date.parse(c.hold_started_at);return Math.max(0,Math.round((end-Date.parse(c.answered_at)-h)/1000));
}
export const dt=(t?:string)=>t?new Date(t).toLocaleString():'—';
