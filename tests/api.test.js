const test=require('node:test'),assert=require('node:assert'),fs=require('fs'),{createApp,calcDur}=require('../server.js');
let srv,base;const sess={};
test.before(async()=>{srv=createApp();await new Promise(r=>srv.listen(0,r));base=`http://localhost:${srv.address().port}/api/v1`});
test.after(()=>srv.close());
const call=async(m,p,who,body)=>{const r=await fetch(base+p,{method:m,headers:{'Content-Type':'application/json',...(who&&sess[who]?{Cookie:sess[who]}:{})},body:body?JSON.stringify(body):undefined});const t=await r.text();let j;try{j=JSON.parse(t)}catch{j=t}return{s:r.status,j,h:r.headers}};
const login=async(w,e,p)=>{const r=await fetch(base+'/auth/login',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email:e,password:p})});sess[w]=(r.headers.get('set-cookie')||'').split(';')[0];return r.status};
test('health and auth',async()=>{assert.equal((await call('GET','/health')).j.status,'ok');assert.equal((await call('GET','/me')).s,401);assert.equal(await login('bad','agent@lemar.demo','nope'),401);
assert.equal(await login('admin','admin@lemar.demo','Admin123!'),200);await login('sup','super@lemar.demo','Super123!');await login('agent','agent@lemar.demo','Agent123!');await login('agent2','agent2@lemar.demo','Agent123!');
const me=await call('GET','/me','agent');assert.equal(me.j.user.role,'agent');assert.equal(me.j.user.pw,undefined);
assert.equal((await call('POST','/auth/logout','bad')).s,401)});
test('role permissions',async()=>{assert.equal((await call('GET','/users','agent')).s,403);assert.equal((await call('GET','/activity','sup')).s,403);assert.equal((await call('GET','/activity','admin')).s,200);
assert.equal((await call('POST','/users','sup',{name:'x',email:'x@y.test',password:'password1',role:'agent'})).s,403);
const r=await call('POST','/users','admin',{name:'New Agent',email:'new@lemar.demo',password:'password1',role:'agent'});assert.equal(r.s,201)});
test('customers: validate, duplicate, search, edit',async()=>{
assert.equal((await call('POST','/customers','agent',{name:'A',phone:'abc'})).s,400);assert.equal((await call('POST','/customers','agent',{name:'A',phone:'+251900000001',email:'bad'})).s,400);
const ok=await call('POST','/customers','agent',{name:'Test Person',phone:'+251 900 000 001',email:'tp@example.test'});assert.equal(ok.s,201);
const d=await call('POST','/customers','agent',{name:'Test Person 2',phone:'+251900000001'});assert.equal(d.s,409);assert.equal(d.j.error.code,'DUPLICATE');
assert.equal((await call('POST','/customers','agent',{name:'Test Person 2',phone:'+251900000001',force:true})).s,201);
assert.ok((await call('GET','/customers?q=test%20person','agent')).j.total>=2);
const u=await call('PATCH','/customers/'+ok.j.id,'agent',{notes:'VIP'});assert.equal(u.j.notes,'VIP')});
test('call lifecycle, hold, transitions, persistence of timestamps',async()=>{
const c=await call('POST','/calls','agent',{customerId:'C-1001',direction:'Incoming'});assert.equal(c.s,201);assert.equal(c.j.status,'Ringing');const id=c.j.id;
assert.equal((await call('POST','/calls','agent',{customerId:'C-1001',direction:'Outgoing'})).s,409);
assert.equal((await call('POST',`/calls/${id}/end`,'agent',{disposition:'Inquiry Resolved'})).s,409);
assert.equal((await call('POST',`/calls/${id}/answer`,'agent')).j.status,'In Progress');
assert.equal((await call('GET','/calls/active','agent')).j.call.id,id);
assert.equal((await call('POST',`/calls/${id}/hold`,'agent')).j.status,'On Hold');assert.equal((await call('POST',`/calls/${id}/hold`,'agent')).s,409);
assert.equal((await call('POST',`/calls/${id}/resume`,'agent')).j.status,'In Progress');assert.equal((await call('POST',`/calls/${id}/mute`,'agent')).j.muted,true);
assert.equal((await call('POST',`/calls/${id}/end`,'agent',{})).s,400);
assert.equal((await call('GET','/calls/'+id,'agent2')).s,404);assert.equal((await call('POST',`/calls/${id}/end`,'agent2',{disposition:'Complaint'})).s,404);
const e=await call('POST',`/calls/${id}/end`,'agent',{disposition:'Complaint',notes:'Late delivery'});assert.equal(e.j.status,'Completed');assert.ok(e.j.ended_at);
assert.equal((await call('POST',`/calls/${id}/end`,'agent',{disposition:'Complaint'})).s,409);
assert.ok((await call('GET','/customers/C-1001','agent')).j.last_interaction_at);
const x=await call('POST','/calls','agent',{customerId:'C-1002',direction:'Outgoing'});assert.equal((await call('POST',`/calls/${x.j.id}/cancel`,'agent')).j.status,'Cancelled')});
test('duration calculation excludes hold time',()=>{const t0=Date.parse('2026-01-01T00:00:00Z');
assert.equal(calcDur({answered_at:new Date(t0).toISOString(),ended_at:new Date(t0+100e3).toISOString(),held_ms:30e3}),70);
assert.equal(calcDur({answered_at:new Date(t0).toISOString(),hold_started_at:new Date(t0+40e3).toISOString(),held_ms:0},t0+100e3),40);assert.equal(calcDur({}),0)});
test('persistence across restart',async()=>{const f='/tmp/lemar-test.db';fs.rmSync(f,{force:true});let a=createApp({dbPath:f});await new Promise(r=>a.listen(0,r));
const b=`http://localhost:${a.address().port}/api/v1`;const l=await fetch(b+'/auth/login',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email:'agent@lemar.demo',password:'Agent123!'})});const ck=l.headers.get('set-cookie').split(';')[0];
const c=await(await fetch(b+'/calls',{method:'POST',headers:{'Content-Type':'application/json',Cookie:ck},body:JSON.stringify({customerId:'C-1001',direction:'Outgoing'})})).json();await new Promise(r=>a.close(r));
a=createApp({dbPath:f});await new Promise(r=>a.listen(0,r));const b2=`http://localhost:${a.address().port}/api/v1`;
const r=await(await fetch(b2+'/calls/active',{headers:{Cookie:ck}})).json();assert.equal(r.call.id,c.id);await new Promise(r=>a.close(r))});
test('tickets: lifecycle, ownership, relationships, notifications',async()=>{
const t=await call('POST','/tickets','agent',{subject:'Refund',customerId:'C-1001',priority:'Urgent'});assert.equal(t.s,201);assert.match(t.j.number,/^T-\d+$/);const n=t.j.number;
assert.ok((await call('GET','/notifications','sup')).j.data.some(x=>x.record===n));
assert.equal((await call('POST','/tickets','agent',{subject:'S',customerId:'C-1001',assignedTo:'U-AGENT2'})).s,403);
assert.equal((await call('GET','/tickets/'+n,'agent2')).s,404);
assert.equal((await call('PATCH','/tickets/'+n,'agent',{assignedTo:'U-AGENT2'})).s,403);
assert.equal((await call('PATCH','/tickets/'+n,'sup',{assignedTo:'U-AGENT2'})).j.assigned_to,'U-AGENT2');assert.ok((await call('GET','/notifications','agent2')).j.data.length>0);
assert.equal((await call('PATCH','/tickets/'+n,'agent2',{status:'Resolved'})).s,400);
const r=await call('PATCH','/tickets/'+n,'agent2',{status:'Resolved',resolutionNotes:'Refund issued'});assert.equal(r.j.status,'Resolved');assert.ok(r.j.resolved_at);
await call('POST',`/tickets/${n}/notes`,'agent2',{body:'Called back'});const d=await call('GET','/tickets/'+n,'sup');assert.equal(d.j.notes.length,1);assert.ok(d.j.history.length>=3);
const calls=(await call('GET','/calls','agent')).j.data[0];const lt=await call('POST','/tickets','agent',{subject:'Follow up',customerId:calls.customer_id,callId:calls.id});assert.equal(lt.j.call_id,calls.id);
assert.equal((await call('POST','/tickets','agent',{subject:'S',customerId:'C-1001',callId:'CL-NOPE'})).s,404);
const cu=await call('GET','/customers/C-1001','agent');assert.ok(cu.j.tickets.length>=1&&cu.j.calls.length>=1)});
test('analytics: formulas, empty ranges, filters',async()=>{
const e=await call('GET','/analytics/overview?from=2000-01-01&to=2000-01-02','admin');assert.equal(e.j.calls.total,0);assert.equal(e.j.calls.avgDurationSec,0);assert.equal(e.j.tickets.resolutionRate,0);
const a=await call('GET','/analytics/overview','admin');assert.ok(a.j.calls.completed>=1);assert.equal(a.j.tickets.resolved,1);assert.equal(a.j.tickets.resolutionRate,+(a.j.tickets.resolved/a.j.tickets.total).toFixed(4));
assert.ok(a.j.tickets.byPriority.Urgent>=1);assert.ok((await call('GET','/analytics/overview','agent')).j.calls.total<=a.j.calls.total)});
test('call history filters and CSV export',async()=>{
assert.ok((await call('GET','/calls?status=Completed','agent')).j.data.every(c=>c.status==='Completed'));assert.equal((await call('GET','/calls?direction=Outgoing&status=Completed','agent')).j.total,0);
const r=await call('GET','/calls?format=csv','agent');assert.equal(r.s,200);assert.match(r.h.get('content-type'),/text\/csv/);assert.match(r.j,/^"ID","Customer"/);
const n=await call('POST','/customers','admin',{name:'=HYPERLINK("x")',phone:'+251911000999'});const c=await call('POST','/calls','admin',{customerId:n.j.id,direction:'Outgoing'});await call('POST',`/calls/${c.j.id}/cancel`,'admin');
assert.ok((await call('GET','/calls?format=csv','admin')).j.includes(`"'=HYPERLINK`))});
test('standard errors and agent scoping',async()=>{const r=await call('GET','/nope','admin');assert.equal(r.s,404);assert.ok(r.j.error.code);assert.equal((await call('GET','/calls','agent2')).j.total,0);assert.equal((await call('PATCH','/users/U-AGENT1','agent2',{role:'admin'})).s,403)});

