import {useEffect,useState,useCallback,lazy,Suspense} from 'react';
import {BarChart,Bar,XAxis,YAxis,Tooltip,ResponsiveContainer} from 'recharts';
import {Phone,Users,LayoutDashboard,History,Ticket,UserCog,ScrollText,LogOut,Bell} from 'lucide-react';
import {api,fmt,liveDur,dt,DISP,PRI,TST,AV} from './api';

const LemarHome=lazy(()=>import('./home/LemarHome'));

let toastFn:(m:string)=>void=()=>{};
const fail=(e:any)=>toastFn(e.message);
const btn='rounded-md bg-teal px-3 py-2 text-white text-sm disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal';
const ghost='rounded-md border border-slate-300 bg-white px-3 py-2 text-sm';
const inp='w-full rounded-md border border-slate-300 bg-white px-2 py-2 text-sm';
const Card=({title,children}:any)=><section className="mb-4 rounded-lg border border-slate-200 bg-white p-4">{title&&<h2 className="mb-3 font-semibold">{title}</h2>}{children}</section>;
const Field=({label,children}:any)=><label className="block text-xs text-slate-500">{label}<div className="mt-1 text-slate-900">{children}</div></label>;
const Empty=({children}:any)=><p className="p-4 text-center text-sm text-slate-500">{children}</p>;
const Loading=()=><p className="p-4 text-sm text-slate-500">Loading…</p>;
const Pill=({s}:any)=><span className={`rounded-full px-2 py-0.5 text-xs ${['Completed','Resolved','Closed','Available'].includes(s)?'bg-green-100 text-green-800':['Missed','Cancelled','Urgent'].includes(s)?'bg-red-100 text-red-800':['High','On Hold','Pending','Busy'].includes(s)?'bg-amber-100 text-amber-800':'bg-slate-100'}`}>{s}</span>;
const Table=({head,rows,empty}:any)=>rows.length?<div className="overflow-x-auto"><table className="w-full text-left text-sm"><thead><tr>{head.map((h:string)=><th key={h} className="p-2 text-slate-500">{h}</th>)}</tr></thead><tbody>{rows.map((r:any[],i:number)=><tr key={i} className="border-t border-slate-100">{r.map((c,j)=><td key={j} className="whitespace-nowrap p-2">{c}</td>)}</tr>)}</tbody></table></div>:<Empty>{empty}</Empty>;
function useLoad<T>(fn:()=>Promise<T>,deps:any[]=[]){const[d,setD]=useState<T|null>(null);const reload=useCallback(()=>{fn().then(setD).catch(fail)},deps);useEffect(reload,[reload]);return[d,reload] as const}

function Login({onDone}:any){
  const[email,setE]=useState(''),[pw,setP]=useState('');
  const go=async()=>{try{await api('POST','/auth/login',{email,password:pw});onDone()}catch(e){fail(e)}};
  return <div className="mx-auto mt-24 max-w-sm px-4"><Card><h1 className="mb-1 text-2xl font-bold text-navy">Lem<span className="text-teal">ar</span></h1><p className="mb-4 text-sm text-slate-500">Free call center management. All calls are simulated.</p>
    <div className="space-y-3"><Field label="Email"><input className={inp} type="email" autoComplete="username" value={email} onChange={e=>setE(e.target.value)}/></Field>
    <Field label="Password"><input className={inp} type="password" autoComplete="current-password" value={pw} onChange={e=>setP(e.target.value)} onKeyDown={e=>e.key==='Enter'&&go()}/></Field>
    <button className={btn+' w-full'} onClick={go}>Sign in</button></div>
    {(import.meta as any).env.DEV&&<p className="mt-3 text-xs text-slate-500">Demo: admin@lemar.demo / Admin123!, super@lemar.demo / Super123!, agent@lemar.demo / Agent123! (npm run demo only)</p>}</Card></div>;
}

