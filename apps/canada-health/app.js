import {initialLanguage, applyLanguage} from './language.js';
import {text,escapeHTML as esc,readStore,toggle,eventDate,filterItems,isOpen,cityClock,calendar,safeOfficial,stepForProvince,progress,nextStep,doctorPhrases,doctorPhraseHTML} from './model.js';
const $=s=>document.querySelector(s),root=$('#app');
let content,strings,storage;try{storage=localStorage}catch{storage={getItem:()=>null,setItem:()=>{throw Error('Storage unavailable')}}}
let type='',prefix='',lang='ru',screen='',selected='',favorites=[],province='ON',checked={},question='emergency',result='',confirmReset=false,storeFailed=false;
let filters={city:'',kind:'',when:'',search:'',language:'',open:false};
const tr=v=>text(v,lang),t=k=>tr(strings[k]),city=id=>content.cities.find(c=>c.id===id),prov=()=>content.provinces.find(p=>p.id===province),kind=id=>content.kinds.find(k=>k.id===id);
const icons={list:'M4 5h16M4 12h16M4 19h16',favorites:'m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2L12 17.3l-5.6 2.9 1.1-6.2L3 9.6l6.2-.9Z',concert:'M9 18V5l11-2v13M9 8l11-2M9 18c0 2-6 3-6 0s6-3 6 0Zm11-2c0 2-6 3-6 0s6-3 6 0Z',theatre:'M3 5q9 5 18 0v7q-1 8-9 10Q4 20 3 12ZM6 10l3 1m6 0 3-1M8 16q4 4 8 0',art:'M5 3h14v18H5ZM5 16l5-6 4 5 2-2 3 5M14 7h1',kids:'M5 13h14v8H5ZM3 8h18v5H3Zm9 0v13M12 8C1 8 6-2 12 8Zm0 0c11 0 6-10 0 0Z',legal:'M12 3v18M6 21h12M4 7h16M5 7l-3 7h6Zm14 0-3 7h6Z',home:'m3 11 9-8 9 8M5 9v12h14V9M10 21v-7h4v7',learning:'M3 4q5-2 9 1 4-3 9-1v15q-5-2-9 1-4-3-9-1Zm9 1v15',finance:'M5 3h14v18H5ZM8 7h8M8 11h2m4 0h2m-8 4h2m4 0h2m-8 4h2m4 0h2',wellness:'M12 21C-8 8 6-1 12 7c6-8 20 1 0 14Z',auto:'m4 8 2-5h12l2 5M3 8h18v9H3ZM6 17v4m12-4v4M6 12h1m10 0h1',checklist:'M4 3h16v18H4Zm4 5 1 1 2-2m2 1h3M8 14l1 1 2-2m2 1h3',progress:'M4 20h16M7 16v-4m5 4V8m5 8V4',guide:'M12 3v18M3 12h18',contacts:'M5 3h4l2 5-3 2q2 4 6 6l2-3 5 2v4q0 3-4 2Q3 18 3 7q-1-4 2-4Z',phrases:'M3 3h18v13H9l-6 5Zm4 5h10M7 12h6'};
const icon=(id,cls='')=>`<svg aria-hidden="true" class="${cls}" viewBox="0 0 24 24"><path d="${icons[id]||icons.list}"/></svg>`;
const colors={concert:['#e8e4f5','#6a4786'],theatre:['#fae2df','#a14e4e'],art:['#dfeee9','#377568'],kids:['#fff0d6','#9b6b26'],legal:['#e7eafa','#5266a1'],home:['#e4f1ed','#397661'],learning:['#fff0d9','#946b2a'],finance:['#e2edf8','#386a94'],wellness:['#f5e5ed','#9b567a'],auto:['#e4e9ef','#53687d']};
const art=item=>{const [bg,fg]=colors[item.art]||['#e3edf6','#386a94'];const n=Number(item.id.slice(1));return `<div class="art" style="--tint:${bg};--accent:${fg}"><svg class="scene" viewBox="0 0 360 130" preserveAspectRatio="none" aria-hidden="true"><circle cx="${45+n*23}" cy="${25+(n%3)*15}" r="${16+n*2}" fill="currentColor" opacity=".12"/><path d="M0 ${100-n*3} Q ${65+n*4} ${30+n*2} 180 110 T360 ${50+n*4} V130H0Z" fill="currentColor" opacity=".07"/><path d="M${20+n*7} 110v-35h30v35m${200-n*9} 0v-48h20v48" opacity=".17"/></svg>${icon(item.art)}</div>`};
function save(key,value){try{storage.setItem(prefix+key,JSON.stringify(value))}catch{storeFailed=true;$('#status').textContent=t('storage')}}
function official(url,label=t('official')){return safeOfficial(url)?`<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(label)}</a>`:''}
const opts=(items,current,all=true)=>`${all?`<option value="">${t('all')}</option>`:''}${items.map(x=>`<option value="${esc(x.id)}" ${current===x.id?'selected':''}>${esc(tr(x.name))}</option>`).join('')}`;
const select=(key,label,options)=>`<label><span>${t(label)}</span><select id="${key}" data-filter="${key}">${options}</select></label>`;
const tabs=()=>type==='newcomer'?['checklist','progress']:type==='health'?['guide','contacts','phrases']:['list','favorites'];
function header(){
 applyLanguage(lang);document.title=tr(content.title)+' · Canada One';$('#app-title').textContent=tr(content.title);$('#demo').textContent=t('demo');
 for(const l of ['ru','en'])$('#'+l).setAttribute('aria-pressed',String(l===lang));
 $('#nav').innerHTML=tabs().map(s=>`<button data-screen="${s}" ${screen===s||(!tabs().includes(screen)&&s===tabs()[0])?'aria-current="page"':''}>${icon(s)}${t(s)}</button>`).join('');
 $('#notice').textContent=(['events','directory'].includes(type)?t('fiction'):t('reference'))+' '+t('local');
 $('#safety').innerHTML=type==='health'?`<p class="warning">${t('disclaimer')}</p>`:'';
 $('#status').textContent=storeFailed?t('storage'):'';offline();
}
function hero(){return `<section class="hero"><div><div class="eyebrow">CANADA ONE · ${t('demo')}</div><h1>${esc(tr(content.heading))}</h1><p>${esc(tr(content.intro))}</p></div>${icon(type==='events'?'concert':type==='directory'?'home':type==='newcomer'?'checklist':'guide','big-icon')}</section>`}
function favoriteButton(id){const active=favorites.includes(id);return `<button data-save="${id}" aria-pressed="${active}">${icon('favorites')}${t(active?'unsave':'save')}</button>`}
function eventMeta(item){const d=eventDate(item);return `${new Intl.DateTimeFormat(lang==='ru'?'ru-CA':'en-CA',{day:'numeric',month:'long'}).format(d)} · ${item.time}`}
function money(value){return value===0?t('free'):new Intl.NumberFormat(lang==='ru'?'ru-CA':'en-CA',{style:'currency',currency:'CAD',maximumFractionDigits:0}).format(value)}
function businessState(item){const c=city(item.city),open=isOpen(item,c.timezone);return `<b class="${open?'':'closed'}">${t(open?'open':'closed')}</b><span>${esc(tr(c.name))} · ${cityClock(c.timezone).time}</span>`}
function card(item){return `<article class="card">${art(item)}<div class="card-body"><span class="pill">${esc(tr(kind(item.kind).name))}</span><h2>${esc(tr(item.title))}</h2><div class="meta">${type==='events'?`${esc(tr(city(item.city).name))} · ${eventMeta(item)}`:businessState(item)}</div><p>${esc(tr(item.description))}</p>${type==='events'?`<strong>${money(item.price)}</strong><small>${esc(tr(item.venue))}</small>`:`<small>${item.languages.join(' · ')}</small>`}<div class="actions"><button class="primary" data-detail="${item.id}">${t('details')}</button>${favoriteButton(item.id)}</div></div></article>`}
function listFilters(){return `<div class="filters">${type==='directory'?`<label><span>${t('search')}</span><input id="search" type="search" maxlength="100" value="${esc(filters.search)}" placeholder="${lang==='ru'?'Например, ремонт':'Try repairs'}"></label>`:''}${select('city','city',opts(content.cities,filters.city))}${select('kind','kind',opts(content.kinds,filters.kind))}${type==='events'?select('when','when',`<option value="">${t('all')}</option>${['today','weekend','month'].map(k=>`<option value="${k}" ${filters.when===k?'selected':''}>${t(k)}</option>`).join('')}`):`${select('language','languages',`<option value="">${t('all')}</option>${['RU','UK','EN'].map(k=>`<option ${filters.language===k?'selected':''}>${k}</option>`).join('')}`)}<label class="check-label"><input id="open" type="checkbox" ${filters.open?'checked':''}>${t('open')}</label>`}<button data-reset>${t('reset')}</button></div>`}
function renderResults(){
 const source=screen==='favorites'?content.items.filter(x=>favorites.includes(x.id)):content.items;
 const rows=filterItems(source,filters,{cities:content.cities,type});
 $('#results').innerHTML=`<div class="heading"><h2>${t(screen==='favorites'?'favorites':'list')}</h2><span class="count" role="status">${t('found')}: ${rows.length}</span></div>${rows.length?`<div class="grid">${rows.map(card).join('')}</div>`:`<p class="empty">${t(screen==='favorites'&&!source.length?'emptyFav':'empty')}</p>`}`;
}
function list(){root.innerHTML=(screen==='list'?hero():'')+listFilters()+`<p class="note">${t(type==='events'?'dateNote':'hourNote')}</p><div id="results"></div>`;renderResults()}
function detail(){const item=content.items.find(x=>x.id===selected);if(!item){screen='list';return render()}
 const c=city(item.city);
 const hours=type==='directory'?`<div class="hours"><h2>${t('hours')}</h2>${[1,2,3,4,5,6,0].map(day=>`<div><span>${new Intl.DateTimeFormat(lang==='ru'?'ru':'en',{weekday:'long',timeZone:'UTC'}).format(new Date(Date.UTC(2026,0,4+day)))}</span><strong>${item.hours[day]?.join('–')||(lang==='ru'?'Выходной':'Closed')}</strong></div>`).join('')}<p class="note">${t('hourNote')}</p></div>`:'';
 root.innerHTML=`<button data-screen="${tabs()[0]}">← ${t('back')}</button><section class="detail"><div>${art(item)}<h1>${esc(tr(item.title))}</h1><p class="note">${esc(tr(item.description))}</p></div><div class="panel"><span class="pill">${esc(tr(kind(item.kind).name))}</span><dl><dt>${t('city')}</dt><dd>${esc(tr(c.name))}</dd>${type==='events'?`<dt>${t('when')}</dt><dd>${eventMeta(item)}</dd><dt>${t('venue')}</dt><dd>${esc(tr(item.venue))}</dd><dt>${t('price')}</dt><dd>${money(item.price)}</dd>`:`<dt>${t('phone')}</dt><dd><a href="tel:${item.phone.replace(/[^+\d]/g,'')}">${esc(item.phone)}</a></dd><dt>${t('languages')}</dt><dd>${item.languages.join(' · ')}</dd>`}<dt>${t('address')}</dt><dd>${esc(tr(item.address))}</dd></dl>${type==='directory'?`<div class="meta">${businessState(item)}</div>`:''}<div class="actions">${favoriteButton(item.id)}${type==='events'?`<button class="primary" data-calendar="${item.id}">${t('calendar')}</button>`:''}</div>${hours}<p class="note">${t('fiction')}</p></div></section>`;
}
const stageNames={day:{ru:'Первый день',en:'First day'},week:{ru:'Первая неделя',en:'First week'},month:{ru:'Первый месяц',en:'First month'},quarter:{ru:'Первые 3 месяца',en:'First 3 months'}};
function provinceControl(){return `<div class="filters">${select('province','province',opts(content.provinces,province,false))}<small>${type==='health'?'ON · BC · AB · QC':t('local')}</small></div>`}
function getChecked(){return Array.isArray(checked[province])?checked[province]:[]}
function stepView(item){const x=stepForProvince(item,prov()),done=getChecked().includes(x.id);return `<article class="step"><div class="step-body"><label class="${done?'complete':''}"><input type="checkbox" data-step="${x.id}" ${done?'checked':''}>${esc(tr(x.title))}</label><p>${esc(tr(x.description))}</p><small>${t('where')}: </small>${official(x.url)}</div></article>`}
function newcomer(){const state=progress(content.items,getChecked());root.innerHTML=(screen==='checklist'?hero():`<h1>${t('progress')}</h1>`)+provinceControl()+`<p class="note">${t('stagesNote')}</p><section class="panel"><h2>${t('done')}: ${state.done} / ${state.total}</h2><progress class="progressbar" value="${state.done}" max="${state.total}" aria-label="${t('progress')}"></progress><p class="note">${t('network')}</p></section>`+(screen==='progress'?`<div class="progress-grid">${Object.entries(stageNames).map(([id,name])=>{const list=content.items.filter(x=>x.stage===id),p=progress(list,getChecked());return `<article><h2>${tr(name)}</h2><strong>${p.done} / ${p.total}</strong><small>${t('done')}</small></article>`}).join('')}</div><button data-screen="checklist" class="primary">${t('checklist')}</button><div class="heading"><button data-reset-progress>${t('resetProgress')}</button></div>${confirmReset?`<div class="confirm"><p>${t('resetProgress')}?</p><div class="actions"><button class="primary" data-confirm-reset>${t('confirm')}</button><button data-cancel>${t('cancel')}</button></div></div>`:''}`:Object.entries(stageNames).map(([id,name])=>`<section class="stage"><h2>${tr(name)}</h2><div class="steps">${content.items.filter(x=>x.stage===id).map(stepView).join('')}</div></section>`).join(''))}
function contacts(){return `<h1>${t('contacts')}</h1><p class="note">${t('reference')}</p><div class="contact-grid"><article class="contact"><h2>${lang==='ru'?'Экстренная помощь в Канаде':'Emergency help in Canada'}</h2><a class="phone" href="tel:911">911</a><p>${t('disclaimer')}</p>${official(content.provinces.find(p=>p.id==='QC').helpURL)}</article>${content.provinces.map(p=>`<article class="contact"><h2>${esc(tr(p.name))}</h2><a class="phone" href="tel:811">811</a><p>${esc(tr(p.option))}</p>${official(p.helpURL)}</article>`).join('')}</div><p class="note">${t('network')}</p>`}
let phraseIds=[];
function phraseScreen(){
 const phrases=content.health.phrases;
 const chosen=doctorPhrases(phrases,phraseIds);
 if(selected==='card' && chosen.length){
  root.innerHTML=`<section id="doctor-card">
   <div class="heading"><h1>${t('doctorCard')}</h1>
   <div class="actions"><button data-screen="phrases">← ${t('editPhrases')}</button>
   <button class="primary" data-print-card>${t('printCard')}</button></div></div>
   ${chosen.map(({ru,en})=>`<article class="pair"><p lang="ru">${doctorPhraseHTML(ru)}</p><p lang="en">${doctorPhraseHTML(en)}</p></article>`).join('')}
  </section>`;
  return;
 }
 selected='';
 root.innerHTML=`<h1>${t('phrases')}</h1><p class="note">${t('phraseHint')}</p>
  <div class="contact-grid">${phrases.map(p=>`<label class="phrase">
   <input type="checkbox" data-phrase="${esc(p.id)}" ${phraseIds.includes(p.id)?'checked':''}>
   <span><strong>${esc(tr(p.title))}</strong>${esc(p[lang])}</span>
  </label>`).join('')}</div>
  <div class="phrase-tools">
   <span role="status" id="phrase-count"></span>
   <button data-clear-phrases>${t('clearPhrases')}</button>
   <button class="primary" data-show-doctor>${t('showDoctor')}</button>
  </div>`;
 updatePhraseTools();
}
function updatePhraseTools(){
 $('#phrase-count').textContent=t('chosen')+' · '+phraseIds.length;
 $('[data-show-doctor]').disabled=$('[data-clear-phrases]').disabled=!phraseIds.length;
}
function health(){
 if(screen==='contacts'){root.innerHTML=contacts();return}
 if(screen==='phrases')return phraseScreen();
 let body='';if(result){const r=content.health.results[result];body=`<section class="panel question result"><h2>${esc(tr(r.title))}</h2><p>${esc(tr(r.text))}</p>${r.phone?`<a class="phone" href="tel:${r.phone}">${r.phone}</a>`:''}${result==='telehealth'?`<p>${esc(tr(prov().name))} · ${esc(tr(prov().option))}</p>`:''}<p>${official(result==='emergency'?content.provinces.find(p=>p.id==='QC').helpURL:prov().helpURL)}</p><p class="note">${t('disclaimer')}</p><div class="actions"><button data-restart>${t('restart')}</button><button data-screen="phrases">${t('phrases')}</button></div></section>`}else{const q=content.health.questions.find(x=>x.id===question);body=`<section class="panel question"><h2>${esc(tr(q.title))}</h2><p class="muted">${esc(tr(q.hint))}</p><div class="choices">${q.answers.map((a,i)=>`<button data-answer="${i}">${esc(tr(a.label))} →</button>`).join('')}</div>${question!=='emergency'?`<p><button data-restart>${t('restart')}</button></p>`:''}</section>`}
 root.innerHTML=hero()+provinceControl()+body+`<p class="note">${t('network')}</p>`;
}
function render(){header();if(type==='newcomer')newcomer();else if(type==='health')health();else if(screen==='detail')detail();else list()}
function navigate(s,id=''){if(![...tabs(),'detail'].includes(s))s=tabs()[0];screen=s;selected=id;confirmReset=false;if(s==='guide'){question='emergency';result=''}history.replaceState(null,'','#'+s+(id?'/'+encodeURIComponent(id):''));render();root.focus({preventScroll:true});window.scrollTo(0,0)}
function offline(){ $('#offline').hidden=navigator.onLine;$('#offline').textContent=t('offline') }
$('#languages').addEventListener('click',e=>{if(!content)return;const b=e.target.closest('button');if(!b)return;lang=b.id;save('language',lang);render()});
$('#nav').addEventListener('click',e=>{const b=e.target.closest('[data-screen]');if(b)navigate(b.dataset.screen)});
root.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;
 if(b.hasAttribute('data-screen'))navigate(b.dataset.screen);
 else if(b.hasAttribute('data-show-doctor'))navigate('phrases','card');
 else if(b.hasAttribute('data-print-card'))window.print();
 else if(b.hasAttribute('data-clear-phrases')){
  phraseIds=[];save('phrases',phraseIds);
  for(const input of root.querySelectorAll('[data-phrase]'))input.checked=false;
  updatePhraseTools();root.querySelector('[data-phrase]')?.focus();
 }
 else if(b.hasAttribute('data-detail'))navigate('detail',b.dataset.detail);
 else if(b.hasAttribute('data-save')){favorites=toggle(favorites,b.dataset.save);save('favorites',favorites);const y=window.scrollY,id=b.dataset.save;render();window.scrollTo(0,y);root.querySelector(`[data-save="${id}"]`)?.focus({preventScroll:true})}
 else if(b.hasAttribute('data-reset')){filters={city:'',kind:'',when:'',search:'',language:'',open:false};render()}
 else if(b.hasAttribute('data-calendar')){const item=content.items.find(x=>x.id===b.dataset.calendar),blob=new Blob([calendar(item,city(item.city),lang)],{type:'text/calendar;charset=utf-8'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='demo-event-'+item.id+'.ics';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}
 else if(b.hasAttribute('data-answer')){const next=nextStep(content.health.questions,question,+b.dataset.answer);if(next.result)result=next.result;else question=next.next;render()}
 else if(b.hasAttribute('data-restart')){question='emergency';result='';render()}
 else if(b.hasAttribute('data-reset-progress')){confirmReset=true;render()}
 else if(b.hasAttribute('data-cancel')){confirmReset=false;render()}
 else if(b.hasAttribute('data-confirm-reset')){checked[province]=[];save('checked',checked);confirmReset=false;render()}
});
root.addEventListener('input',e=>{if(e.target.id==='search'){filters.search=e.target.value;renderResults()}});
root.addEventListener('change',e=>{const el=e.target;if(el.dataset.phrase){
 phraseIds=Array.from(root.querySelectorAll('[data-phrase]:checked'),input=>input.dataset.phrase);
 save('phrases',phraseIds);updatePhraseTools();
}else if(el.dataset.step){checked[province]=toggle(getChecked(),el.dataset.step);save('checked',checked);const scroll=window.scrollY;render();window.scrollTo(0,scroll);root.querySelector(`[data-step="${el.dataset.step}"]`)?.focus({preventScroll:true})}else if(el.id==='province'){province=el.value;save('province',province);render()}else if(el.id==='open'){filters.open=el.checked;renderResults()}else if(el.dataset.filter){filters[el.dataset.filter]=el.value;renderResults()}});
window.addEventListener('online',()=>content&&offline());window.addEventListener('offline',()=>content&&offline());
window.addEventListener('hashchange',()=>{const [s,id]=(location.hash.slice(1)||tabs()[0]).split('/');navigate(s,decodeURIComponent(id||''))});
try{
 [content,strings]=await Promise.all(['data/content.json','strings.json'].map(async url=>{const r=await fetch(url);if(!r.ok)throw Error('Local data unavailable');return r.json()}));
 type=content.type;prefix='canada-'+type+'-';const storedLang=readStore(storage,prefix+'language','ru');lang=new URLSearchParams(location.search).get('lang')||storedLang;lang=lang==='en'?'en':'ru';
 favorites=readStore(storage,prefix+'favorites',[]);if(!Array.isArray(favorites))favorites=[];favorites=favorites.filter(x=>typeof x==='string');
 checked=readStore(storage,prefix+'checked',{});if(!checked||Array.isArray(checked)||typeof checked!=='object')checked={};
 if(type==='health')phraseIds=doctorPhrases(content.health.phrases,readStore(storage,prefix+'phrases',[])).map(p=>p.id);
 const p=readStore(storage,prefix+'province','ON');province=content.provinces.some(x=>x.id===p)?p:'ON';
 const [s,id]=(location.hash.slice(1)||tabs()[0]).split('/');screen=tabs().includes(s)||s==='detail'?s:tabs()[0];selected=id||'';
 render();if('serviceWorker'in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{$('#status').textContent=lang==='ru'?'Офлайн-кэш недоступен.':'Offline cache unavailable.'});
 if(type==='directory')setInterval(()=>{if(screen!=='detail')renderResults();else render()},60000);
}catch{lang=initialLanguage(lang);applyLanguage(lang);root.innerHTML='<p class="warning">'+(lang==='ru'?'Не удалось загрузить локальные данные. Запустите HTTP-сервер и обновите страницу.':'Local data could not be loaded. Start the HTTP server and reload.')+'</p>'}