test('demo accounts never work outside demo mode, and the admin login comes from the environment',async()=>{
const f=require('path').join(require('os').tmpdir(),`lemar-prod-${process.pid}.db`),clean=()=>['','-wal','-shm'].forEach(x=>fs.rmSync(f+x,{force:true}));clean();
const boot=async o=>{const s=createApp({dbPath:f,...o});await new Promise(r=>s.listen(0,r));const u=`http://localhost:${s.address().port}/api/v1`;
return{stop:()=>new Promise(r=>{s.close(r);s.closeAllConnections()}),login:async(email,password)=>(await fetch(u+'/auth/login',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email,password})})).status}};
let a=await boot({seed:true});assert.equal(await a.login('admin@lemar.demo','Admin123!'),200);await a.stop();
a=await boot({seed:false,admin:{email:'Owner@example.test',password:'a-long-test-phrase'}});assert.equal(await a.login('admin@lemar.demo','Admin123!'),401);assert.equal(await a.login('owner@example.test','a-long-test-phrase'),200);await a.stop();
a=await boot({seed:false,admin:{email:'owner@example.test',password:'another-test-phrase'}});assert.equal(await a.login('owner@example.test','a-long-test-phrase'),401);assert.equal(await a.login('owner@example.test','another-test-phrase'),200);await a.stop();
a=await boot({seed:false,admin:{email:'weak@example.test',password:'short'}});assert.equal(await a.login('weak@example.test','short'),401);await a.stop();clean()});
test('malformed web addresses do not stop the server',async()=>{const{port}=srv.address();
const raw=p=>new Promise((ok,no)=>require('http').get({port,path:p},r=>{r.resume();ok(r.statusCode)}).on('error',no));
for(const p of['/%','//','/%00','/%E0%A4%A'])assert.equal(await raw(p),400,p);
assert.equal((await call('GET','/health')).s,200)});