function Dashboard({go}:any){
  const[range,setRange]=useState('7');
  const from=range==='all'?'':new Date(Date.now()-(+range)*864e5).toISOString();
  const[o]=useLoad(()=>api('GET','/analytics/overview'+(from?`?from=${from}`:'')),[range]);
  if(!o)return <Loading/>;
  const c=o.calls,t=o.tickets,byDay=Object.entries(c.byDay).map(([d,n])=>({d:d.slice(5),n}));
  const stats=[['Calls',c.total],['Completed',c.completed],['Missed',c.missed],['Incoming',c.incoming],['Outgoing',c.outgoing],['Avg duration',fmt(c.avgDurationSec)],['Open tickets',t.open],['Resolved',t.resolved],['Active agents',o.activeAgents]];
  const chart=(data:any[],k:string)=>data.length?<ResponsiveContainer width="100%" height={180}><BarChart data={data}><XAxis dataKey={k} fontSize={12}/><YAxis allowDecimals={false} fontSize={12}/><Tooltip/><Bar dataKey="n" fill="#12a39a"/></BarChart></ResponsiveContainer>:<Empty>No data in this range.</Empty>;
  return <><div className="mb-4 flex flex-wrap items-center gap-2"><h1 className="mr-auto text-xl font-bold">Dashboard</h1>
    <select className={ghost} value={range} onChange={e=>setRange(e.target.value)} aria-label="Date range"><option value="1">Today</option><option value="7">Last 7 days</option><option value="30">Last 30 days</option><option value="all">All time</option></select>
    <button className={btn} onClick={()=>go('call')}>Start call</button><button className={ghost} onClick={()=>go('customers')}>Add customer</button><button className={ghost} onClick={()=>go('tickets')}>Create ticket</button><button className={ghost} onClick={()=>go('history')}>View call history</button></div>
    <div className="mb-4 grid grid-cols-2 gap-3 md:grid-cols-5">{stats.map(([l,v])=><div key={l as string} className="rounded-lg border border-slate-200 bg-white p-3"><div className="text-xs text-slate-500">{l}</div><div className="text-2xl font-bold">{v}</div></div>)}</div>
    <div className="grid gap-4 md:grid-cols-2"><Card title="Call volume">{chart(byDay,'d')}</Card><Card title="Ticket status">{chart(Object.entries(t.byStatus).map(([s,n])=>({s,n})),'s')}</Card>
    <Card title="Completed vs unanswered">{chart([{s:'Completed',n:c.completed},{s:'Missed',n:c.missed},{s:'Cancelled',n:c.cancelled}],'s')}</Card><Card title="Tickets by priority">{chart(Object.entries(t.byPriority).map(([s,n])=>({s,n})),'s')}</Card></div></>;
}

function Customers(){
  const[q,setQ]=useState(''),[f,setF]=useState<any>({name:'',phone:'',email:'',organization:'',category:'Individual'});
  const[d,reload]=useLoad(()=>api('GET','/customers?pageSize=100&q='+encodeURIComponent(q)),[q]);
  const add=async(force=false)=>{try{await api('POST','/customers',{...f,force});toastFn('Customer saved');setF({name:'',phone:'',email:'',organization:'',category:'Individual'});reload()}
    catch(e:any){if(e.code==='DUPLICATE'&&confirm(e.message+' Save anyway?'))add(true);else fail(e)}};
  return <><h1 className="mb-4 text-xl font-bold">Customers</h1><Card title="Add customer"><div className="grid gap-3 md:grid-cols-5">
    {(['name','phone','email','organization'] as const).map(k=><Field key={k} label={k[0].toUpperCase()+k.slice(1)}><input className={inp} value={f[k]} onChange={e=>setF({...f,[k]:e.target.value})}/></Field>)}
    <Field label="Category"><select className={inp} value={f.category} onChange={e=>setF({...f,category:e.target.value})}><option>Individual</option><option>Business</option><option>Premium</option></select></Field></div>
    <button className={btn+' mt-3'} onClick={()=>add()}>Save customer</button></Card>
    <Card><input className={inp+' mb-3'} placeholder="Search name, phone or email" value={q} onChange={e=>setQ(e.target.value)} aria-label="Search customers"/>
    {!d?<Loading/>:<Table head={['ID','Name','Phone','Email','Category','Last interaction']} rows={d.data.map((c:any)=>[c.id,c.name,c.phone,c.email||'—',c.category,dt(c.last_interaction_at)])} empty="No customers match your search."/>}</Card></>;
}

