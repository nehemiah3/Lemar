'use strict';
const http=require('http'),path=require('path'),crypto=require('crypto'),fs=require('fs'),{DatabaseSync}=require('node:sqlite');
const SCHEMA=`PRAGMA foreign_keys=ON;
CREATE TABLE IF NOT EXISTS users(id TEXT PRIMARY KEY,name TEXT NOT NULL,email TEXT NOT NULL UNIQUE,pw TEXT NOT NULL,role TEXT NOT NULL CHECK(role IN('admin','supervisor','agent')),active INTEGER NOT NULL DEFAULT 1,availability TEXT NOT NULL DEFAULT 'Offline',created_at TEXT NOT NULL,updated_at TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS sessions(token TEXT PRIMARY KEY,user_id TEXT NOT NULL REFERENCES users(id),expires_at INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS customers(id TEXT PRIMARY KEY,name TEXT NOT NULL,phone TEXT NOT NULL,email TEXT,organization TEXT,category TEXT NOT NULL DEFAULT 'Individual',notes TEXT,created_at TEXT NOT NULL,updated_at TEXT NOT NULL,last_interaction_at TEXT);
CREATE INDEX IF NOT EXISTS ix_cust_phone ON customers(phone);CREATE INDEX IF NOT EXISTS ix_cust_name ON customers(name);
CREATE TABLE IF NOT EXISTS calls(id TEXT PRIMARY KEY,customer_id TEXT NOT NULL REFERENCES customers(id),agent_id TEXT NOT NULL REFERENCES users(id),direction TEXT NOT NULL CHECK(direction IN('Incoming','Outgoing')),status TEXT NOT NULL,muted INTEGER NOT NULL DEFAULT 0,created_at TEXT NOT NULL,answered_at TEXT,hold_started_at TEXT,held_ms INTEGER NOT NULL DEFAULT 0,ended_at TEXT,duration_sec INTEGER,disposition TEXT,notes TEXT);
CREATE INDEX IF NOT EXISTS ix_calls_agent ON calls(agent_id,created_at);CREATE INDEX IF NOT EXISTS ix_calls_cust ON calls(customer_id);
CREATE TABLE IF NOT EXISTS tickets(seq INTEGER PRIMARY KEY AUTOINCREMENT,number TEXT UNIQUE,subject TEXT NOT NULL,description TEXT,customer_id TEXT NOT NULL REFERENCES customers(id),call_id TEXT REFERENCES calls(id),assigned_to TEXT REFERENCES users(id),created_by TEXT NOT NULL REFERENCES users(id),priority TEXT NOT NULL,status TEXT NOT NULL DEFAULT 'Open',resolution_notes TEXT,created_at TEXT NOT NULL,updated_at TEXT NOT NULL,resolved_at TEXT);
CREATE INDEX IF NOT EXISTS ix_tix_assignee ON tickets(assigned_to,status);
CREATE TABLE IF NOT EXISTS ticket_notes(id INTEGER PRIMARY KEY AUTOINCREMENT,ticket_id TEXT NOT NULL,author_id TEXT NOT NULL REFERENCES users(id),body TEXT NOT NULL,created_at TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS notifications(id INTEGER PRIMARY KEY AUTOINCREMENT,user_id TEXT NOT NULL REFERENCES users(id),message TEXT NOT NULL,record TEXT,read INTEGER NOT NULL DEFAULT 0,created_at TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS activity_logs(id INTEGER PRIMARY KEY AUTOINCREMENT,actor_id TEXT,action TEXT NOT NULL,record TEXT,created_at TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS system_settings(key TEXT PRIMARY KEY,value TEXT NOT NULL);`;
const DISP=['Inquiry Resolved','Information Provided','Complaint','Technical Support','Follow-Up Required','Escalated','No Answer'];
const PRI=['Low','Medium','High','Urgent'],TST=['Open','In Progress','Pending','Resolved','Closed'],AV=['Available','Busy','Break','Offline'];
const now=()=>new Date().toISOString(),uid=p=>p+crypto.randomBytes(4).toString('hex').toUpperCase();
class E extends Error{constructor(s,c,m,d){super(m);this.s=s;this.c=c;this.d=d}}
const hash=p=>{const s=crypto.randomBytes(16).toString('hex');return s+':'+crypto.scryptSync(p,s,32).toString('hex')};
const verify=(p,h)=>{const[s,k]=h.split(':');return crypto.timingSafeEqual(Buffer.from(k,'hex'),crypto.scryptSync(p,s,32))};
const str=(v,n,max=500,opt=false)=>{if(v==null||v===''){if(opt)return null;throw new E(400,'VALIDATION',`${n} is required`)}if(typeof v!=='string'||v.length>max)throw new E(400,'VALIDATION',`${n} is invalid`);return v.trim()};
const oneOf=(v,l,n)=>{if(!l.includes(v))throw new E(400,'VALIDATION',`${n} must be one of: ${l.join(', ')}`);return v};
const phoneOk=p=>/^\+?[0-9 ()\-.]{6,20}$/.test(p),emailOk=e=>/^\S+@\S+\.\S+$/.test(e);
const digits=p=>p.replace(/\D/g,'');
function calcDur(c,t=Date.now()){if(!c.answered_at)return 0;const end=c.ended_at?Date.parse(c.ended_at):t;let h=c.held_ms||0;if(c.hold_started_at)h+=end-Date.parse(c.hold_started_at);return Math.max(0,Math.round((end-Date.parse(c.answered_at)-h)/1000))}
const csvCell=v=>{let s=String(v??'');if(/^[=+\-@]/.test(s))s="'"+s;return`"${s.replace(/"/g,'""')}"`};
const toCsv=(h,rows)=>[h,...rows].map(r=>r.map(csvCell).join(',')).join('\n');

