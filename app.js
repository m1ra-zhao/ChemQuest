const $=s=>document.querySelector(s);
const shapes={
 bank:'M3 5q5-2 9 1 4-3 9-1v15q-5-2-9 1-4-3-9-1ZM12 6v15',
 paper:'M5 3h10l4 4v14H5ZM14 3v6h5M9 13h6m-6 4h4',
 saved:'M6 3.5h12q1 0 1 1v16.8l-7-4.7-7 4.7V4.5q0-1 1-1Z',
 mistakes:'M8 5H5v16h14V5h-3M8 3h8v4H8Zm1 9 6 5m0-5-6 5',
 moon:'M21 14A9.2 9.2 0 0 1 10 3a9.2 9.2 0 1 0 11 11Z',
 sun:'M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0',
 filter:'M3 7h4m4 0h10M3 17h10m4 0h4M11 7a2 2 0 1 1-4 0 2 2 0 1 1 4 0M17 17a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
 trophy:'M6 3h12v6a6 6 0 0 1-12 0ZM6 5H2q0 7 5 7m11-7h4q0 7-5 7m-5 3v6m-4 0h8',
 calendar:'M4 5h16v16H4ZM8 3v4m8-4v4M4 10h16',
 search:'M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0M16 16l5 5',
 shuffle:'M3 6h3c5 0 7 12 12 12h3m-3-3 3 3-3 3M3 18h3c1.5 0 3-1.3 4-3m4-6q2-3 4-3h3m-3-3 3 3-3 3',
 sort:'M3 6h18M3 12h13M3 18h8',down:'M6 9l6 6 6-6',
 eye:'M2 12q10-16 20 0-10 16-20 0ZM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
 edit:'M4 16 16 4q1.5-1.5 3 0l1 1q1.5 1.5 0 3L8 20l-5 1ZM14 6l4 4M13 21h8',
 external:'M14 4h6v6m0-6L9 15m1-10H4v15h15v-6',x:'M6 6l12 12M6 18 18 6',
 layers:'M12 3 2 8l10 5 10-5ZM2 12l10 5 10-5M2 16l10 5 10-5'
};
function icon(i){return `<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${shapes[i]}"/></svg>`}
function flag(c){return '<svg class="flag" viewBox="0 0 30 20" aria-hidden="true">'+(['CCC','JCCO'].includes(c)?'<path fill="white" d="M0 0h30v20H0z"/><path fill="#e93847" d="M0 0h7v20H0zm23 0h7v20h-7zM15 3l1.6 3.5 1.7-.8-.7 4.1 2-1.6.4 1.3 2-.3-1 2.3.7.5-4.1 2.1.4 1.3-2.6-.3v2.5h-.8v-2.5l-2.6.3.4-1.3L8.3 12l.7-.5-1-2.3 2 .3.4-1.3 2 1.6-.7-4.1 1.7.8z"/>':'<path fill="#25428c" d="M0 0h30v20H0z"/><path stroke="#fff" stroke-width="4" d="M0 0l30 20M0 20 30 0"/><path stroke="#e2364b" stroke-width="1.6" d="M0 0l30 20M0 20 30 0"/><path stroke="#fff" stroke-width="7" d="M15 0v20M0 10h30"/><path stroke="#dc233f" stroke-width="4" d="M15 0v20M0 10h30"/>')+'</svg>'}
const diagrams={ether:`<svg class="formula" role="img" aria-label="Diethyl ether with an open chain and ethylene oxide with a three-membered ring" viewBox="0 0 450 103">
<g stroke="currentColor" stroke-width="2.1" fill="none" stroke-linejoin="round" stroke-linecap="round"><path d="M19 29l46 26 34-20m22 0 34 20 46-26M326 27l-20 35h54l-20-35"/><path opacity=".17" stroke-width="1" d="M229 12v78"/></g>
<g text-anchor="middle"><g fill="#dd495c" font-family="Arial" font-size="21" font-weight="550"><text x="110" y="36">O</text><text x="333" y="24">O</text></g><g fill="var(--muted)" font-size="14"><text x="110" y="91">Diethyl ether</text><text x="333" y="91">Ethylene oxide</text></g></g></svg>`};
const views={bank:'Question Bank',paper:'Past Papers',saved:'Saved',mistakes:'Mistakes'};
const groups={exam:'Competition',topic:'Topic',year:'Year',marking:'Marking',level:'Difficulty',state:'Practice status'};
let historyMap={},bookmarks=[],dark=false;
try{({historyMap={},bookmarks=[],dark=false}=JSON.parse(localStorage.getItem('cq1')||'{}'))}catch{}
try{dark=JSON.parse(localStorage.getItem('cq-theme')??'null')??dark}catch{}
let original=true,view='bank',page=1,paper='',filters={},collapsed=new Set(['level','state','year']),list=[],session=[],idx=0,chosen=-1,mode='',timer;
const perPage=8, letters='ABCDE';
function save(kind,id){
 if(window.cqAccount?.id){
  if(kind)window.cqAccount.record(kind,id);
  else try{localStorage.setItem('cq-theme',JSON.stringify(dark))}catch{}
  return;
 }
 try{localStorage.setItem('cq-theme',JSON.stringify(dark));localStorage.setItem('cq1',JSON.stringify({historyMap,bookmarks,dark}))}catch{toast('Storage unavailable. Progress is temporary.')}}