function CallWorkspace({go}:any){
  const[cs]=useLoad(()=>api('GET','/customers?pageSize=100'));
  const[act,reloadAct]=useLoad(()=>api('GET','/calls/active'));
  const[dir,setDir]=useState('Incoming'),[cid,setCid]=useState(''),[notes,setNotes]=useState(''),[disp,setDisp]=useState(''),[sum,setSum]=useState<any>(null),[,tick]=useState(0);
  const call=act?.call;
  useEffect(()=>{const i=setInterval(()=>tick(x=>x+1),500);return()=>clearInterval(i)},[]);
  const post=async(action:string,body?:any)=>{try{const r=await api('POST',`/calls/${call.id}/${action}`,body);if(['end','miss','cancel'].includes(action))setSum(r);reloadAct()}catch(e){fail(e)}};
  const start=async()=>{if(!cid)return toastFn('Select a customer first.');try{await api('POST','/calls',{customerId:cid,direction:dir});setSum(null);setNotes('');setDisp('');reloadAct()}catch(e){fail(e)}};
  if(!act||!cs)return <Loading/>;
  const cust=(id:string)=>cs.data.find((c:any)=>c.id===id)?.name||id;
  if(sum&&!call)return <><h1 className="mb-4 text-xl font-bold">Call summary</h1><Card><p><b>{cust(sum.customer_id)}</b> · {sum.direction} · <Pill s={sum.status}/></p><p className="mt-2">Duration <b>{fmt(sum.duration_sec||0)}</b> · {sum.disposition}</p><p className="mt-1 text-sm">{sum.notes||'No notes'}</p>
    <div className="mt-3 flex gap-2"><button className={btn} onClick={()=>setSum(null)}>New call</button><button className={ghost} onClick={()=>{sessionStorage.setItem('prefill',JSON.stringify({customerId:sum.customer_id,callId:sum.id}));go('tickets')}}>Create follow-up ticket</button></div></Card></>;
  if(!call)return <><h1 className="mb-4 text-xl font-bold">Call workspace</h1><Card><p className="mb-3 text-sm text-slate-500">All calls are simulated. No phone line, audio or recording is used.</p>
    <div className="grid gap-3 md:grid-cols-2"><Field label="Direction"><select className={inp} value={dir} onChange={e=>setDir(e.target.value)}><option>Incoming</option><option>Outgoing</option></select></Field>
    <Field label="Customer"><select className={inp} value={cid} onChange={e=>setCid(e.target.value)}><option value="">Select…</option>{cs.data.map((c:any)=><option key={c.id} value={c.id}>{c.name} · {c.phone}</option>)}</select></Field></div>
    {cid&&<p className="mt-3 rounded bg-slate-50 p-2 text-sm">{cs.data.find((c:any)=>c.id===cid)?.category} customer · {cs.data.find((c:any)=>c.id===cid)?.email||'no email'}</p>}
    <button className={btn+' mt-3'} onClick={start}>Start call</button></Card></>;
  return <><h1 className="mb-4 text-xl font-bold">Call workspace</h1><Card><p><b>{cust(call.customer_id)}</b> · {call.direction} <Pill s={call.status}/></p>
    {call.status==='Ringing'?<div className="mt-3 flex gap-2"><button className={btn} onClick={()=>post('answer')}>{call.direction==='Incoming'?'Answer':'Customer answered'}</button><button className="rounded-md bg-red-600 px-3 py-2 text-sm text-white" onClick={()=>post(call.direction==='Incoming'?'miss':'cancel')}>{call.direction==='Incoming'?'Mark missed':'Cancel call'}</button></div>:
    <><div className="my-3 text-5xl font-bold tabular-nums" aria-live="off">{fmt(liveDur(call))}</div>
    <div className="flex gap-2"><button className={ghost} onClick={()=>post(call.status==='On Hold'?'resume':'hold')}>{call.status==='On Hold'?'Resume':'Hold'}</button><button className={ghost} onClick={()=>post(call.muted?'unmute':'mute')}>{call.muted?'Unmute':'Mute'}</button></div>
    <p className="mt-1 text-xs text-slate-500">Hold and mute are simulated states.{call.muted&&' Muted.'}</p>
    <div className="mt-3 grid gap-3 md:grid-cols-2"><Field label="Notes"><textarea className={inp} rows={3} value={notes} onChange={e=>setNotes(e.target.value)}/></Field>
    <Field label="Disposition"><select className={inp} value={disp} onChange={e=>setDisp(e.target.value)}><option value="">Select…</option>{DISP.map(d=><option key={d}>{d}</option>)}</select></Field></div>
    <button className="mt-3 rounded-md bg-red-600 px-3 py-2 text-sm text-white" onClick={()=>disp?post('end',{disposition:disp,notes}):toastFn('Choose a disposition before ending the call.')}>End call</button></>}</Card></>;
}