// seed: demo accounts and sample customers, for tests and local demos only.
// admin: {email,password} for a real administrator, applied on every start.
function createApp({dbPath=':memory:',seed=true,admin=null,corsOrigin=process.env.CORS_ORIGIN||''}={}){
const db=new DatabaseSync(dbPath);db.exec(SCHEMA);
const tx=f=>{db.exec('BEGIN');try{const r=f();db.exec('COMMIT');return r}catch(e){db.exec('ROLLBACK');throw e}};
const q=(s,...a)=>db.prepare(s).all(...a),one=(s,...a)=>db.prepare(s).get(...a),run=(s,...a)=>db.prepare(s).run(...a);
const log=(a,act,rec)=>run('INSERT INTO activity_logs(actor_id,action,record,created_at) VALUES(?,?,?,?)',a,act,rec||null,now());
const notify=(uid_,msg,rec)=>run('INSERT INTO notifications(user_id,message,record,created_at) VALUES(?,?,?,?)',uid_,msg,rec||null,now());
if(seed&&!one('SELECT 1 x FROM users')){const t=now();
[['U-ADMIN','Amara Admin','admin@lemar.demo','Admin123!','admin'],['U-SUPER','Sam Supervisor','super@lemar.demo','Super123!','supervisor'],['U-AGENT1','Abel Agent','agent@lemar.demo','Agent123!','agent'],['U-AGENT2','Liya Agent','agent2@lemar.demo','Agent123!','agent']].forEach(u=>run('INSERT INTO users VALUES(?,?,?,?,?,1,?,?,?)',u[0],u[1],u[2],hash(u[3]),u[4],'Available',t,t));
[['C-1001','Hana Tesfaye','+251911000101','hana@example.test','Blue Nile Cafe','Business'],['C-1002','Daniel Kebede','+251911000102','daniel@example.test','','Individual'],['C-1003','Selam Bekele','+14155550103','selam@example.test','Axum Logistics','Premium']].forEach(c=>run('INSERT INTO customers VALUES(?,?,?,?,?,?,NULL,?,?,NULL)',...c,t,t));
}
run("INSERT OR IGNORE INTO system_settings VALUES('timezone','UTC')");
if(!seed){ // the demo passwords are public, so those accounts must never work here
run("DELETE FROM sessions WHERE user_id IN(SELECT id FROM users WHERE email LIKE '%@lemar.demo')");run("UPDATE users SET active=0 WHERE email LIKE '%@lemar.demo'")}
if(admin&&admin.email&&admin.password){const email=admin.email.trim().toLowerCase(),t=now();
if(!emailOk(email)||email.endsWith('@lemar.demo'))console.warn('ADMIN_EMAIL is not a valid email address. No admin account was set up.');
else if(admin.password.length<12)console.warn('ADMIN_PASSWORD must be at least 12 characters. No admin account was set up.');
else{const u=one('SELECT * FROM users WHERE email=?',email);
if(!u)run('INSERT INTO users VALUES(?,?,?,?,?,1,?,?,?)',uid('U-'),'Administrator',email,hash(admin.password),'admin','Available',t,t);
else{if(!verify(admin.password,u.pw)){run('UPDATE users SET pw=? WHERE id=?',hash(admin.password),u.id);run('DELETE FROM sessions WHERE user_id=?',u.id)}run("UPDATE users SET role='admin',active=1 WHERE id=?",u.id)}}}
const R=[],route=(m,p,roles,fn)=>R.push([m,new RegExp('^/api/v1'+p+'$'),roles,fn]);
const callOut=c=>c&&{...c,muted:!!c.muted,duration_sec:c.ended_at?c.duration_sec:calcDur(c)};
const pub=u=>u&&{id:u.id,name:u.name,email:u.email,role:u.role,active:!!u.active,availability:u.availability};
const scope=u=>u.role==='agent';
const getCall=(id,u)=>{const c=one('SELECT * FROM calls WHERE id=?',id);if(!c||(scope(u)&&c.agent_id!==u.id))throw new E(404,'NOT_FOUND','Call not found');return c};
const getTix=(n,u)=>{const t=one('SELECT * FROM tickets WHERE number=?',n);if(!t||(scope(u)&&t.assigned_to!==u.id&&t.created_by!==u.id))throw new E(404,'NOT_FOUND','Ticket not found');return t};
const page=(u,rows)=>{const p=Math.max(1,+u.get('page')||1),s=Math.min(100,+u.get('pageSize')||25);return{data:rows.slice((p-1)*s,p*s),page:p,pageSize:s,total:rows.length}};

route('GET','/health',null,()=>({status:'ok',version:'v1',time:now()}));
const attempts=new Map();
route('POST','/auth/login',null,({body,res,ip})=>{const a=(attempts.get(ip)||[]).filter(t=>Date.now()-t<6e4);if(a.length>=10)throw new E(429,'RATE_LIMITED','Too many login attempts. Wait a minute.');a.push(Date.now());attempts.set(ip,a);
const u=one('SELECT * FROM users WHERE email=?',String(body.email||'').toLowerCase());if(!u||!u.active||!verify(String(body.password||''),u.pw))throw new E(401,'INVALID_CREDENTIALS','Email or password is incorrect.');
const tok=crypto.randomBytes(32).toString('hex');run('INSERT INTO sessions VALUES(?,?,?)',tok,u.id,Date.now()+864e5);log(u.id,'login');
res.setHeader('Set-Cookie',`sid=${tok}; HttpOnly; SameSite=Lax; Path=/; Max-Age=86400${process.env.NODE_ENV==='production'?'; Secure':''}`);return{user:pub(u)}});
route('POST','/auth/logout',[],({u,res,sid})=>{run('DELETE FROM sessions WHERE token=?',sid);log(u.id,'logout');res.setHeader('Set-Cookie','sid=; HttpOnly; Path=/; Max-Age=0');return{ok:true}});
route('GET','/me',[],({u})=>({user:pub(u)}));

// customers
route('GET','/customers',[],({url})=>{const s=`%${(url.searchParams.get('q')||'').toLowerCase()}%`;const cat=url.searchParams.get('category')||'%';
return page(url.searchParams,q('SELECT * FROM customers WHERE (lower(name) LIKE ? OR phone LIKE ? OR lower(email) LIKE ?) AND category LIKE ? ORDER BY name',s,s,s,cat))});
route('POST','/customers',[],({u,body})=>{const name=str(body.name,'name',120),phone=str(body.phone,'phone',30),email=str(body.email,'email',200,true);
if(!phoneOk(phone))throw new E(400,'VALIDATION','phone is not a valid phone number');if(email&&!emailOk(email))throw new E(400,'VALIDATION','email is not valid');
const dups=q('SELECT id,name,phone,email FROM customers').filter(c=>digits(c.phone)===digits(phone)||(email&&c.email&&c.email.toLowerCase()===email.toLowerCase()));
if(dups.length&&!body.force)throw new E(409,'DUPLICATE','Possible duplicate customer. Resend with force=true to save anyway.',{candidates:dups});
const id=uid('C-'),t=now();run('INSERT INTO customers VALUES(?,?,?,?,?,?,?,?,?,NULL)',id,name,phone,email,str(body.organization,'organization',200,true),body.category?oneOf(body.category,['Individual','Business','Premium'],'category'):'Individual',str(body.notes,'notes',2000,true),t,t);log(u.id,'customer.create',id);return[201,one('SELECT * FROM customers WHERE id=?',id)]});
route('GET','/customers/([\\w-]+)',[],({params})=>{const c=one('SELECT * FROM customers WHERE id=?',params[0]);if(!c)throw new E(404,'NOT_FOUND','Customer not found');return{...c,calls:q('SELECT * FROM calls WHERE customer_id=? ORDER BY created_at DESC',c.id).map(callOut),tickets:q('SELECT * FROM tickets WHERE customer_id=? ORDER BY seq DESC',c.id)}});
route('PATCH','/customers/([\\w-]+)',[],({u,params,body})=>{const c=one('SELECT * FROM customers WHERE id=?',params[0]);if(!c)throw new E(404,'NOT_FOUND','Customer not found');
const n={name:body.name!==undefined?str(body.name,'name',120):c.name,phone:body.phone!==undefined?str(body.phone,'phone',30):c.phone,email:body.email!==undefined?str(body.email,'email',200,true):c.email,notes:body.notes!==undefined?str(body.notes,'notes',2000,true):c.notes};
if(!phoneOk(n.phone))throw new E(400,'VALIDATION','phone is not a valid phone number');if(n.email&&!emailOk(n.email))throw new E(400,'VALIDATION','email is not valid');
run('UPDATE customers SET name=?,phone=?,email=?,notes=?,updated_at=? WHERE id=?',n.name,n.phone,n.email,n.notes,now(),c.id);log(u.id,'customer.update',c.id);return one('SELECT * FROM customers WHERE id=?',c.id)});

// calls
route('GET','/calls',[],({u,url})=>{const p=url.searchParams,w=['1=1'],a=[];if(scope(u)){w.push('c.agent_id=?');a.push(u.id)}
if(p.get('direction')){w.push('c.direction=?');a.push(p.get('direction'))}if(p.get('status')){w.push('c.status=?');a.push(p.get('status'))}
if(p.get('from')){w.push('c.created_at>=?');a.push(p.get('from'))}if(p.get('to')){w.push('c.created_at<=?');a.push(p.get('to'))}
if(p.get('q')){w.push('(lower(cu.name) LIKE ? OR c.id LIKE ?)');a.push(`%${p.get('q').toLowerCase()}%`,`%${p.get('q')}%`)}
const rows=q(`SELECT c.*,cu.name customer_name,ag.name agent_name FROM calls c JOIN customers cu ON cu.id=c.customer_id JOIN users ag ON ag.id=c.agent_id WHERE ${w.join(' AND ')} ORDER BY c.created_at ${p.get('sort')==='asc'?'ASC':'DESC'}`,...a).map(callOut);
if(p.get('format')==='csv')return{csv:toCsv(['ID','Customer','Agent','Direction','Start','End','Duration (s)','Status','Disposition','Notes'],rows.map(c=>[c.id,c.customer_name,c.agent_name,c.direction,c.answered_at||c.created_at,c.ended_at||'',c.duration_sec,c.status,c.disposition,c.notes])),name:'calls.csv'};return page(p,rows)});
route('GET','/calls/active',[],({u})=>({call:callOut(one("SELECT * FROM calls WHERE agent_id=? AND status IN('Ringing','In Progress','On Hold')",u.id))||null}));
route('POST','/calls',[],({u,body})=>{const dir=oneOf(body.direction,['Incoming','Outgoing'],'direction');if(!one('SELECT 1 x FROM customers WHERE id=?',body.customerId))throw new E(404,'NOT_FOUND','Customer not found');
if(one("SELECT 1 x FROM calls WHERE agent_id=? AND status IN('Ringing','In Progress','On Hold')",u.id))throw new E(409,'ACTIVE_CALL','Finish your current call first.');
const id=uid('CL-');run("INSERT INTO calls(id,customer_id,agent_id,direction,status,created_at) VALUES(?,?,?,?,'Ringing',?)",id,body.customerId,u.id,dir,now());log(u.id,'call.start',id);return[201,callOut(one('SELECT * FROM calls WHERE id=?',id))]});
route('GET','/calls/([\\w-]+)',[],({u,params})=>callOut(getCall(params[0],u)));
const TR={answer:[['Ringing'],'In Progress'],miss:[['Ringing'],'Missed'],cancel:[['Ringing'],'Cancelled'],hold:[['In Progress'],'On Hold'],resume:[['On Hold'],'In Progress'],mute:[['In Progress','On Hold']],unmute:[['In Progress','On Hold']],end:[['In Progress','On Hold'],'Completed']};
route('POST','/calls/([\\w-]+)/(answer|miss|cancel|hold|resume|mute|unmute|end)',[],({u,params,body})=>{const c=getCall(params[0],u);if(c.agent_id!==u.id)throw new E(403,'FORBIDDEN','Only the call owner can change it');
const[from,to]=TR[params[1]];if(!from.includes(c.status))throw new E(409,'INVALID_TRANSITION',`Cannot ${params[1]} a call that is ${c.status}`);const t=now();
tx(()=>{switch(params[1]){case'answer':run('UPDATE calls SET status=?,answered_at=? WHERE id=?',to,t,c.id);break;
case'miss':case'cancel':run('UPDATE calls SET status=?,ended_at=?,disposition=?,duration_sec=0 WHERE id=?',to,t,'No Answer',c.id);break;
case'hold':run('UPDATE calls SET status=?,hold_started_at=? WHERE id=?',to,t,c.id);break;
case'resume':run('UPDATE calls SET status=?,held_ms=held_ms+?,hold_started_at=NULL WHERE id=?',to,Date.parse(t)-Date.parse(c.hold_started_at),c.id);break;
case'mute':run('UPDATE calls SET muted=1 WHERE id=?',c.id);break;case'unmute':run('UPDATE calls SET muted=0 WHERE id=?',c.id);break;
case'end':{const d=oneOf(body.disposition,DISP,'disposition');const f={...c,ended_at:t};const held=c.hold_started_at?c.held_ms+Date.parse(t)-Date.parse(c.hold_started_at):c.held_ms;
run("UPDATE calls SET status='Completed',ended_at=?,held_ms=?,hold_started_at=NULL,duration_sec=?,disposition=?,notes=? WHERE id=?",t,held,calcDur({...f,held_ms:held,hold_started_at:null}),d,str(body.notes,'notes',5000,true),c.id)}}
if(['answer','end','miss','cancel'].includes(params[1]))run('UPDATE customers SET last_interaction_at=? WHERE id=?',t,c.customer_id);log(u.id,'call.'+params[1],c.id)});
return callOut(one('SELECT * FROM calls WHERE id=?',c.id))});

// tickets
route('GET','/tickets',[],({u,url})=>{const p=url.searchParams,w=['1=1'],a=[];if(scope(u)){w.push('(assigned_to=? OR created_by=?)');a.push(u.id,u.id)}
for(const[k,col]of[['status','status'],['priority','priority'],['assignedTo','assigned_to'],['customerId','customer_id']])if(p.get(k)){w.push(col+'=?');a.push(p.get(k))}
if(p.get('q')){w.push('(lower(subject) LIKE ? OR number LIKE ?)');a.push(`%${p.get('q').toLowerCase()}%`,`%${p.get('q')}%`)}return page(p,q(`SELECT * FROM tickets WHERE ${w.join(' AND ')} ORDER BY seq DESC`,...a))});
route('POST','/tickets',[],({u,body})=>{const subject=str(body.subject,'subject',200),pri=oneOf(body.priority||'Medium',PRI,'priority');if(!one('SELECT 1 x FROM customers WHERE id=?',body.customerId))throw new E(404,'NOT_FOUND','Customer not found');
if(body.callId&&!getCall(body.callId,u))throw new E(404,'NOT_FOUND','Call not found');let as=body.assignedTo||u.id;if(scope(u)&&as!==u.id)throw new E(403,'FORBIDDEN','Agents can only assign tickets to themselves');
if(!one('SELECT 1 x FROM users WHERE id=? AND active=1',as))throw new E(400,'VALIDATION','assignedTo is not an active user');const t=now();
return[201,tx(()=>{const r=run('INSERT INTO tickets(subject,description,customer_id,call_id,assigned_to,created_by,priority,created_at,updated_at) VALUES(?,?,?,?,?,?,?,?,?)',subject,str(body.description,'description',5000,true),body.customerId,body.callId||null,as,u.id,pri,t,t);
const num='T-'+(1000+Number(r.lastInsertRowid));run('UPDATE tickets SET number=? WHERE seq=?',num,r.lastInsertRowid);log(u.id,'ticket.create',num);
if(as!==u.id)notify(as,`Ticket ${num} was assigned to you`,num);if(pri==='Urgent')q("SELECT id FROM users WHERE role IN('admin','supervisor') AND active=1").forEach(x=>notify(x.id,`Urgent ticket ${num}: ${subject}`,num));return one('SELECT * FROM tickets WHERE number=?',num)})]});
route('GET','/tickets/([\\w-]+)',[],({u,params})=>{const t=getTix(params[0],u);return{...t,notes:q('SELECT * FROM ticket_notes WHERE ticket_id=? ORDER BY id',t.number),history:q('SELECT actor_id,action,created_at FROM activity_logs WHERE record=? ORDER BY id',t.number)}});
route('PATCH','/tickets/([\\w-]+)',[],({u,params,body})=>{const t=getTix(params[0],u),n={...t};
if(body.assignedTo!==undefined){if(scope(u))throw new E(403,'FORBIDDEN','Only supervisors and admins can reassign tickets');if(!one('SELECT 1 x FROM users WHERE id=? AND active=1',body.assignedTo))throw new E(400,'VALIDATION','assignedTo is not an active user');n.assigned_to=body.assignedTo}
if(body.priority)n.priority=oneOf(body.priority,PRI,'priority');if(body.status)n.status=oneOf(body.status,TST,'status');if(body.resolutionNotes!==undefined)n.resolution_notes=str(body.resolutionNotes,'resolutionNotes',5000,true);
if(['Resolved','Closed'].includes(n.status)&&!n.resolution_notes)throw new E(400,'VALIDATION','resolutionNotes are required to resolve a ticket');const tm=now();
tx(()=>{run('UPDATE tickets SET assigned_to=?,priority=?,status=?,resolution_notes=?,updated_at=?,resolved_at=? WHERE number=?',n.assigned_to,n.priority,n.status,n.resolution_notes,tm,['Resolved','Closed'].includes(n.status)?(t.resolved_at||tm):null,t.number);
log(u.id,'ticket.update:'+Object.keys(body).join(','),t.number);if(n.assigned_to!==t.assigned_to)notify(n.assigned_to,`Ticket ${t.number} was assigned to you`,t.number);else if(t.assigned_to&&t.assigned_to!==u.id)notify(t.assigned_to,`Ticket ${t.number} was updated`,t.number);
if(n.priority==='Urgent'&&t.priority!=='Urgent')q("SELECT id FROM users WHERE role IN('admin','supervisor') AND active=1").forEach(x=>notify(x.id,`Ticket ${t.number} escalated to Urgent`,t.number))});return one('SELECT * FROM tickets WHERE number=?',t.number)});
route('POST','/tickets/([\\w-]+)/notes',[],({u,params,body})=>{const t=getTix(params[0],u);run('INSERT INTO ticket_notes(ticket_id,author_id,body,created_at) VALUES(?,?,?,?)',t.number,u.id,str(body.body,'body',5000),now());log(u.id,'ticket.note',t.number);return[201,{ok:true}]});

// users, notifications, audit, analytics
route('GET','/users',['admin','supervisor'],()=>{const rows=q("SELECT * FROM users ORDER BY name");return{data:rows.map(u=>({...pub(u),callsHandled:one("SELECT COUNT(*) n FROM calls WHERE agent_id=? AND status='Completed'",u.id).n,avgCallSec:Math.round(one("SELECT COALESCE(AVG(duration_sec),0) a FROM calls WHERE agent_id=? AND status='Completed'",u.id).a),ticketsResolved:one("SELECT COUNT(*) n FROM tickets WHERE assigned_to=? AND status IN('Resolved','Closed')",u.id).n,openTickets:one("SELECT COUNT(*) n FROM tickets WHERE assigned_to=? AND status NOT IN('Resolved','Closed')",u.id).n}))}});
route('POST','/users',['admin'],({u,body})=>{const email=str(body.email,'email',200).toLowerCase();if(!emailOk(email))throw new E(400,'VALIDATION','email is not valid');const pw=str(body.password,'password',200);if(pw.length<8)throw new E(400,'VALIDATION','password must be at least 8 characters');
if(one('SELECT 1 x FROM users WHERE email=?',email))throw new E(409,'DUPLICATE','Email already in use');const id=uid('U-'),t=now();run('INSERT INTO users VALUES(?,?,?,?,?,1,?,?,?)',id,str(body.name,'name',120),email,hash(pw),oneOf(body.role,['admin','supervisor','agent'],'role'),'Offline',t,t);log(u.id,'user.create',id);return[201,pub(one('SELECT * FROM users WHERE id=?',id))]});
route('PATCH','/users/([\\w-]+)',[],({u,params,body})=>{const t=one('SELECT * FROM users WHERE id=?',params[0]);if(!t)throw new E(404,'NOT_FOUND','User not found');const self=t.id===u.id;
if(body.availability!==undefined){if(!self&&u.role!=='admin'&&u.role!=='supervisor')throw new E(403,'FORBIDDEN','Not allowed');run('UPDATE users SET availability=?,updated_at=? WHERE id=?',oneOf(body.availability,AV,'availability'),now(),t.id)}
if(body.active!==undefined||body.role!==undefined||body.name!==undefined){if(u.role!=='admin')throw new E(403,'FORBIDDEN','Only administrators can edit accounts');if(self&&body.active===false)throw new E(400,'VALIDATION','You cannot deactivate yourself');
run('UPDATE users SET active=?,role=?,name=?,updated_at=? WHERE id=?',body.active===undefined?t.active:+!!body.active,body.role?oneOf(body.role,['admin','supervisor','agent'],'role'):t.role,body.name?str(body.name,'name',120):t.name,now(),t.id);if(body.active===false)run('DELETE FROM sessions WHERE user_id=?',t.id);log(u.id,'user.update',t.id)}
return pub(one('SELECT * FROM users WHERE id=?',t.id))});
route('GET','/notifications',[],({u})=>({data:q('SELECT * FROM notifications WHERE user_id=? ORDER BY id DESC LIMIT 50',u.id)}));
route('POST','/notifications/read',[],({u})=>{run('UPDATE notifications SET read=1 WHERE user_id=?',u.id);return{ok:true}});
route('GET','/activity',['admin'],({url})=>page(url.searchParams,q('SELECT a.*,u.name actor_name FROM activity_logs a LEFT JOIN users u ON u.id=a.actor_id ORDER BY a.id DESC')));
route('GET','/analytics/overview',['admin','supervisor','agent'],({u,url})=>{const p=url.searchParams,from=p.get('from')||'0000',to=p.get('to')||'9999',s=scope(u);
const calls=q(`SELECT * FROM calls WHERE created_at>=? AND created_at<=? ${s?'AND agent_id=?':''}`,...[from,to,...(s?[u.id]:[])]),tix=q(`SELECT * FROM tickets WHERE created_at>=? AND created_at<=? ${s?'AND (assigned_to=? OR created_by=?)':''}`,...[from,to,...(s?[u.id,u.id]:[])]);
const done=calls.filter(c=>c.status==='Completed'&&c.answered_at&&c.ended_at),res=tix.filter(t=>t.resolved_at),cnt=(a,k)=>a.reduce((m,x)=>(m[x[k]||'None']=(m[x[k]||'None']||0)+1,m),{});const avg=(a)=>a.length?a.reduce((x,y)=>x+y,0)/a.length:0;
return{range:{from:p.get('from'),to:p.get('to')},calls:{total:calls.length,completed:calls.filter(c=>c.status==='Completed').length,missed:calls.filter(c=>c.status==='Missed').length,cancelled:calls.filter(c=>c.status==='Cancelled').length,incoming:calls.filter(c=>c.direction==='Incoming').length,outgoing:calls.filter(c=>c.direction==='Outgoing').length,avgDurationSec:Math.round(avg(done.map(c=>c.duration_sec))),byDay:cnt(calls.map(c=>({d:c.created_at.slice(0,10)})),'d'),byDisposition:cnt(calls,'disposition'),byAgent:cnt(calls,'agent_id')},
tickets:{total:tix.length,open:tix.filter(t=>!['Resolved','Closed'].includes(t.status)).length,resolved:tix.filter(t=>['Resolved','Closed'].includes(t.status)).length,resolutionRate:tix.length?+(tix.filter(t=>['Resolved','Closed'].includes(t.status)).length/tix.length).toFixed(4):0,avgResolutionHours:+avg(res.map(t=>(Date.parse(t.resolved_at)-Date.parse(t.created_at))/36e5)).toFixed(3),byStatus:cnt(tix,'status'),byPriority:cnt(tix,'priority')},
activeAgents:one("SELECT COUNT(*) n FROM users WHERE role='agent' AND active=1 AND availability IN('Available','Busy')").n}});

const DIST=path.join(__dirname,'frontend','dist'),MIME={'.html':'text/html','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.png':'image/png','.ico':'image/x-icon','.json':'application/json'};
function serveStatic(url,res){let name;try{name=decodeURIComponent(url.pathname)}catch{name='\0'}
if(name.includes('\0')){res.writeHead(400,{'Content-Type':'text/plain'});return res.end('Bad request')}
let p=path.normalize(path.join(DIST,name));if(!p.startsWith(DIST))p=path.join(DIST,'index.html');
if(!fs.existsSync(p)||fs.statSync(p).isDirectory())p=path.join(DIST,'index.html');
if(!fs.existsSync(p)){res.writeHead(404,{'Content-Type':'text/plain'});return res.end('Frontend not built. Run: cd frontend && npm install && npm run build')}
res.writeHead(200,{'Content-Type':MIME[path.extname(p)]||'application/octet-stream','X-Content-Type-Options':'nosniff'});fs.createReadStream(p).pipe(res)}
const server=http.createServer((req,res)=>{let url;try{url=new URL(req.url,'http://x')}catch{res.writeHead(400,{'Content-Type':'text/plain'});return res.end('Bad request')}
const send=(s,b,h={})=>{res.writeHead(s,{'Content-Type':'application/json','X-Content-Type-Options':'nosniff',...h});res.end(typeof b==='string'?b:JSON.stringify(b))};
if(corsOrigin){res.setHeader('Access-Control-Allow-Origin',corsOrigin);res.setHeader('Access-Control-Allow-Credentials','true');res.setHeader('Access-Control-Allow-Headers','Content-Type');res.setHeader('Access-Control-Allow-Methods','GET,POST,PATCH,OPTIONS');if(req.method==='OPTIONS')return send(204,'')}
if(req.method==='GET'&&!url.pathname.startsWith('/api/'))return serveStatic(url,res);
let raw='';req.on('data',d=>{raw+=d;if(raw.length>1e5)req.destroy()});req.on('end',()=>{try{
const hit=R.map(r=>[r,r[0]===req.method&&url.pathname.match(r[1])]).find(x=>x[1]);if(!hit)throw new E(404,'NOT_FOUND','Route not found');const[[,,roles,fn],m]=hit;
let body={};if(raw){if(!(req.headers['content-type']||'').includes('application/json'))throw new E(415,'UNSUPPORTED','Send application/json');try{body=JSON.parse(raw)}catch{throw new E(400,'BAD_JSON','Invalid JSON')}}
const sid=((req.headers.cookie||'').match(/(?:^|; )sid=([a-f0-9]+)/)||[])[1];let u=null;if(roles){const s=sid&&one('SELECT * FROM sessions WHERE token=? AND expires_at>?',sid,Date.now());u=s&&one('SELECT * FROM users WHERE id=? AND active=1',s.user_id);if(!u)throw new E(401,'UNAUTHENTICATED','Sign in required');if(roles.length&&!roles.includes(u.role))throw new E(403,'FORBIDDEN','You do not have permission for this action')}
let out=fn({u,body,url,params:m.slice(1),res,sid,ip:(req.headers['x-forwarded-for']||'').split(',').pop().trim()||req.socket.remoteAddress}),st=200;if(Array.isArray(out)){st=out[0];out=out[1]}
if(out&&out.csv!==undefined)return send(200,out.csv,{'Content-Type':'text/csv','Content-Disposition':`attachment; filename="${out.name}"`});send(st,out)}
catch(e){if(e instanceof E)return send(e.s,{error:{code:e.c,message:e.message,details:e.d}});console.error(e);send(500,{error:{code:'INTERNAL',message:'Something went wrong.'}})}})});
server.db=db;server.on('close',()=>db.close());return server}
module.exports={createApp,calcDur};
if(require.main===module){const port=+process.env.PORT||3000,demo=process.argv.includes('--demo'),{ADMIN_EMAIL:email,ADMIN_PASSWORD:password}=process.env;
if(!demo&&!(email&&password))console.warn('No admin login is set. Add ADMIN_EMAIL and ADMIN_PASSWORD to create one.');
const s=createApp({dbPath:process.env.DB_PATH||'./lemar.db',seed:demo,admin:{email,password}});s.listen(port,()=>console.log(`Lemar API on http://localhost:${port}/api/v1/health`))}