function theme(){document.documentElement.classList.toggle('dark',dark);$('#theme').innerHTML=icon(dark?'sun':'moon')}
function toast(s){$('#toast').textContent=s;$('#toast').style.display='block';clearTimeout(timer);timer=setTimeout(()=>$('#toast').style.display='none',1900)}
function state(q){return !historyMap[q.id]?'Unattempted':historyMap[q.id].correct?'Correct':'Incorrect'}
function value(q,k){return k==='state'?state(q):k==='level'?levels[q.level-1]:String(q[k])}
function matchView(q){return view==='bank'?!!q.original===original:view==='paper'?!!q.original:view==='saved'?bookmarks.includes(q.id):view==='mistakes'?state(q)==='Incorrect':true}
function toggleFilters(){document.body.classList.toggle('open')}
function sidebar(){
 const fields={exam:Object.keys(competitions),topic:topics,year:[...new Set(bank.map(q=>String(q.year)))].sort().reverse(),marking:['Auto-marked','Self-marked','Paper only'],level:levels,state:['Unattempted','Correct','Incorrect']};
 const fieldsShown=Object.keys(groups).filter(k=>view==='paper'?['exam','year'].includes(k):(k==='level'?view==='bank'&&!original:k==='marking'?view==='bank'&&original:!(view==='mistakes'&&k==='state')));
 $('aside').innerHTML=`<div class="title"><h2>${icon('filter')}Filters</h2><button data-do="reset">Reset</button><button class="mobile" data-do="hide">Done</button></div>`+fieldsShown.map(k=>`<section class="filter"><button class="row" data-do="collapse" data-k="${k}" aria-expanded="${!collapsed.has(k)}">${groups[k]}${icon('down')}</button>
 <div class="options" ${collapsed.has(k)?'hidden':''}>${fields[k].map(t=>{
 const pool=bank.filter(q=>matchView(q)&&value(q,k)===t),n=view==='paper'?new Set(pool.map(q=>q.p)).size:pool.length;
 return `<label class="check"><input type="checkbox" data-key="${k}" value="${t}" ${filters[k]?.includes(t)?'checked':''}>${k==='exam'?flag(t):''}${t}<small>${n}</small></label>`
 }).join('')}</div></section>`).join('');
}
function render(){
 $('nav').innerHTML=Object.keys(views).map(k=>`<button data-do="nav" data-k="${k}" class="${k===view?'active':''}" ${k===view?'aria-current="page"':''}>${icon(k)}${views[k]}</button>`).join('');
 $('h1').textContent=view==='bank'?'Chemistry Question Bank':view==='saved'?'Saved Questions':view==='mistakes'?'My Mistakes':views[view];
 let stats=view==='bank'?['layers',originalCount+' originals','paper',Object.keys(papers).length+' papers','calendar','2000 – 2026']:view==='paper'?['paper',Object.keys(papers).length+' papers','trophy',Object.keys(competitions).length+' competitions','calendar','2000 – 2026']:['layers',bank.filter(matchView).length+' questions','bank',view==='saved'?'Bookmarked for later':'Retry to clear'];
 $('#summary').innerHTML=stats.map((s,i)=>i%2?`<span>${icon(stats[i-1])}${s}</span>`:'').join('');
 $('#random').style.display=view==='paper'?'none':'';
 $('#query').placeholder=view==='paper'?'Search papers by competition or year...':'Search questions, topics, or keywords...';
 $('#sort').parentElement.style.display=view==='paper'?'none':'';
 $('#modes').innerHTML=view==='bank'?`<button data-do="mode" data-k="original" aria-pressed="${original}">Originals <small>${originalCount}</small></button><button data-do="mode" data-k="quick" aria-pressed="${!original}">Quick practice <small>${quickCount}</small></button>`:'';
 const sort=$('#sort');
 if(sort.options)for(const opt of sort.options)if(['easy','hard'].includes(opt.value))opt.hidden=original||view!=='bank';
 sidebar();results();
}
function difficulty(l){return `<span class="level d${l}"><svg viewBox="0 0 16 16" aria-hidden="true">${[1,2,3].map(i=>`<rect x="${5*i-4}" y="${15-4*i}" width="3.5" height="${4*i}" rx="1" fill="currentColor" opacity="${i > l ? 0.23 : 1}"/>`).join('')}</svg>${levels[l-1]}</span>`}
function meta(q,modal=false){
 const isSaved=bookmarks.includes(q.id),s=state(q);
 return `<div class="meta"><div class="tags"><span class="label ${q.exam}">${q.exam}</span>${q.year}${q.exam==='C3L6'?' '+q.session:''}<i></i>Q${q.num}<em></em>${q.topic}<em></em>${q.original?'<span class="marktype">'+q.marking+'</span>':difficulty(q.level)}${!modal&&s!=='Unattempted'?`<span class="status ${s==='Correct'?'good':'bad'}">${s}</span>`:''}</div><button class="icon ${isSaved?'saved':''}" aria-label="${isSaved?'Unsave':'Save'} question" aria-pressed="${isSaved}" data-do="save" data-id="${q.id}">${icon('saved')}</button></div>`
}
function promptHTML(q){return '<p class="question">'+q.question+'</p>'+(diagrams[q.figure]||'')}
function source(q){return `<a href="${q.url}" target="_blank" rel="noopener noreferrer" aria-label="Original paper, ${q.exam} ${q.year} ${q.session}">${icon('external')}<span class="word">Original paper</span></a>`}
function card(q){if(q.original)return originalCard(q);return `<article>${meta(q)}${promptHTML(q)}<div class="actions"><div><button data-do="solution" data-id="${q.id}">${icon('eye')}View solution</button>${source(q)}</div><button class="secondary" data-do="try" data-id="${q.id}">${icon('edit')}${historyMap[q.id]?'Try again':'Attempt'}</button></div></article>`}
function out(url,title){return url?`<a target="_blank" rel="noopener noreferrer" href="${url}">${icon('external')}${title}</a>`:''}
function paperCard(p){
 const [exam,y,s,url,ms]=papers[p],qs=bank.filter(q=>q.p===p&&q.original),doc=archive[p];
 return `<section class="paper"><h3><span class="label ${exam}">${exam}</span>${y} · ${s}</h3><p>${competitions[exam]} · ${qs.length} ${['CCC','JCCO'].includes(exam)?'multiple-choice questions':'multi-part questions'} · ${qs.filter(q=>historyMap[q.id]).length} marked</p>
 <div class="paperdesc">${qs.slice(0,['CCC','JCCO'].includes(exam)?4:9).map(q=>q.question).join(' · ')}${['CCC','JCCO'].includes(exam)?' …':''}</div>
 <div class="actions">${out(url,doc.keyCopy?'PDF · may show answers':'Original paper')}${ms?out(ms,'Mark scheme') :`<small>${exam==='JCCO'?'Independent grading':'Key unavailable'}</small>`}<button class="secondary" data-do="paper" data-k="${p}">Browse questions</button></div>
 <div class="provenance">${originName(url)}${url!==doc.mirror?out(doc.mirror,'Archive copy'):''}</div></section>`
}
function originName(url){return url.includes('rsc.org')?'Royal Society of Chemistry':url.includes('cam.ac.uk')?'University of Cambridge':url.includes('c3l6.com')?'Cambridge Chemistry Challenge':url.includes('pianetachimica')?'PianetaChimica · archive':'Worldwide Chemistry Olympiad Archive'}
function originalCard(q){return `<article class="original">${meta(q)}<h3>${q.question}</h3><p class="subline">${competitions[q.exam]} · Page ${q.page} · ${['CCC','JCCO'].includes(q.exam)?'Multiple choice':'Multi-part question'}</p><div class="actions"><div>${out(q.url,archive[q.p].keyCopy?'PDF · may show answers':'Original PDF')}${q.scheme?out(q.scheme,'Mark scheme'):''}</div><button class="secondary" data-do="try" data-id="${q.id}">${icon('edit')}${historyMap[q.id]?'Review':'Attempt'}</button></div></article>`}
const norm=s=>s.normalize('NFKC').toLowerCase().replace(/[−–]/g,'-').replace(/[()]/g,'');
function results(){
 const term=norm($('#query').value).trim().split(/\s+/);
 const chips=[];
 for(const [k,vs] of Object.entries(filters)) for(const t of vs)chips.push(`<button data-do="remove" data-k="${k}" data-v="${t}">${t}${icon('x')}</button>`);
 if(paper)chips.push(`<button data-do="all">${papers[paper].slice(0,3).join(' ')}${icon('x')}</button>`);
 $('#chips').innerHTML=chips.join('');
 list=bank.filter(q=>{
 if(!matchView(q)||paper&&q.p!==paper||Object.keys(filters).some(k=>filters[k].length&&!filters[k].includes(value(q,k))))return false;
 const hay=norm([q.exam,q.year,q.session,competitions[q.exam],q.exam==='JCCO'?archive[q.p].qs[Number(q.num)-1][2]:'',['Q'+q.num,q.topic,q.question,...q.options,q.why].join(' ')].join(' '));
 return term.every(t=>t==='ccc'||t==='jcco'?q.exam.toLowerCase()===t:hay.includes(t))
 });
 const sort=$('#sort').value;
 if(view==='paper')list=Object.keys(papers).filter(p=>list.some(q=>q.p===p));
 else if(sort==='default'&&paper)list.sort((a,b)=>a.num.localeCompare(b.num,'en',{numeric:true}));
 else if(sort==='default'&&view==='bank'&&original){
 const order=['U26','J2021','L2025','C21','J2023','L25','U25','C2018','L24','C2013'];
 const rank=q=>{const n=order.indexOf(q.p);return n>=0&&q.num===({J2021:'12',J2023:'12'}[q.p]||'1')?n:99};
 list.sort((a,b)=>rank(a)-rank(b));
 }
 else if(sort!=='default')list.sort((a,b)=>({new:b.year-a.year,old:a.year-b.year,easy:a.level-b.level,hard:b.level-a.level})[sort]);
 const n=list.length,total=Math.ceil(n/perPage);
 page=Math.min(Math.max(1,total),page);
 $('#count').textContent=n+(view==='paper'?' paper':' question')+(n===1?'':'s');
 $('#random').disabled=!n;
 const blank=!bank.some(matchView);
 const msg=blank&&view==='saved'?['No saved questions yet','Use the bookmark on a question to save it here.']:blank&&view==='mistakes'?['No mistakes to review','Incorrect attempts appear here until you answer them correctly.']:['No matches','Try another keyword or clear your filters.'];
 $('#cards').innerHTML=n?list.slice((page-1)*perPage,page*perPage).map(view==='paper'?paperCard:card).join(''):`<div class="empty"><h3>${msg[0]}</h3><p>${msg[1]}</p><button class="secondary" data-do="${blank?'home':'reset'}">${blank?'Browse questions':'Clear filters'}</button></div>`;
 const pg=(t,i)=>`<button data-do="page" data-k="${i}" class="${i===page?'active':''}" ${i<1||i>total?'disabled':''}>${t}</button>`;
 $('#pages').innerHTML=total>1?pg('Prev',page-1)+Array.from({length:total},(_,i)=>i+1).filter(i=>i>=Math.max(1,Math.min(page-2,total-4))&&i<Math.max(1,Math.min(page-2,total-4))+5).map(i=>pg(i,i)).join('')+pg('Next',page+1):'';
}
function reset(){filters={};paper='';page=1;$('#query').value='';$('#sort').value='default'}
function navigate(k){view=k;if(k==='bank')original=true;reset();render();window.scrollTo(0,0)}
function openPractice(id,how){
 trailIndex=null;
 session=list.slice();idx=session.findIndex(q=>q.id===id);
 if(how==='random'){for(let j=session.length-1;j>0;j--){const r=Math.floor(Math.random()*(j+1));[session[j],session[r]]=[session[r],session[j]]}idx=0}
 keyOpen=false;mode=how==='solution'?'solution':'try';chosen=-1;questionDialog()
}
const closeBtn='<button class="icon" data-do="close" aria-label="Close">'+icon('x')+'</button>';
function show(html){$('#inside').innerHTML=html;window.cqAccount?.updateStatus();if(!$('dialog').open)$('dialog').showModal();$('dialog').scrollTop=0}
function questionDialog(){
 if(session[idx]?.original){originalDialog();return} $('dialog').className='';
 const q=session[idx],done=mode!=='try',right=chosen===q.answer;
 const label=mode==='solution'?'Worked solution':right?'Correct':'Incorrect';
 show(`${trailHeader()}<div class="box">${meta(q,true)}${closeBtn}</div>${promptHTML(q)}${done?'':guide(q)}
 ${q.options.map((o,i)=>`<button data-do="pick" data-k="${i}" class="choice ${done?i===q.answer?'correct':i===chosen?'wrong':'':chosen===i?'selected':''}" ${done?'disabled':''} aria-pressed="${i===chosen}"><span class="letter">${letters[i]}</span>${o}</button>`).join('')}
 ${done?`<div class="explanation" role="status"><strong class="${mode==='graded'&&!right?'miss':''}">${label} · Answer ${letters[q.answer]}</strong>${q.why}</div>`:''}
 <div class="note">Adapted from ${q.exam} ${q.year}, ${q.session}, Q${q.num}. ${mode==='solution'?'Viewing a solution does not count as an attempt.':mode==='try'?'Choose one answer.':window.cqAccount?.id?'<span data-sync>Saving…</span>':'Recorded in this browser.'}</div>
 <div class="bottom"><a href="${q.url}" target="_blank" rel="noopener noreferrer">${icon('external')}Original paper</a>
 ${done?`<button class="light" data-do="retry">Retry</button><button class="primary" data-do="${idx+1<session.length?'next':trailIndex!==null?'finishpath':'close'}">${idx+1<session.length?'Next question':'Finish'}</button>`:`<button class="primary" data-do="check" ${chosen<0?'disabled':''}>Check answer</button>`}</div>`)
}
function progress(){
 $('dialog').className='';
 const attempted=bank.filter(q=>historyMap[q.id]),n=attempted.length,c=attempted.filter(q=>historyMap[q.id].correct).length;
 show(`<div class="box"><h2>My progress</h2>${closeBtn}</div><div class="stats"><div><strong>${n}</strong>Attempted</div><div><strong>${c}</strong>Correct</div><div><strong>${n?Math.round(100*c/n)+'%':'—'}</strong>Accuracy</div></div><p>Based on your latest marks, including self-assessment. Originals and quick practice are tracked separately. </p>${window.cqAccount?.panel()||'<p>Progress and bookmarks are stored in this browser.</p>'}${Object.keys(competitions).map(exam=>{const all=bank.filter(q=>q.exam===exam).length,x=attempted.filter(q=>q.exam===exam).length;return `<div class="box">${exam}<b>${x} / ${all}</b></div><progress value="${x}" max="${all}"></progress>`}).join('')}`)
}
document.addEventListener('click',e=>{
 const el=e.target.closest('[data-do]');if(!el)return;
 const {do:act,k,id,v}=el.dataset;
 switch(act){
 case 'lab':openLab(k);break;
 case 'backlab':$('#lab').close();break;
 case 'paths':pathMenu();break;
 case 'path':startPath(k);break;
 case 'finishpath':finishPath();break;
 case 'concept':concept(el,k);break;
 case 'practiceCopy':{
  const q=session[idx],a=bank.find(t=>t.id===q.p+'-'+q.num);
  if(a){session=[a];idx=0;mode='try';chosen=-1;keyOpen=false;questionDialog()}break}
 case 'reveal':{const viewer=$('#sourceFrame');viewer.hidden=false;viewer.src=viewer.dataset.src;$('#sourceGuard').hidden=true;break}
 case 'mode':{const prev=original;original=k==='original';if(original!==prev){page=1;delete filters.marking;delete filters.level;$('#sort').value='default';if(paper&&!bank.some(q=>q.p===paper&&!!q.original===original))paper='';render()}break}
 case 'key':keyOpen=!keyOpen;originalDialog();break;
 case 'rate':{const q=session[idx];if(!q.original||q.answer>=0||!q.scheme||!keyOpen)return;historyMap[q.id]={correct:k==='yes',self:true};save('answer',q.id);render();mode='graded';originalDialog();break}
 case 'letter':{chosen=+k;const q=session[idx];if(mode!=='try')break;saveDraft(q,{choice:chosen});document.querySelectorAll('.letterpick').forEach((b,i)=>b.setAttribute('aria-pressed',i===chosen));const b=$('[data-do="check"]');if(b)b.disabled=false;break}
 case 'home':navigate('bank');break;
 case 'nav':navigate(k);break;
 case 'filters':case 'hide':toggleFilters();break;
 case 'theme':dark=!dark;theme();save();break;
 case 'progress':progress();break;
 case 'account':case 'signup':case 'signin':case 'claim':case 'logout':case 'sync':case 'importGuest':window.cqAccount?.action(act);break;
 case 'close':$('dialog').close();break;
 case 'collapse':collapsed.has(k)?collapsed.delete(k):collapsed.add(k);el.setAttribute('aria-expanded',!collapsed.has(k));el.nextElementSibling.hidden=collapsed.has(k);break;
 case 'reset':reset();render();break;
 case 'remove':filters[k]=filters[k].filter(t=>t!==v);page=1;sidebar();results();break;
 case 'all':paper='';page=1;results();break;
 case 'page':page=+k;results();$('.controls').scrollIntoView({block:'start'});break;
 case 'paper':reset();view='bank';original=true;paper=k;render();window.scrollTo(0,0);break;
 case 'save':{
 const adding=!bookmarks.includes(id);
 bookmarks=adding?[...bookmarks,id]:bookmarks.filter(t=>t!==id);save('bookmark',id);render();
 if($('dialog').open)$('#inside .meta').outerHTML=meta(session[idx],true);
 else toast(adding?'Question saved':'Bookmark removed');break}
 case 'solution':case 'try':case 'random':openPractice(id,act);break;
 case 'pick':chosen=+k;document.querySelectorAll('.choice').forEach((b,i)=>{b.classList.toggle('selected',chosen===i);b.setAttribute('aria-pressed',chosen===i)});$('[data-do="check"]').disabled=false;break;
 case 'check':{if(mode!=='try'||chosen<0)return;const q=session[idx];if(q.answer<0)return; historyMap[q.id]={correct:chosen===q.answer,pick:chosen};mode='graded';save('answer',q.id);render();questionDialog();break}
 case 'next':keyOpen=false;idx++;chosen=-1;mode='try';questionDialog();break;
 case 'retry':keyOpen=false;if(session[idx].original)saveDraft(session[idx],{choice:-1});chosen=-1;mode='try';questionDialog();break;
 }
});
$('aside').onchange=e=>{const {value:v,checked,dataset:{key:k}}=e.target;filters[k]??=[];filters[k]=checked?[...filters[k],v]:filters[k].filter(x=>x!==v);page=1;results()};
$('#query').oninput=$('#sort').onchange=()=>{page=1;results()};
$('dialog').onclick=e=>{if(e.target===$('dialog'))$('dialog').close()};
$('dialog').onclose=()=>{trailIndex=null;$('#inside').innerHTML='';$('dialog').className='';};
document.onkeydown=e=>{if($('dialog').open||$('#lab').open)return;if(e.key==='Escape')document.body.classList.remove('open');if(e.key==='/'&&document.activeElement!==$('#query')&&!e.metaKey&&!e.ctrlKey){e.preventDefault();$('#query').focus()}};
document.querySelectorAll('[data-i]').forEach(el=>el.innerHTML=icon(el.dataset.i));theme();render();