function CallHistory(){
  const[f,setF]=useState<any>({q:'',direction:'',status:'',from:'',page:1});
  const qs=Object.entries(f).filter(([k,v])=>v).map(([k,v])=>`${k}=${encodeURIComponent(v as any)}`).join('&');
  const[d]=useLoad(()=>api('GET','/calls?'+qs),[qs]);
  const set=(k:string,v:any)=>setF({...f,[k]:v,page:k==='page'?v:1});
  return <><div className="mb-4 flex items-center"><h1 className="mr-auto text-xl font-bold">Call history</h1><a className={ghost} href={`/api/v1/calls?format=csv&${qs}`}>Export CSV</a></div>
    <Card><div className="grid gap-3 md:grid-cols-4"><input className={inp} placeholder="Search customer or call ID" value={f.q} onChange={e=>set('q',e.target.value)}/>
    <select className={inp} value={f.direction} onChange={e=>set('direction',e.target.value)}><option value="">All directions</option><option>Incoming</option><option>Outgoing</option></select>
    <select className={inp} value={f.status} onChange={e=>set('status',e.target.value)}><option value="">All statuses</option>{['Completed','Missed','Cancelled','Ringing','In Progress','On Hold'].map(s=><option key={s}>{s}</option>)}</select>
    <input className={inp} type="date" aria-label="From date" onChange={e=>set('from',e.target.value?new Date(e.target.value).toISOString():'')}/></div></Card>
    <Card>{!d?<Loading/>:<><Table head={['ID','Customer','Agent','Direction','Start','End','Duration','Status','Disposition','Notes']} rows={d.data.map((c:any)=>[c.id,c.customer_name,c.agent_name,c.direction,dt(c.answered_at||c.created_at),dt(c.ended_at),fmt(c.duration_sec),<Pill s={c.status}/>,c.disposition||'—',c.notes||''])} empty="No calls match. Start a call in the workspace."/>
    <div className="mt-3 flex items-center gap-2 text-sm"><button className={ghost} disabled={d.page<=1} onClick={()=>set('page',d.page-1)}>Previous</button><span>Page {d.page} · {d.total} calls</span><button className={ghost} disabled={d.page*d.pageSize>=d.total} onClick={()=>set('page',d.page+1)}>Next</button></div></>}</Card></>;
}

