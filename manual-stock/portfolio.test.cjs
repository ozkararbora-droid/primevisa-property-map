const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(__dirname,'..');
const src=fs.readFileSync(path.join(root,'portfolio-data.js'),'utf8');
const snapshot=JSON.parse(fs.readFileSync(path.join(root,'stock.json'),'utf8'));
function api(fetch){const env=vm.createContext({fetch,console:{warn(){}}});vm.runInContext(src,env);return env.PVPortfolio;}
const reply=data=>({ok:true,json:async()=>data});
test('current and recovery inventories include every registered firm, valid IDs, prices, locations and gallery',()=>{
 for(const file of ['stock.json','stock.last-good.json']){
  const data=JSON.parse(fs.readFileSync(path.join(root,file),'utf8'));api().validate(data);
  assert.equal(new Set(data.records.map(r=>r.firm)).size,data.firms.length);
  assert.ok(data.projectImages.length);
 }
});
test('opening a stock view reads only the register',async()=>{
 const calls=[];const portfolio=api(async url=>{calls.push(url);return reply(snapshot);});
 assert.equal((await portfolio.load()).notice,'');assert.deepEqual(calls,['./stock.json']);
});
test('partial, duplicate and invalid-coordinate publications fall back to a dated complete copy',async()=>{
 for(const bad of [{...snapshot,records:[]},{...snapshot,records:snapshot.records.map((r,i)=>i===0?snapshot.records[1]:r)},{...snapshot,records:snapshot.records.map((r,i)=>i===0?{...r,lat:null}:r)}]){
  const p=api(async url=>reply(url.includes('last-good')?snapshot:bad));assert.match((await p.load()).notice,/Son doğrulanmış/);
  await assert.rejects(p.current());
 }
 await assert.rejects(api(async()=>reply({})).load());
});
test('stock can include homes awaiting a location and homes below the map price threshold',()=>{
 const p=api();assert.equal(p.onMap({lat:null,lng:null,price:350000,locationPending:true}),false);
 assert.equal(p.onMap({lat:38,lng:24,price:249999}),false);
 assert.equal(p.onMap({lat:38,lng:24,price:null}),true);
});