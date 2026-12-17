import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {webcrypto} from 'node:crypto';

const code=readFileSync(new URL('../stock-check.js', import.meta.url),'utf8');
async function setup(replies) {
 const button={dataset:{}},notice={},posts=[],reloads=[];
 const history={state:{},replaceState(value){this.state=value}};
 const url='https://script.google.com/macros/s/example/exec';
 let poll,activeJob;
 await runInNewContext(code,{
  window:{PVMapReady:Promise.resolve({revision:'old',reload:data=>reloads.push(data)})},
  document:{getElementById:id=>id==='stockCheckBtn'?button:notice,addEventListener(){}},
  crypto:webcrypto,history,AbortSignal,URLSearchParams,
  PVPortfolio:{current:async()=>{
   const response=replies.shift();
   if(!response)throw Error('Unexpected workbook request');
   const {revision='old',result}=response;
   return {revision,stockControl:response.missing?null:{url,result,job:result?activeJob:'old',read:841,changed:2}};
  }},
  fetch:async (address,options)=>{
   assert.equal(address,url);
   activeJob=options.body.get('request');
   posts.push(options);
   return {type:'opaque'};
  },
  setTimeout:fn=>{if(!fn.name)fn()},clearTimeout(){},setInterval:fn=>{poll=fn}
 });
 return {button,posts,reloads,history,notice,poll};
}
test('periodic reads never start an external stock check',async()=>{
 const {poll,posts,reloads}=await setup([{revision:'latest'}]);
 poll();
 await new Promise(resolve=>setImmediate(resolve));
 assert.equal(posts.length,0);
 assert.equal(reloads[0].revision,'latest');
});
test('a click waits for the master workbook to acknowledge the check before reloading',async()=>{
 const {button,posts,reloads,history}=await setup([{}, {}, {result:'Tamamlandı',revision:'confirmed'}]);
 await button.onclick();
 assert.equal(posts.length,1);
 assert.equal(posts[0].method,'POST');
 assert.equal(posts[0].credentials,'omit');
 assert.deepEqual([...posts[0].body.keys()],['action','request']);
 assert.match(posts[0].body.get('request'),/^pv[0-9a-f]{24}$/);
 assert.equal(reloads[0].revision,'confirmed');
 assert.equal(history.state.pvStockFeedback[0],'success');
});
test('incomplete or unconfigured checks do not claim fresh supplier data',async()=>{
 for(const plan of [[{missing:true}],[{},{result:'1 eksik kaynak'}]]){
  const {button,reloads}=await setup(plan);
  await button.onclick();
  assert.equal(button.dataset.state,'unavailable');
  assert.equal(reloads.length,0);
  assert.equal(button.disabled,false);
 }
});