let keyOpen=false;
let drafts={};
function draftKey(q){return 'cq-work-'+(window.cqAccount?.id?window.cqAccount.id+':':'')+q.id}
function draft(q){
 if(!drafts[q.id]){
  try{drafts[q.id]=JSON.parse(localStorage.getItem(draftKey(q))||'{}')}catch{drafts[q.id]={}}
 }
 return drafts[q.id]
}
function saveDraft(q,update){
 Object.assign(draft(q),update);
 try{localStorage.setItem(draftKey(q),JSON.stringify(draft(q)))}catch{}
}
function originalDialog(){
 const q=session[idx], doc=archive[q.p], graded=mode==='graded', rec=historyMap[q.id];
 const auto=q.answer>=0, markable=!!q.scheme,choice=!!q.options.length;
 if(chosen===-1&&choice)chosen=draft(q).choice??-1;
 const link=keyOpen?q.scheme:q.url;
 const alternate=keyOpen?doc.markMirror:doc.mirror+'#page='+q.page;
 // RSC downloads reject cross-site frames. Keep the publisher link above the archive viewer.
 const source=link.startsWith('https://edu.rsc.org/')&&alternate?alternate:link;
 const guard=doc.keyCopy&&mode==='try';
 const preview=source+(source.includes('#')?'&':'#')+'pagemode=none';
 const pick=choice?`<div class="answerbar">${q.options.map((o,i)=>`<button class="letterpick ${graded&&auto&&q.answer===i?'good':''}" data-do="letter" data-k="${i}" aria-pressed="${i===chosen}" ${graded||keyOpen?'disabled':''}>${o}</button>`).join('')}</div>`:'';
 const score=graded?`<div class="feedback ${rec.correct?'good':'bad'}">${rec.correct?'Correct':'Incorrect'}${auto?' · Answer '+letters[q.answer]:' · Self-assessed'}</div>`:'';
 const footer=graded?`<button class="light" data-do="retry">Retry</button>`:auto?`<button class="primary" data-do="check" ${chosen<0?'disabled':''}>Check answer</button>`:keyOpen?`<button class="light" data-do="rate" data-k="no">Needs review</button><button class="primary" data-do="rate" data-k="yes">Correct</button>`:'';
 const n=idx+1<session.length;
 $('dialog').className='reader';
 show(`<div class="box">${meta(q,true)}${closeBtn}</div>
 <div class="readgrid"><section><div class="toolbar">${out(link,keyOpen?'Open mark scheme':'Open page '+q.page)}${alternate&&alternate!==link?out(alternate,'Archive copy'):''}</div>
 ${guard?`<div id="sourceGuard"><span class="label JCCO">JCCO · ${q.year} · Q${q.num}</span><h3>Try it before seeing the key</h3><p>This archive copy may highlight the answers. Practise the same skill with a separate question, or open the original here.</p><button class="primary" data-do="practiceCopy">Try related practice</button><button class="light" data-do="reveal">Show original PDF</button></div>`:''}
 <iframe id="sourceFrame" title="${q.exam} ${q.year} ${keyOpen?'mark scheme':'paper'}" referrerpolicy="no-referrer" ${guard?'hidden data-src':'src'}="${preview}"></iframe>
 <small class="provenance">${originName(source)} · If the PDF does not display, open it above.</small></section>
 <section class="work"><h3>${q.question}</h3><p>${keyOpen?'Find Q'+q.num+' in the mark scheme. Compare your work below.':'Use Q'+q.num+' on page '+q.page+' of the original paper.'}</p>
 ${!graded&&!keyOpen?guide(q):''}${pick}${score}${graded&&q.why?`<div class="reason"><b>ChemQuest explanation</b><p>${q.why}</p></div>`:''}<label for="workpad">Your working</label><textarea id="workpad" placeholder="Add notes or calculations…" rows="5"></textarea>
 <small>Notes stay in this browser.${graded&&window.cqAccount?.id?' <span data-sync>Saving…</span>':''}</small>
 ${markable?`<button class="light keybutton" data-do="key">${icon('paper')}${keyOpen?'Back to paper':'View mark scheme'}</button>`:auto?'<p>Independently solved by ChemQuest.</p>':'<p>No verified key for this question. Responses are saved without a grade.</p>'}
 <div class="grading">${footer}</div>
 <button class="nextbtn" data-do="${n?'next':'close'}">${n?'Next question':'Finish'}</button></section></div>`);
 const pad=$('#workpad');pad.value=draft(q).working||'';pad.oninput=()=>saveDraft(q,{working:pad.value})
}

