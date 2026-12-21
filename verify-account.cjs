// Run with Node 22+. In-memory Supabase transport, no real credentials or messages.
const fs = require('node:fs'), vm = require('node:vm'), assert = require('node:assert/strict');
const read = name => fs.readFileSync(name,'utf8');
const cloud = new Map(), requests = [];
const alice = '00000000-0000-4000-8000-000000000001';
const bob = '00000000-0000-4000-8000-000000000002';
const tokens = id => ({access_token:id,refresh_token:'test-'+id,user:{id}});
let offline = false, expireOnce = false, dropAck = false;
async function fetchMock(url, options) {
  const path = new URL(url).pathname;
  const body = options.body && JSON.parse(options.body);
  const uid = options.headers.Authorization?.slice(7);
  const reply = (data,status=200) => ({ok:status<400,status,json:async()=>data});
  requests.push(path);
  if (offline) throw Error('offline');
  if (path === '/auth/v1/signup') {
    assert.equal(body.data.username,'alice');
    assert.equal(body.email,'alice@example.invalid');
    return reply(tokens(alice));
  }
  if (path === '/auth/v1/user') return reply({id:uid});
  if (path === '/auth/v1/logout') return reply(null);
  if (path === '/functions/v1/username-login') {
    assert.equal(body.username,'alice');
    return reply(tokens(alice));
  }
  if (path === '/auth/v1/token') {
    if (body.refresh_token) return reply(tokens(body.refresh_token.slice(5)));
    return body.password === 'wrong' ? reply({},400) : reply(tokens(bob));
  }
  if (expireOnce) {expireOnce=false;return reply({},401)}
  assert([alice,bob].includes(uid));
  if (!cloud.has(uid)) cloud.set(uid,new Map());
  const store = cloud.get(uid);
  if (path === '/rest/v1/cq_events') {
    assert.equal(options.headers.Prefer,'resolution=ignore-duplicates,return=minimal');
    for (const row of body) {
      assert.equal(row.user_id,uid);
      assert(!('working' in row));
      store.set(row.event_id,row);
    }
    if (dropAck) {dropAck=false;throw Error('Lost response')}
    return reply(null,201);
  }
  assert.equal(path,'/rest/v1/rpc/cq_snapshot');
  const latest = {};
  for (const row of [...store.values()].sort((x,y)=>x.happened_at.localeCompare(y.happened_at))) {
    const k=row.kind+row.question_id;
    latest[k]={...row,total:(latest[k]?.total||0)+1};
  }
  return reply({username:uid===alice?'alice':'bob',latest:Object.values(latest)});
}
function storage(){
  const map = new Map();
  return {getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v),removeItem:k=>map.delete(k),key:i=>[...map.keys()][i],get length(){return map.size}};
}
function device(local=storage(),tab=storage()) {
  const els={},listeners={};
  const el = key => els[key]??={style:{},parentElement:{style:{}},value:key==='#sort'?'default':'',isConnected:true,
    classList:{toggle(){},remove(){}},querySelector:el,setAttribute(){},scrollIntoView(){},
    showModal(){this.open=true},close(){this.open=false;this.onclose?.()}};
  const document={querySelector:s=>s.includes('data-dashboard')?null:el(s),querySelectorAll:()=>[],body:el('body'),
    documentElement:el('html'),addEventListener:(name,fn)=>listeners[name]=fn};
  const window={scrollTo(){},addEventListener(){}};
  const context=vm.createContext({window,document,localStorage:local,sessionStorage:tab,location:{protocol:'https:'},
    setTimeout(){},clearTimeout(){},setInterval(){},confirm:()=>true,crypto,AbortController,fetch:fetchMock,
    FormData:class {constructor(form){return new Map(Object.entries(form.values))}}});
  const run = code => vm.runInContext(code,context);
  for (const f of ['archive','jcco','bank','learn','app','account']) run(read(f+'.js'));
  const click=(action,props={})=>listeners.click({target:{closest:()=>({dataset:{do:action,...props}})}});
  async function sign(action,values) {
    click(action);
    const form=el('#auth-form');form.values={password:'test-pass-only',...values};
    await form.onsubmit({preventDefault(){}});
  }
  return {run,click,sign,local,tab,api:window.cqAccount,flush:()=>window.cqAccount.action('sync')};
}
async function main() {
  const a=device(), q='U25-3(b)';
  assert(a.run("bank.every(q=>/^[A-Za-z0-9_()-]{1,64}$/.test(q.id) && q.answer<=4)"));
  a.click('save',{id:'J2021-12'});
  a.run("saveDraft(bank[0],{working:'guest'})");
  await a.sign('signup',{username:'Alice',email:'Alice@example.invalid'});
  assert.equal(a.api.id,alice); assert.equal(a.run('bookmarks.length'),0);
  assert(!a.run('draft(bank[0]).working'));
  a.click('importGuest');await a.flush();
  assert.equal(a.run('bookmarks[0]'),'J2021-12');
  a.click('close');a.click('mode',{k:'quick'});a.click('try',{id:q});
  a.click('pick',{k:'0'});a.click('check');a.click('retry');
  a.click('pick',{k:String(a.run('session[idx].answer'))});a.click('check');
  await a.flush();
  assert.equal(cloud.get(alice).size,3);
  assert.equal(a.run("historyMap['U25-3(b)'].total"),2);
  a.click('close');a.run("saveDraft(bank[0],{working:'alice'})");
  offline=true;a.click('save',{id:q});await a.flush();
  assert(a.api.panel().includes('data-sync'));
  a.click('logout');assert.equal(a.run('draft(bank[0]).working'),'guest');
  offline=false;
  await a.sign('signin',{identifier:'bob@example.invalid',password:'wrong'});assert(!a.api.id);
  await a.sign('signin',{identifier:'bob@example.invalid'});assert.equal(a.api.id,bob);
  assert.equal(a.run('bookmarks.length'),0);assert(!a.run('draft(bank[0]).working'));
  a.click('logout');expireOnce=true;
  await a.sign('signin',{identifier:'Alice'});await a.flush();
  assert.equal(a.run('draft(bank[0]).working'),'alice');
  assert(a.run("bookmarks.includes('U25-3(b)')"));
  assert(requests.includes('/auth/v1/token'));
  a.click('close');dropAck=true;a.click('save',{id:q});
  await new Promise(resolve=>setImmediate(resolve));
  const resumed=device(a.local,a.tab);await resumed.flush();
  assert.equal(cloud.get(alice).size,5);
  const other=device();await other.sign('signin',{identifier:'alice'});
  assert.equal(other.run('bookmarks.length'),1);
  assert(other.run("historyMap['U25-3(b)'].correct"));
  assert(!other.run('draft(bank[0]).working'));
  assert.equal(cloud.get(bob).size,0);
  console.log('PASS: signup, both sign-ins, retries, guest import, account isolation, offline queue, deduplication, refresh and second device.');
}
main().catch(err=>{console.error(err);process.exitCode=1});

const view = read('supabase/migrations/202612210002_progress_report.sql');
for(const ids of vm.runInNewContext(read('learn.js')+'\npaths.map(p=>p[2])')){
  assert(view.includes(JSON.stringify(ids).replaceAll('"',"'")),'Report must match lesson IDs');
}
