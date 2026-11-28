import {test} from 'node:test';
import assert from 'node:assert/strict';
import {merge,encode,decode,fetchShared,putShared} from './sync.js';
test('independent devices merge changes to different fields and new entries',()=>{
 const base={projects:[{id:'one',name:'One',status:'Backlog'}],entries:[]};
 const a=structuredClone(base),b=structuredClone(base);
 a.projects[0].status='Done';b.projects[0].name='Renamed';a.entries.push({id:'a',notes:'A'});b.entries.push({id:'b',notes:'B'});
 const result=merge(base,a,b);assert.equal(result.projects[0].name,'Renamed');assert.equal(result.projects[0].status,'Done');assert.equal(result.entries.length,2);
});
test('conflicting edits and deletion versus edit are rejected',()=>{
 assert.throws(()=>merge({note:'a'},{note:'b'},{note:'c'}),/Conflicting/);
 assert.throws(()=>merge([{id:'a',name:'A'}],[],[{id:'a',name:'B'}]),/Conflicting/);
});
test('unicode journal content survives encoding',()=>{const data={notes:'Ω ✓ Don’t 🤖',photos:['data:image/jpeg;base64,abc']};assert.deepEqual(decode(encode(data)),data)});
test('load and save use GitHub SHA and never serialize credentials',async()=>{
 const calls=[];globalThis.fetch=async(url,options)=>{calls.push({url,options});return {ok:true,json:async()=>({sha:'version-1',content:encode({notes:'Ω'})})}};
 const remote=await fetchShared('secret');assert.equal(remote.data.notes,'Ω');await putShared(remote.data,remote.sha,'secret');
 const body=JSON.parse(calls[1].options.body);assert.equal(body.sha,'version-1');assert.equal(body.branch,'main');assert.ok(!calls[1].options.body.includes('secret'));
 globalThis.fetch=async()=>({ok:false,status:409});await assert.rejects(putShared({},'old','secret'),/changed/);
});