function Tickets({me}:any){
  const pre=(()=>{try{const p=JSON.parse(sessionStorage.getItem('prefill')||'{}');sessionStorage.removeItem('prefill');return p}catch{return {}}})();
  const[f,setF]=useState<any>({customerId:pre.customerId||'',callId:pre.callId||'',subject:'',description:'',priority:'Medium',assignedTo:me.id}),[flt,setFlt]=useState({q:'',status:'',priority:''});
  const[cs]=useLoad(()=>api('GET','/customers?pageSize=100')),[us]=useLoad(()=>me.role==='agent'?Promise.resolve({data:[me]}):api('GET','/users'));
  const qs=Object.entries(flt).filter(([k,v])=>v).map(([k,v])=>`${k}=${encodeURIComponent(v)}`).join('&');
  const[d,reload]=useLoad(()=>api('GET','/tickets?pageSize=100&'+qs),[qs]);
  const create=async()=>{try{await api('POST','/tickets',{...f,callId:f.callId||undefined});toastFn('Ticket created');setF({...f,subject:'',description:'',callId:''});reload()}catch(e){fail(e)}};
  const patch=async(n:string,b:any)=>{try{await api('PATCH','/tickets/'+n,b);toastFn('Ticket updated');reload()}catch(e){fail(e)}};
  const status=(t:any,s:string)=>{if(['Resolved','Closed'].includes(s)){const r=prompt('Resolution notes (required):',t.resolution_notes||'');if(!r)return reload();patch(t.number,{status:s,resolutionNotes:r})}else patch(t.number,{status:s})};
  const agents=(us?.data||[]).filter((u:any)=>u.active!==false);
  return <><h1 className="mb-4 text-xl font-bold">Tickets</h1><Card title="Create ticket"><div className="grid gap-3 md:grid-cols-4">
    <Field label="Customer"><select className={inp} value={f.customerId} onChange={e=>setF({...f,customerId:e.target.value})}><option value="">Select…</option>{cs?.data.map((c:any)=><option key={c.id} value={c.id}>{c.name}</option>)}</select></Field>
    <Field label="Subject"><input className={inp} value={f.subject} onChange={e=>setF({...f,subject:e.target.value})}/></Field>
    <Field label="Priority"><select className={inp} value={f.priority} onChange={e=>setF({...f,priority:e.target.value})}>{PRI.map(p=><option key={p}>{p}</option>)}</select></Field>
    <Field label="Assign to"><select className={inp} value={f.assignedTo} onChange={e=>setF({...f,assignedTo:e.target.value})}>{agents.map((u:any)=><option key={u.id} value={u.id}>{u.name}</option>)}</select></Field></div>
    <Field label="Description"><textarea className={inp+' mt-3'} rows={2} value={f.description} onChange={e=>setF({...f,description:e.target.value})}/></Field>
    {f.callId&&<p className="mt-2 text-xs text-slate-500">Linked to call {f.callId}</p>}<button className={btn+' mt-3'} onClick={create}>Create ticket</button></Card>
    <Card><div className="mb-3 grid gap-3 md:grid-cols-3"><input className={inp} placeholder="Search subject or number" value={flt.q} onChange={e=>setFlt({...flt,q:e.target.value})}/>
    <select className={inp} value={flt.status} onChange={e=>setFlt({...flt,status:e.target.value})}><option value="">All statuses</option>{TST.map(s=><option key={s}>{s}</option>)}</select>
    <select className={inp} value={flt.priority} onChange={e=>setFlt({...flt,priority:e.target.value})}><option value="">All priorities</option>{PRI.map(s=><option key={s}>{s}</option>)}</select></div>
    {!d?<Loading/>:<Table head={['No.','Subject','Customer','Call','Priority','Assignee','Status','Updated']} rows={d.data.map((t:any)=>[t.number,t.subject,cs?.data.find((c:any)=>c.id===t.customer_id)?.name||t.customer_id,t.call_id||'—',<Pill s={t.priority}/>,
    me.role==='agent'?(us?.data[0]&&t.assigned_to===me.id?'Me':t.assigned_to):<select className={inp} value={t.assigned_to||''} onChange={e=>patch(t.number,{assignedTo:e.target.value})}>{agents.map((u:any)=><option key={u.id} value={u.id}>{u.name}</option>)}</select>,
    <select className={inp} value={t.status} onChange={e=>status(t,e.target.value)}>{TST.map(s=><option key={s}>{s}</option>)}</select>,dt(t.updated_at)])} empty="No tickets yet. Create one above."/>}</Card></>;
}

function Agents({me}:any){
  const[d,reload]=useLoad(()=>api('GET','/users')),[f,setF]=useState({name:'',email:'',password:'',role:'agent'});
  const patch=async(id:string,b:any)=>{try{await api('PATCH','/users/'+id,b);toastFn('Saved');reload()}catch(e){fail(e)}};
  const add=async()=>{try{await api('POST','/users',f);toastFn('Account created');setF({name:'',email:'',password:'',role:'agent'});reload()}catch(e){fail(e)}};
  return <><h1 className="mb-4 text-xl font-bold">Agents</h1>{me.role==='admin'&&<Card title="Add account"><div className="grid gap-3 md:grid-cols-5">
    {(['name','email','password'] as const).map(k=><Field key={k} label={k[0].toUpperCase()+k.slice(1)}><input className={inp} type={k==='password'?'password':'text'} value={f[k]} onChange={e=>setF({...f,[k]:e.target.value})}/></Field>)}
    <Field label="Role"><select className={inp} value={f.role} onChange={e=>setF({...f,role:e.target.value})}><option>agent</option><option>supervisor</option><option>admin</option></select></Field><div className="self-end"><button className={btn} onClick={add}>Create account</button></div></div></Card>}
    <Card>{!d?<Loading/>:<Table head={['Name','Email','Role','Account','Availability','Calls','Avg duration','Resolved','Open']} rows={d.data.map((u:any)=>[u.name,u.email,u.role,
    me.role==='admin'&&u.id!==me.id?<button className={ghost} onClick={()=>confirm(`${u.active?'Deactivate':'Activate'} ${u.name}?`)&&patch(u.id,{active:!u.active})}>{u.active?'Deactivate':'Activate'}</button>:(u.active?'Active':'Inactive'),
    <select className={inp} value={u.availability} onChange={e=>patch(u.id,{availability:e.target.value})}>{AV.map(a=><option key={a}>{a}</option>)}</select>,u.callsHandled,fmt(u.avgCallSec),u.ticketsResolved,u.openTickets])} empty="No agents."/>}</Card></>;
}

