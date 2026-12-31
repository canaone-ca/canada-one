import {initialLanguage, applyLanguage} from './language.js';
import {strings,cities,topics} from './strings.js';
import {validateNews,filterNews,readSaved,toggleSaved,relatedNews,articleMarkdown,shelfMarkdown,markdownName} from './model.js';
const $=s=>document.querySelector(s);
const esc=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const storage={getItem:k=>localStorage.getItem(k),setItem:(k,v)=>localStorage.setItem(k,v)};
const get=k=>{try{return localStorage.getItem(k)}catch{return null}};
let lang=initialLanguage(get('canada-news.lang')==='en'?'en':'ru'),items=[],saved=readSaved(storage),filters={city:'',topic:'',query:'',sort:'newest'},dataState='',noticeKey='',offlineReady=false;
const t=k=>strings[lang][k];
const cover=a=>`art/${a.topic}-${[...a.id].reduce((n,c)=>n+c.charCodeAt(0),0)%6}.svg`;
const date=a=>new Intl.DateTimeFormat(lang==='ru'?'ru-CA':'en-CA',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'}).format(new Date(a.date));
const isSaved=a=>saved.some(x=>x.id===a.id);
const dict={cities,topics,strings};
function download(text,name){const link=document.createElement('a');link.href=URL.createObjectURL(new Blob([text],{type:'text/markdown;charset=utf-8'}));link.download=name;document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(link.href),1000);notify('mdDone')}
function notify(key){noticeKey=key;$('#notice').hidden=!key;$('#notice').textContent=key?t(key):'';}
function saveButton(a){return `<button class="bookmark" data-save="${esc(a.id)}" aria-pressed="${isSaved(a)}">${isSaved(a)?'✓ ': '+ '}${t(isSaved(a)?'remove':'save')}</button>`}
function card(a){const b=a[lang];return `<article class="card" data-id="${esc(a.id)}"><a class="cover" href="#article/${esc(a.id)}" tabindex="-1" aria-hidden="true"><img src="${cover(a)}" alt="" width="800" height="450" loading="lazy"><span class="tag">${topics[a.topic][lang]}</span></a><div class="cardbody"><div class="meta"><b>${cities[a.city][lang]}</b><span>·</span><time datetime="${esc(a.date)}">${date(a)}</time><span>· ${a.readingMinutes} ${t('minutes')}</span></div><h3><a href="#article/${esc(a.id)}">${esc(b.title)}</a></h3><p class="summary">${esc(b.summary)}</p><div class="cardbottom"><a class="read" href="#article/${esc(a.id)}">${t('read')} ↗</a>${saveButton(a)}</div></div></article>`}
function options(obj,empty,selected){return `<option value="">${t(empty)}</option>`+Object.entries(obj).map(([v,n])=>`<option value="${v}" ${v===selected?'selected':''}>${n[lang]}</option>`).join('')}
function filterForm(){return `<form class="filters" id="filters" role="search"><label>${t('city')}<select id="city">${options(cities,'allCities',filters.city)}</select></label><label>${t('topic')}<select id="topic">${options(topics,'allTopics',filters.topic)}</select></label><label class="searchfield">${t('search')}<input id="search" type="search" autocomplete="off" placeholder="${t('placeholder')}" value="${esc(filters.query)}"></label><label class="sortfield">${t('sort')}<select id="sort"><option value="newest" ${filters.sort==='newest'?'selected':''}>${t('newest')}</option><option value="oldest" ${filters.sort==='oldest'?'selected':''}>${t('oldest')}</option></select></label></form><div class="results"><p id="resultcount" role="status" aria-live="polite"></p><button id="reset">${t('reset')}</button></div><div id="results"></div>`}
function empty(kind){return `<div class="empty"><h2>${t('empty')}</h2><p>${t(kind)}</p>${kind==='emptySaved'?`<a class="button" href="#feed">${t('feed')} ↗</a>`:''}</div>`}
function renderResults(){const rows=filterNews(items,filters);$('#resultcount').textContent=`${t('results')}: ${rows.length} ${t('of')} ${items.length}`;$('#results').innerHTML=rows.length?`<div class="grid">${rows.map(card).join('')}</div>`:empty('emptySearch');}
function render(focus=false){
 const hash=location.hash||'#feed',shelf=hash==='#saved',article=hash.startsWith('#article/');
 applyLanguage(lang);document.title=`${t('title')} · Canada One`;
 $('#ru').setAttribute('aria-pressed',String(lang==='ru'));$('#en').setAttribute('aria-pressed',String(lang==='en'));
 $('.skip').textContent=lang==='ru'?'К содержимому':'Skip to content';
 $('#section-title').textContent=t('title');$('.brand span').textContent=t('title');
 $('#demo').textContent=t('demo');$('#offline').textContent=t('offline');$('#offline').hidden=navigator.onLine;
 $('#ready').textContent=t(offlineReady?'ready':'loading');$('#footer').textContent=t('fiction');
 $('#nav').innerHTML=`<a href="#feed" ${!shelf&&!article?'aria-current="page"':''}>▤ ${t('feed')}</a><a href="#saved" ${shelf?'aria-current="page"':''}>☆ ${t('saved')} <span class="count">${saved.length}</span></a>`;
 notify(noticeKey||dataState);
 const main=$('#main');main.dataset.view=article?'article':shelf?'saved':'feed';
 if(article){
  const id=hash.slice(9),a=saved.find(x=>x.id===id)||items.find(x=>x.id===id);
  main.innerHTML=`<a href="#feed" class="back">← ${t('back')}</a>`;
  if(!a){main.innerHTML+=`<h2 class="headline">${t('notFound')}</h2>`;return}
  const b=a[lang],related=relatedNews(items.length?items:saved,a);
  document.title=`${b.title} · Canada One`;
  main.innerHTML+=`<article class="story"><div class="storyheader"><div class="meta"><b>${cities[a.city][lang]}</b><span>· ${topics[a.topic][lang]}</span><span>·</span><time datetime="${esc(a.date)}">${date(a)}</time><span>· ${a.readingMinutes} ${t('minutes')}</span></div><h2 class="headline">${esc(b.title)}</h2><p class="summary">${esc(b.summary)}</p><div class="storyactions">${saveButton(a)}<button class="mdbutton" data-md="${esc(a.id)}">⤓ ${t('md')}</button></div></div><img class="storycover" src="${cover(a)}" alt="${t('cover')}: ${topics[a.topic][lang]}" width="800" height="450"><div class="prose">${b.body.map(p=>`<p>${esc(p)}</p>`).join('')}<p class="fiction">${t('fiction')}</p></div></article>${related.length?`<h2 class="related">${t('related')}</h2><div class="grid">${related.map(card).join('')}</div>`:''}`;
 }else if(shelf){
  main.innerHTML=`<div class="pageheading"><span class="eyebrow">CANADA ONE / ${t('saved')}</span><h2 class="headline">${t('savedTitle')}</h2><p>${t('savedIntro')}</p>${saved.length?`<button class="mdbutton" id="md-all">⤓ ${t('mdAll')}</button>`:''}</div>${saved.length?`<div class="grid">${filterNews(saved).map(card).join('')}</div>`:empty('emptySaved')}`;
 }else{
  main.innerHTML=`<section class="hero"><div><span class="eyebrow">${t('eyebrow')}</span><h2 class="headline">${t('hero')}</h2><p>${t('intro')}</p></div><img src="art/transport-0.svg" alt="" width="800" height="450"></section>${filterForm()}`;
  renderResults();$('#filters').addEventListener('submit',e=>e.preventDefault());
  for(const name of ['city','topic','sort'])$('#'+name).addEventListener('change',e=>{filters[name]=e.target.value;renderResults()});
  $('#search').addEventListener('input',e=>{filters.query=e.target.value;renderResults()});
  $('#reset').onclick=()=>{filters={city:'',topic:'',query:'',sort:'newest'};render();$('#city').focus()};
 }
 if(focus){main.focus();window.scrollTo(0,0)}
}
$('.skip').addEventListener('click',e=>{e.preventDefault();$('#main').focus();$('#main').scrollIntoView({block:'start'})});
$('#main').addEventListener('click',e=>{
 const md=e.target.closest('[data-md],#md-all');
 if(md){const now=new Date();if(md.id==='md-all')download(shelfMarkdown(saved,lang,dict,now),markdownName(lang,'',now));else{const a=saved.find(x=>x.id===md.dataset.md)||items.find(x=>x.id===md.dataset.md);if(a)download(articleMarkdown(a,lang,dict),markdownName(lang,a.id,now))}return}
 const button=e.target.closest('[data-save]');if(!button)return;
 const id=button.dataset.save,a=items.find(a=>a.id===id)||saved.find(a=>a.id===id);if(!a)return;
 const wasSaved=isSaved(a),view=$('#main').dataset.view;
 try{saved=toggleSaved(saved,a,storage);notify(wasSaved?'removedOk':'savedOk');render();
  const replacement=[...document.querySelectorAll('[data-save]')].find(x=>x.dataset.save===id);if(replacement)replacement.focus();else if(view==='saved')$('#main').focus();
 }catch{notify('storageError')}
});
for(const l of ['ru','en'])$('#'+l).onclick=()=>{lang=l;try{localStorage.setItem('canada-news.lang',l)}catch{}render()};
window.addEventListener('hashchange',()=>render(true));
window.addEventListener('online',()=>render());window.addEventListener('offline',()=>render());
window.addEventListener('storage',e=>{if(e.key==='canada-news.saved.v1'){saved=readSaved(storage);render()}});
async function load(){
 let url='data/news.json';
 try{
  const r=await fetch('config.json');if(!r.ok)throw Error('config');const c=await r.json();
  if(typeof c.url!=='string')throw Error('config');const target=new URL(c.url,location.href);if(!['http:','https:'].includes(target.protocol))throw Error('protocol');url=target.href;
  const response=await fetch(url);if(!response.ok)throw Error('data');items=validateNews(await response.json());
  try{localStorage.setItem('canada-news.last.v1',JSON.stringify({url,items}))}catch{}
 }catch{
  try{items=validateNews(JSON.parse(get('canada-news.last.v1')).items);dataState='restored'}catch{
   try{const r=await fetch('data/news.json');if(!r.ok)throw Error('data');items=validateNews(await r.json());dataState='fallback'}catch{dataState='dataError'}
  }
 }
 render();
}
render();await load();
if('serviceWorker' in navigator){
 try{await navigator.serviceWorker.register('./sw.js');await navigator.serviceWorker.ready;
  if(!navigator.serviceWorker.controller)await new Promise(resolve=>navigator.serviceWorker.addEventListener('controllerchange',resolve,{once:true}));
  offlineReady=true;$('#ready').textContent=t('ready');
 }catch{$('#ready').textContent=''}
}else{$('#ready').textContent=''}
