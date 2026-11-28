import { tracks, resources } from './data.js?v=20261127-public1';
const $ = (s) => document.querySelector(s);
let state, filter='All tracks', statusFilter='All statuses', sort='Balanced', limit=90, reviewFocus='All tracks';
const nav = [['home','⌂','Overview'],['path','⌁','Learning path'],['projects','▦','Project backlog'],['inventory','▤','Parts inventory'],['journal','▧','Experiment journal'],['review','◎','Weekly review'],['resources','↗','Resources']];
const statuses=['Backlog','In progress','Done','Parked'];
const esc=(s='')=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const option=(x,y)=>'<option'+(x===y?' selected':'')+'>'+esc(x)+'</option>';
const byId=(items,id)=>items.find(item=>item.id===id);
const dateKey=(d)=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
function weekKey(){const d=new Date();d.setDate(d.getDate()-(d.getDay()+6)%7);return dateKey(d)}
const action=(name,label,ref='',cls='')=>'<button type="button" class="'+cls+'" data-action="'+name+'" data-id="'+esc(ref)+'">'+label+'</button>';
const badge=(label,cls='')=>'<span class="badge '+cls+'">'+esc(label)+'</span>';
const page=(label,title,desc)=>'<div class="page"><div class="eyebrow">'+label+'</div><h1>'+title+'</h1><p>'+desc+'</p></div>';
const section=(title,body,link='')=>'<section class="section"><div class="heading"><h2>'+title+'</h2>'+link+'</div>'+body+'</section>';
const partLink=(p)=>'<a class="part-link link" href="#inventory/'+encodeURIComponent(p.id)+'">'+esc(p.name)+'</a>';
function blockers(p){
 return [...p.prereqs.map(x=>byId(state.projects,x)).filter(x=>x?.status!=='Done').map(x=>'Finish '+(x?.name??'an unavailable prerequisite')),...p.needs.map(x=>byId(state.parts,x)).filter(x=>x?.state!=='Owned').map(x=>(x?.state==='Needed'?'Get ':'Verify ')+(x?.name??'a missing inventory item'))];
}
const score=(p)=>p.learning+p.enjoyment+p.portfolio-p.difficulty+(p.status==='In progress'?3:0)+(String(p.phase)===state.phase?2:0);
function ranked(){return state.projects.filter(p=>['Backlog','In progress'].includes(p.status)&&(reviewFocus==='All tracks'||p.track===reviewFocus)&&p.minutes<=limit).sort((a,b)=>blockers(a).length-blockers(b).length||(sort==='Shortest'?a.minutes-b.minutes:sort==='Most enjoyable'?b.enjoyment-a.enjoyment:score(b)-score(a))||a.minutes-b.minutes)}
function projectCard(p){
 const needs=blockers(p), readiness=p.status==='Done'?'Done':needs.length?needs.length+' to check':'Ready';
 return '<article class="card project"><div class="row"><span class="eyebrow">'+esc(p.track)+'</span>'+badge(readiness,needs.length?'':'ready')+'</div><h3>'+esc(p.name)+'</h3><p class="muted">'+esc(p.finish)+'</p><div class="chips">'+badge(p.minutes+' min')+badge('$'+p.cost)+badge('Difficulty '+p.difficulty+'/5')+'</div><div class="actions">'+action('project','Open project ↗',p.id)+(p.status!=='Backlog'?badge(p.status,'active'):'')+'</div></article>';
}
function weekly(){
 const wk=weekKey(), checks=state.weekChecks[wk]??[];
 return '<div class="card"><div class="row"><div><div class="eyebrow">Week of '+esc(wk)+'</div><h3>Weekly rhythm</h3></div></div><p class="muted">'+checks.filter(i=>state.schedule[i]).length+' / '+state.schedule.length+' sessions complete</p>'+state.schedule.map((s,i)=>'<div class="schedule-line"><span class="badge">'+(checks.includes(i)?'Complete':'Planned')+'</span><span><strong>'+esc(s.task)+'</strong><small>'+esc(s.day)+' · '+s.minutes+' min</small><small>'+esc(s.desc)+'</small></span></div>').join('')+'</div>';
}
function home(){
 const done=state.projects.filter(p=>p.status==='Done').length, s=byId(state.phases,state.phase), p=state.projects.filter(p=>p.status==='In progress'), next=ranked().slice(0,3);
 return '<section class="hero"><div><div class="eyebrow">⌁ &nbsp; PERSONAL ROBOTICS LAB</div><h1>Robotics<br>Workbench</h1><p>My journey into robotics and electronics, one experiment at a time.</p><div class="actions"><a class="button primary" href="#review">Explore next experiments</a><a class="button" href="#path">View learning path</a></div></div></section>'+
 '<div class="stats">'+[['Learning focus',state.phase+' / 6',s.title],['Projects finished',done,state.projects.length+' in backlog'],['Parts on hand',state.parts.filter(p=>p.state==='Owned').length,'Inventory entries'],['Experiments logged',state.entries.length,'Journal entries']].map(([a,b,c])=>'<div class="card stat"><div class="eyebrow">'+a+'</div><span class="value">'+b+'</span><small>'+esc(c)+'</small></div>').join('')+'</div>'+
 '<div class="split"><div>'+section(p.length?'On the bench':'Start here','<div class="card">'+(p.length?p:state.projects.filter(x=>['continuity','blink','linkage'].includes(x.id)&&x.status!=='Done')).map((x,i)=>'<div class="item"><span class="tile">'+['⌁','▣','◇'][i%3]+'</span><div><strong>'+esc(x.name)+'</strong><small>'+esc(x.track)+' · '+x.minutes+' min</small></div>'+action('project','Open ↗',x.id)+'</div>').join('')+(!(p.length||state.projects.some(x=>['continuity','blink','linkage'].includes(x.id)&&x.status!=='Done'))?'<p>Choose a new experiment in Weekly review.</p>':'')+'</div>','<a href="#projects">All projects ↗</a>')+'</div>'+weekly()+'</div>'+
 section('Next experiments',next.length?'<div class="grid">'+next.map(projectCard).join('')+'</div>':'<div class="empty">No projects match your current review filters.</div>','<a href="#review">Open review ↗</a>');
}
function path(){
 const complete=state.projects.filter(p=>p.status==='Done').length;
 const map='<div class="card"><div class="map"><a class="badge" href="#path/1">Bench basics</a> → <a class="badge" href="#path/2">Arduino</a> → <a class="badge" href="#path/3">Embedded</a> → <a class="badge" href="#path/4">Actuated mechanisms</a> → <a class="badge" href="#path/6">Fabrication</a></div><p class="muted">Hand-powered mechanisms can start alongside circuits. <a class="link" href="#path/5">Simulation and camera work</a> can run in parallel once you’re ready to use your programming background. Projects list their individual prerequisites.</p></div>';
 return page('Plan','Learning path','My six-month learning path, weekly milestones and progress through robotics and electronics.')+'<div class="split"><div class="stack">'+map+'<div class="card"><div class="row"><h3>Project progress</h3><span>'+complete+' / '+state.projects.length+'</span></div><div class="progress"><span style="width:'+Math.round(100*complete/Math.max(1,state.projects.length))+'%"></span></div></div></div>'+weekly()+'</div>'+section('Six-month path','<div class="stack">'+state.phases.map(x=>{
 const own=state.projects.filter(p=>String(p.phase)===x.id);
 return '<article class="card phase" id="phase-'+x.id+'"><div class="phase-id">'+x.id.padStart(2,'0')+'</div><div><div class="row"><h3>'+esc(x.title)+'</h3>'+(state.phase===x.id?badge('Current focus','active'):'')+'</div><div class="muted">'+esc(x.source)+'</div><p>'+esc(x.desc)+'</p><div class="chips">'+x.weeks.map((w,i)=>badge('Week '+(i+1)+' · '+w)).join('')+'</div><div class="chips section">'+own.map(p=>action('project',esc(p.name)+(p.status==='Done'?' ✓':''),p.id)).join('')+'</div></div></article>';
 }).join('')+'</div>');
}
function backlog(){
 const shown=state.projects.filter(p=>(filter==='All tracks'||filter===p.track)&&(statusFilter==='All statuses'||statusFilter===p.status));
 return page('Build','Project backlog','Explore my planned, active and completed experiments by interest and status.')+'<div class="row toolbar"><div class="actions"><select id="track-filter" aria-label="Filter by interest">'+['All tracks',...tracks].map(x=>option(x,filter)).join('')+'</select><select id="status-filter" aria-label="Filter by status">'+['All statuses',...statuses].map(x=>option(x,statusFilter)).join('')+'</select></div></div>'+
 (shown.length?'<div class="grid">'+shown.map(projectCard).join('')+'</div>':'<div class="empty">No projects match these filters.</div>');
}
function inventory(ref){
 return page('Build','Parts inventory','The tools and components on my bench, with availability and links to the experiments that use them.')+'<div class="heading"><h2>'+state.parts.length+' inventory entries</h2></div><div class="table-wrap"><table><thead><tr><th scope="col">Part</th><th scope="col">Category</th><th scope="col">Quantity</th><th scope="col">Availability</th><th scope="col">Projects</th></tr></thead><tbody>'+state.parts.map(p=>'<tr id="part-'+esc(p.id)+'" class="'+(ref===p.id?'highlight':'')+'"><td><strong>'+esc(p.name)+'</strong>'+(p.notes?'<br><small class="muted">'+esc(p.notes)+'</small>':'')+'</td><td>'+esc(p.category)+'</td><td>'+esc(p.quantity)+'</td><td>'+badge(p.state,p.state==='Owned'?'ready':'')+'</td><td>'+state.projects.filter(x=>x.needs.includes(p.id)).length+'</td></tr>').join('')+'</tbody></table></div>';
}
function journal(){
 return page('Document','Experiment journal','Notes from my bench: setups, test results and lessons learned.')+'<div class="heading"><h2>'+state.entries.length+' entries</h2></div>'+
 (state.entries.length?'<div class="stack">'+[...state.entries].sort((a,b)=>b.date.localeCompare(a.date)).map(e=>'<article class="card entry"><div class="row"><div><div class="eyebrow">'+esc(e.date)+'</div><h3>'+esc(e.title)+'</h3></div></div><p>'+ (e.project?action('project',esc(byId(state.projects,e.project)?.name??'Project'),e.project):'')+'</p><dl>'+[['Notes',e.notes],['Test results',e.results],['Lessons learned',e.lessons]].filter(([,v])=>v).map(([k,v])=>'<dt>'+k+'</dt><dd class="entry-text">'+esc(v)+'</dd>').join('')+'</dl><div class="photo-grid">'+e.photos.filter(x=>/^data:image\/jpeg;base64,/.test(x)).map(src=>'<a href="'+src+'" download="experiment-photo.jpg"><img alt="Experiment photo" src="'+src+'"></a>').join('')+'</div></article>').join('')+'</div>':'<div class="empty">No experiments have been published yet.</div>');
}
function review(){
 const rank=ranked(), ready=rank.filter(p=>!blockers(p).length), pending=rank.filter(p=>blockers(p).length);
 return page('Reflect','Weekly review','Explore possible next experiments by interest, time and learning value.')+'<div class="split"><div class="card"><h3>Explore upcoming experiments</h3><div class="form-grid multi section"><label class="field">Interest<select id="focus">'+['All tracks',...tracks].map(x=>option(x,reviewFocus)).join('')+'</select></label><label class="field">Maximum minutes<input id="time-limit" type="number" min="10" max="600" value="'+limit+'"></label><label class="field">Rank by<select id="sort">'+['Balanced','Shortest','Most enjoyable'].map(x=>option(x,sort)).join('')+'</select></label></div><p class="muted">Balanced uses learning, enjoyment and portfolio ratings, with a preference for lower difficulty, active builds and your current learning phase.</p></div>'+weekly()+'</div>'+
 section('Ready to build',ready.length?'<div class="grid">'+ready.map(projectCard).join('')+'</div>':'<div class="empty">No ready projects match these filters. Check the items below or try a different session length.</div>')+
 section('Needs a check',pending.length?'<div class="grid">'+pending.map(p=>'<div>'+projectCard(p)+'<small class="muted">'+blockers(p).map(esc).join(' · ')+'</small></div>').join('')+'</div>':'<div class="empty">No prerequisite or parts checks in this selection.</div>');
}
function sources(){return page('Reference','Resources','Use the book at the bench, then add structured courses or practitioner references when a project calls for them.')+'<div class="grid">'+resources.map(([track,title,desc,url])=>'<article class="card project"><div class="eyebrow">'+esc(track)+'</div><h3>'+esc(title)+'</h3><p class="muted">'+esc(desc)+'</p><div class="actions"><a class="button" target="_blank" rel="noopener" href="'+url+'">Open resource ↗</a></div></article>').join('')+'</div>'}
const views={home,path,projects:backlog,inventory,journal,review,resources:sources};
function route(){const [name,ref] = location.hash.slice(1).split('/');return [Object.hasOwn(views,name)?name:'home',ref??'']}
function render(){
 if(!state)return;
 const [name,ref]=route(), label=nav.find(x=>x[0]===name)[2];
 $('#nav').innerHTML='<div class="nav-title">Workspace</div>'+nav.map(([x,icon,title])=>'<a href="#'+x+'" class="nav-link" '+(name===x?'aria-current="page"':'')+'><i aria-hidden="true">'+icon+'</i>'+title+'</a>').join('');
 $('#crumb').innerHTML='Workbench &nbsp; / &nbsp; <strong>'+label+'</strong>';
 $('#view').innerHTML=views[name](ref);
}
addEventListener('hashchange',()=>{if($('#modal').open)$('#modal').close();render();const [page,ref]=route();const node=ref?document.getElementById((page==='path'?'phase-':'part-')+ref):null;if(node)node.scrollIntoView({block:'center'});else scrollTo(0,0)});
function modal(title,body){const d=$('#modal');d.innerHTML='<div class="heading"><h2>'+esc(title)+'</h2>'+action('close','✕')+'</div>'+body;if(!d.open)d.showModal()}
function projectDetail(p){
 if(!p)return;
 const related=state.entries.filter(e=>e.project===p.id);
 modal(p.name,'<div class="chips">'+badge(p.track)+badge(p.minutes+' min')+badge('$'+p.cost+' estimated')+badge('Difficulty '+p.difficulty+'/5')+'</div><h3 class="section">Finish line</h3><p>'+esc(p.finish)+'</p><div class="chips">'+badge('Learning '+p.learning+'/5')+badge('Enjoyment '+p.enjoyment+'/5')+badge('Portfolio '+p.portfolio+'/5')+'</div><h3 class="section">Prerequisites</h3><div class="actions">'+(p.prereqs.map(i=>byId(state.projects,i)).filter(Boolean).map(x=>action('project',esc(x.name)+(x.status==='Done'?' ✓':''),x.id)).join('')||'<span class="muted">None</span>')+'</div><h3 class="section">Parts</h3><ul>'+ (p.needs.map(i=>byId(state.parts,i)).filter(Boolean).map(x=>'<li>'+partLink(x)+' · '+esc(x.state)+'</li>').join('')||'<li>Computer only</li>')+'</ul><div class="section">'+badge(p.status,'active')+'</div><p class="muted">'+related.length+' linked journal '+(related.length===1?'entry':'entries')+(related.length?' · <a class="link" href="#journal">Open journal ↗</a>':'')+'</p>');
}
function validWorkspace(x){
 const strings=(o,keys)=>keys.every(k=>typeof o?.[k]==='string');
 const list=(v)=>Array.isArray(v)&&v.every(z=>typeof z==='string');
 return x&&['parts','phases','projects','schedule','entries'].every(k=>Array.isArray(x[k]))&&
 x.parts.every(p=>strings(p,['id','name','category','quantity','state','notes']))&&
 x.phases.length===6&&x.phases.some(p=>p.id===x.phase)&&x.phases.every(p=>strings(p,['id','title','source','desc'])&&list(p.weeks))&&
 x.projects.every(p=>strings(p,['id','name','track','status','finish','cost'])&&list(p.prereqs)&&list(p.needs)&&['phase','minutes','difficulty','learning','enjoyment','portfolio'].every(k=>Number.isFinite(p[k])))&&
 x.schedule.every(s=>strings(s,['day','task','desc'])&&Number.isFinite(s.minutes))&&
 x.entries.every(e=>strings(e,['id','title','date','project','notes','results','lessons'])&&list(e.photos))&&
 typeof x.focus==='string'&&x.weekChecks&&Object.values(x.weekChecks).every(a=>Array.isArray(a)&&a.every(Number.isInteger));
}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-action]');if(!b||!state)return;
 if(b.dataset.action==='close')$('#modal').close();
 if(b.dataset.action==='project')projectDetail(byId(state.projects,b.dataset.id));
});
document.addEventListener('change',e=>{
 const t=e.target;if(!state)return;
 if(t.id==='track-filter')filter=t.value;
 else if(t.id==='status-filter')statusFilter=t.value;
 else if(t.id==='sort')sort=t.value;
 else if(t.id==='time-limit'&&t.value)limit=Math.max(10,Math.min(600,Number(t.value)));
 else if(t.id==='focus')reviewFocus=t.value;
 else return;
 render();document.getElementById(t.id)?.focus();
});
async function loadWorkspace(){
 $('#view').innerHTML='<p role="status">Loading the journey…</p>';
 try{
  const response=await fetch('./workspace.json',{cache:'no-store'});
  if(!response.ok)throw Error('Could not load workspace');
  const data=await response.json();if(!validWorkspace(data))throw Error('Invalid workspace');
  state=data;reviewFocus=state.focus;render();
 }catch{
  $('#view').innerHTML='<div class="empty" role="alert">The journey could not be loaded. Please refresh the page to try again.</div>';
 }
}
loadWorkspace();
