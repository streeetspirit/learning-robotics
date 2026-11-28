export const endpoint='https://api.github.com/repos/streeetspirit/learning-robotics/contents/workspace.json';
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
// Merge independent edits, but never silently pick a winner for the same field.
export function merge(base,local,remote,path='workspace'){
 if(same(local,base))return remote;
 if(same(remote,base)||same(local,remote))return local;
 const objects=[base,local,remote].every(x=>x&&typeof x==='object'&&!Array.isArray(x));
 if(objects){const out={};for(const k of new Set([...Object.keys(base),...Object.keys(local),...Object.keys(remote)])){const v=merge(base[k],local[k],remote[k],path+'.'+k);if(v!==undefined)out[k]=v}return out}
 const records=[base,local,remote].every(x=>Array.isArray(x)&&x.every(v=>v&&typeof v.id==='string'));
 if(records){const index=a=>Object.fromEntries(a.map(v=>[v.id,v]));return Object.values(merge(index(base),index(local),index(remote),path))}
 throw Error('Conflicting edits to '+path+'. Download a backup, then load the shared copy and reapply this edit.');
}
export function encode(data){const bytes=new TextEncoder().encode(JSON.stringify(data,null,2)+'\n');let s='';for(const b of bytes)s+=String.fromCharCode(b);return btoa(s)}
export function decode(content){return JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(content.replace(/\s/g,'')),c=>c.charCodeAt(0))))}
export async function fetchShared(token=''){
 const response=await fetch(endpoint+'?ref=main&t='+Date.now(),{cache:'no-store',headers:{Accept:'application/vnd.github+json',...(token?{Authorization:'Bearer '+token}:{})}});
 if(!response.ok)throw Error('Could not load GitHub data ('+response.status+'). Check your connection and token.');
 const file=await response.json();if(!file.content)throw Error('Shared workspace is too large to load. Export photos separately.');return {data:decode(file.content),sha:file.sha};
}
export async function putShared(data,sha,token){
 if(!token)throw Error('Connect GitHub before saving across devices.');
 const content=encode(data);
 if(content.length>1200000)throw Error('Workspace is too large to sync. Download a backup and remove some photos.');
 const response=await fetch(endpoint,{method:'PUT',headers:{Accept:'application/vnd.github+json',Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify({message:'Save robotics workspace',branch:'main',sha,content})});
 if(!response.ok)throw Error(response.status===409||response.status===422?'The shared copy changed. Retry saving to merge the latest edits.':'GitHub save failed ('+response.status+'). Check token permissions; your edits remain on this device.');
 return response.json();
}