function Activity(){const[d]=useLoad(()=>api('GET','/activity?pageSize=100'));
  return <><h1 className="mb-4 text-xl font-bold">Activity log</h1><Card>{!d?<Loading/>:<Table head={['When','Actor','Action','Record']} rows={d.data.map((l:any)=>[dt(l.created_at),l.actor_name||'—',l.action,l.record||'—'])} empty="No activity yet."/>}</Card></>}

export default function App(){
  const[me,setMe]=useState<any>(undefined),[page,setPage]=useState('dashboard'),[msg,setMsg]=useState(''),[nav,setNav]=useState(0),[signIn,setSignIn]=useState(false);
  toastFn=(m)=>{setMsg(m);setTimeout(()=>setMsg(''),3000)};
  const boot=useCallback(()=>{api('GET','/me').then(r=>setMe(r.user)).catch(()=>setMe(null))},[]);
  useEffect(boot,[boot]);
  useEffect(()=>{if(me)api('GET','/notifications').then(r=>setNav(r.data.filter((n:any)=>!n.read).length)).catch(()=>{})},[me,page]);
  if(me===undefined)return <Loading/>;
  const items=[['dashboard','Dashboard',LayoutDashboard,'admin supervisor agent'],['call','Call workspace',Phone,'admin supervisor agent'],['customers','Customers',Users,'admin supervisor agent'],['history','Call history',History,'admin supervisor agent'],['tickets','Tickets',Ticket,'admin supervisor agent'],['agents','Agents',UserCog,'admin supervisor'],['activity','Activity log',ScrollText,'admin']] as any[];
  const view=!me?(signIn?<><Login onDone={boot}/><p className="text-center"><button className="min-h-11 px-3 text-sm underline" onClick={()=>setSignIn(false)}>Back to home page</button></p></>:<Suspense fallback={<Loading/>}><LemarHome onStaffSignIn={()=>{setSignIn(true);window.scrollTo(0,0)}}/></Suspense>):page==='dashboard'?<Dashboard go={setPage}/>:page==='call'?<CallWorkspace go={setPage}/>:page==='customers'?<Customers/>:page==='history'?<CallHistory/>:page==='tickets'?<Tickets me={me}/>:page==='agents'?<Agents me={me}/>:<Activity/>;
  return <>{me?<div className="flex min-h-screen flex-col md:flex-row">
    <nav className="flex w-full shrink-0 overflow-x-auto bg-navy p-2 text-slate-200 md:w-56 md:flex-col md:p-3" aria-label="Main">
      <div className="px-3 py-2 text-xl font-bold text-white">Lem<span className="text-teal">ar</span></div>
      {items.filter(i=>i[3].includes(me.role)).map(([k,l,Icon])=><button key={k} onClick={()=>setPage(k)} className={`flex items-center gap-2 whitespace-nowrap rounded-md px-3 py-2 text-left text-sm ${page===k?'bg-white/15 text-white':'hover:bg-white/10'}`}><Icon size={16}/>{l}</button>)}
      <button className="mt-auto flex items-center gap-2 px-3 py-2 text-sm hover:bg-white/10" onClick={async()=>{await api('POST','/auth/logout');setMe(null)}}><LogOut size={16}/>Sign out</button></nav>
    <main className="min-w-0 flex-1 p-4 md:p-6"><div className="mb-3 flex items-center justify-end gap-3 text-sm text-slate-500"><button className="relative" title="Notifications" onClick={async()=>{const r=await api('GET','/notifications');alert(r.data.length?r.data.map((n:any)=>n.message).join('\n'):'No notifications.');await api('POST','/notifications/read');setNav(0)}}><Bell size={18}/>{nav>0&&<span className="absolute -right-2 -top-2 rounded-full bg-red-600 px-1 text-[10px] text-white">{nav}</span>}</button>{me.name} · {me.role}</div>{view}</main></div>:view}
    {msg&&<div role="status" className="fixed bottom-4 right-4 rounded-md bg-navy px-4 py-2 text-sm text-white">{msg}</div>}</>;
}
