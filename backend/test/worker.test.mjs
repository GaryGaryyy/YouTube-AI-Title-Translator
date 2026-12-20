import {test} from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import worker, {purgeExpired} from '../src/index.mjs';
const host = 'https://reports.test';
const extension = 'chrome-extension://bhajnflcikmidmdalnjhknillnkaojhk';
function make(t) {
  const sqlite = new DatabaseSync(':memory:');
  t.after(()=>sqlite.close());
  sqlite.exec(readFileSync(new URL('../migrations/0001_insights.sql',import.meta.url),'utf8'));
  const DB = {
    prepare(sql) {
      const query = sqlite.prepare(sql);
      return {bind(...args) {return {
        run:()=>({meta:query.run(...args)}),
        all:()=>({results:query.all(...args)})
      };}};
    },
    batch:queries=>queries.map(query=>query.all())
  };
  const limit = {limit:()=>({success:true})};
  const env = {DB,DASHBOARD_SECRET:'test-only',ADMIN_LIMIT:limit,METRICS_LIMIT:limit,FORMS_LIMIT:limit};
  const request = (path,body,origin=host,admin=false,method=body?'POST':'GET') =>
    worker.fetch(new Request(host+'/api/'+path,{method,body:body && JSON.stringify(body),
      headers:{Origin:origin,'Content-Type':'application/json',...(admin?{Authorization:'Bearer test-only'}:{})}}),env);
  const read = async path => {
    const response = await request('admin/'+path,null,host,true);
    assert.equal(response.status,200);
    return response.json();
  };
  return {env,request,read};
}
test('metrics aggregate by UTC day and version, never include a raw report',async t=>{
  const {request,read} = make(t);
  for(const version of ['8.3.0','8.3.1','8.3.0']) {
    const result = await request('metrics',{version,counts:{localOk:2,aiFail:1}},extension);
    assert.equal(result.status,204);
    assert.equal(result.headers.get('access-control-allow-origin'),extension);
  }
  const all = await read('dashboard?days=7');
  assert.equal(all.daily.length,1);
  assert.equal(all.daily[0].localOk,6);
  assert.equal(all.daily[0].reports,3);
  assert.equal((await read('dashboard?days=90&version=8.3.0')).daily[0].aiFail,2);
  assert.equal((await request('admin/dashboard?days=9',null,host,true)).status,400);
});
test('deny unapproved origins, invalid fields, non-integer counts and excess payloads',async t=>{
  const {request,env} = make(t);
  const good={version:'8.3.0',counts:{aiOk:1}};
  for (const origin of [host,'https://another.test']) assert.equal((await request('metrics',good,origin)).status,403);
  for(const body of [{...good,userId:'123'},{...good,version:'build'},{...good,counts:{title:1}},
    ...[0,-1,1.1,100001,'1'].map(aiOk=>({...good,counts:{aiOk}}))])
    assert.equal((await request('metrics',body,extension)).status,400);
  assert.equal((await request('feedback',{category:'api',diagnostics:{apiKey:'test'}})).status,400);
  assert.equal((await request('feedback',{category:'api',message:'1'.repeat(8192)})).status,413);
  assert.equal((await request('uninstall',{reason:'slow',version:'8.3.0'})).status,400);
  env.FORMS_LIMIT={limit:()=>({success:false})};
  assert.equal((await request('feedback',{category:'slow'})).status,429);
});
test('authenticated feedback triage and aggregate-only CSV exports',async t=>{
  const {request,read,env} = make(t);
  for(const path of ['dashboard','feedback','export']) {
    const response=await request('admin/'+path);
    assert.equal(response.status,401);
    assert.equal(response.headers.get('cache-control'),'no-store');
    assert.equal((await request('admin/'+path,null,'https://other.test',true)).status,403);
  }
  const diagnostics={version:'8.3.0',mode:'local',success:1,failure:0,cache:2,supported:true};
  assert.equal((await request('feedback',{category:'layout',message:'private text',diagnostics},extension)).status,204);
  assert.deepEqual((await read('feedback')).items[0].diagnostics,diagnostics);
  for(const status of ['reviewing','resolved']) {
    assert.equal((await request('admin/feedback/1',{status},host,true,'PATCH')).status,204);
    assert.equal((await read('feedback?status='+status)).total,1);
  }
  for(const kind of ['metrics','feedback','uninstall']) {
    const response=await request('admin/export?kind='+kind,null,host,true);
    assert.equal(response.status,200);
    assert.doesNotMatch(await response.text(),/private text|diagnostics/);
  }
  delete env.DASHBOARD_SECRET;
  assert.equal((await request('admin/dashboard',null,host,true)).status,503);
});
test('uninstall answers are independent of version, purge all tables at 90 UTC days',async t=>{
  const {request,read,env} = make(t);
  for(let i=0;i<2;i++) assert.equal((await request('uninstall',{reason:'privacy'})).status,204);
  assert.equal((await read('dashboard?version=8.3.0')).uninstall[0].reports,2);
  await request('metrics',{version:'8.3.0',counts:{probeReady:1}},extension);
  await request('feedback',{category:'quality'});
  for(const days of [89,90]) {
    await purgeExpired(env.DB,Date.now()+days*86400000);
    const data=await read('dashboard');
    for(const key of ['daily','uninstall','feedback']) assert.equal(data[key].length,days===89?1:0);
  }
});
