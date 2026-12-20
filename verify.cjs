const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm')
const listeners={},els={},storage={}
function element(k){return els[k]??={parentElement:{style:{}},value:k==='#sort'?'default':'',style:{},classList:{toggle(){},remove(){}},setAttribute(){},scrollIntoView(){},showModal(){this.open=true},close(){this.open=false}}}
const doc={querySelector:element,querySelectorAll:()=>[],body:element('body'),documentElement:element('html'),addEventListener:(ev,cb)=>listeners[ev]=cb};
const ctx=vm.createContext({document:doc,window:{scrollTo(){}},localStorage:{getItem:k=>storage[k],setItem:(k,v)=>storage[k]=v},console,setTimeout(){},clearTimeout(){},assert})
function run(s){return vm.runInContext(s,ctx)}
for(const name of ['archive','jcco','bank','learn','app'])run(fs.readFileSync(''+name+'.js','utf8'))
const click=(action,data={})=>listeners.click({target:{closest:()=>({dataset:{do:action,...data}})}})
run(`
assert.equal(bank.length,new Set(bank.map(q=>q.id)).size)
for(const q of bank){
 if(q.original){
  assert(q.topic&&q.question&&q.url.includes('#page=')&&q.page>0&&q.marking);
  assert.equal(q.marking==='Auto-marked',q.answer>=0);
  assert(q.answer<0||q.options[q.answer]&&(q.scheme||q.why));
  assert(originalCard(q).includes('Q'+q.num));continue
 }
 assert(q.topic&&q.options[q.answer]&&q.why&&q.question&&q.url.startsWith('https://')&&q.level>0&&q.level<4,q.id);
 assert.equal(new Set(q.options).size,q.options.length);
 assert(card(q).includes(q.num))
}
console.log('Questions:',bank.length,Object.fromEntries(Object.keys(papers).map(k=>[k,bank.filter(q=>q.p===k).length])))
console.log('By competition',Object.fromEntries(Object.keys(competitions).map(k=>[k,bank.filter(q=>q.exam===k).length])))
assert.equal(list.length,originalCount);
assert.equal(originalCount,719);assert.equal(quickCount,180)
console.log('Original, auto, self, no key, quick',originalCount,...['Auto-marked','Self-marked','Paper only'].map(t=>bank.filter(q=>q.marking===t).length),quickCount)
for(const p of Object.values(archive)){assert(p.paper.startsWith('https://'));assert(!p.answers||p.answers.length===p.qs.length);assert(!p.ms||p.ms.startsWith('https://'))}
`)
click('random');assert(element('dialog').open);click('close')
for(const {id,answer,scheme} of run('bank.filter(q=>q.original)')){
 click('try',{id});assert(element('#inside').innerHTML.includes('iframe'),id)
 assert(!element('#inside').innerHTML.includes('src="https://edu.rsc.org/'),id)
 if(answer>=0){click('letter',{k:String(answer)});click('check');assert(element('#inside').innerHTML.includes('Correct · Answer'),id)}
 else if(scheme){click('key');assert(!element('#inside').innerHTML.includes('src="https://edu.rsc.org/'),id);click('rate',{k:'yes'});assert(element('#inside').innerHTML.includes('Self-assessed'),id)}
 else assert(element('#inside').innerHTML.includes('without a grade'))
 click('close')
}
click('mode',{k:'quick'});
for(const {id,answer} of run('bank.filter(q=>!q.original)')){
 click('try',{id});click('pick',{k:String((answer+1)%3)});click('check');assert(element('#inside').innerHTML.includes('Incorrect · Answer'),id);click('retry');click('pick',{k:String(answer)});click('check');assert(element('#inside').innerHTML.includes('Correct · Answer'),id);click('close')
}
click('save',{id:run('bank[0].id')});click('nav',{k:'saved'});assert.equal(run('list.length'),1);click('try',{id:run('list[0].id')});click('pick',{k:'1'});click('check');click('close');click('nav',{k:'mistakes'});assert.equal(run('list.length'),1);
click('try',{id:run('list[0].id')});click('pick',{k:'0'});click('check');click('close');assert.equal(run('list.length'),0)
click('nav',{k:'paper'});assert.equal(run('list.length'),65);click('paper',{k:'L24'});assert(run("list.every(q=>q.p==='L24')"));click('reset');click('mode',{k:'quick'});
element('aside').onchange({target:{value:'CCC',checked:true,dataset:{key:'exam'}}});assert(run("list.length>0&&list.every(q=>q.exam==='CCC')"))
element('#query').value='methylamine';element('#query').oninput();assert.equal(run('list.length'),1);click('reset');click('page',{k:'2'});click('theme');click('progress');click('close');
console.log('PASS: bank, grading, retry, mistakes, saved, paper, filtering, search, page, theme, progress.')
run(`
assert.equal(Object.keys(competitions).length,4)
const juniors=bank.filter(q=>q.exam==='JCCO'&&q.original);
assert.equal(juniors.length,125);assert.equal(juniors.filter(q=>q.answer>=0).length,115);
for(const j of juniors){
 assert(j.page<={2019:4,2020:17,2021:8,2022:4,2023:4}[j.year]);
 assert(j.page>=1 && juniorHelp[j.p+'-'+j.num].hint);
 assert(j.options.length===(j.id==='src-J2020-2'?4:5));
 if(archive[j.p].keyCopy)assert(bank.some(a=>a.id===j.p+'-'+j.num));
}
for(const q of bank) {
 const g=getGuide(q);assert(labs[g.lab]&&g.first&&g.second&&g.ask&&g.reason&&[0,1].includes(g.correct));
}
`)
click('nav',{k:'bank'})
for(const exam of ['JCCO','CCC']){
 element('#query').value=exam;element('#query').oninput()
 assert.equal(run('list.length'),exam==='JCCO'?125:400)
}
click('reset');click('try',{id:'src-J2023-12'})
assert(element('#inside').innerHTML.includes('hidden data-src'))
click('practiceCopy');assert.equal(run('session[idx].id'),'J2023-12');click('close')
for(let n=0;n<run('paths.length');n++){
 click('paths');click('path',{k:String(n)})
 assert(element('#inside').innerHTML.includes('class="trailhead"'))
 assert(run('session.every(q=>q.exam==="JCCO"&&!q.original)'))
 click('pick',{k:'0'});click('lab',{k:'shape'});assert(element('#lab').open);click('backlab');assert.equal(run('chosen'),0)
 click('close')
}
console.log('PASS: JCCO, six lessons, source guard, Elementable and question state.')
