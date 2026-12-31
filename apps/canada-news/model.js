import {cities,topics} from './strings.js';
export function validateNews(data){
 if(!Array.isArray(data)||data.length===0)throw new Error('Expected a non-empty news array');
 const ids=new Set();
 for(const a of data){
  if(!a||typeof a.id!=='string'||!/^[-a-z0-9]+$/.test(a.id)||ids.has(a.id))throw new Error('Invalid or duplicate id');
  ids.add(a.id);
  if(!Object.hasOwn(cities,a.city)||!Object.hasOwn(topics,a.topic)||typeof a.date!=='string'||!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/.test(a.date)||!Number.isFinite(Date.parse(a.date))||new Date(a.date).toISOString().slice(0,19)+'Z'!==a.date||!Number.isInteger(a.readingMinutes)||a.readingMinutes<1)throw new Error('Invalid metadata');
  for(const lang of ['ru','en']){
   const t=a[lang];
   if(!t||!['title','summary'].every(k=>typeof t[k]==='string'&&t[k].trim())||!Array.isArray(t.body)||!t.body.length||!t.body.every(p=>typeof p==='string'&&p.trim()))throw new Error('Incomplete translation');
  }
 }
 return data;
}
export function filterNews(items,{city='',topic='',query='',sort='newest'}={}){
 const words=query.trim().toLocaleLowerCase().split(/\s+/).filter(Boolean);
 return items.filter(a=>(!city||a.city===city)&&(!topic||a.topic===topic)&&words.every(w=>[a.ru,a.en].map(t=>[t.title,t.summary,...t.body].join(' ')).join(' ').toLocaleLowerCase().includes(w))).sort((a,b)=>(sort==='oldest'?1:-1)*(Date.parse(a.date)-Date.parse(b.date))||a.id.localeCompare(b.id));
}
export function readSaved(storage){try{const a=JSON.parse(storage.getItem('canada-news.saved.v1')||'[]');if(!Array.isArray(a))return [];return a.filter(x=>{try{validateNews([x]);return true}catch{return false}}).filter((x,i,all)=>all.findIndex(y=>y.id===x.id)===i)}catch{return []}}
export function toggleSaved(items,article,storage){const next=items.some(a=>a.id===article.id)?items.filter(a=>a.id!==article.id):[...items,article];storage.setItem('canada-news.saved.v1',JSON.stringify(next));return next;}
export function relatedNews(items,article){return filterNews(items.filter(a=>a.id!==article.id)).sort((a,b)=>(Number(b.topic===article.topic)*2+Number(b.city===article.city))-(Number(a.topic===article.topic)*2+Number(a.city===article.city))).slice(0,3);}

// Markdown export: plain text that opens in any notes app, works offline.
const mdEscape=s=>String(s).replace(/([\\`*_{}\[\]<>#|])/g,'\\$1').replace(/^(\s*)([-+])(\s)/,'$1\\$2$3').replace(/^(\s*\d+)\.(\s)/,'$1\\.$2');
export function articleMarkdown(a,lang,{cities,topics,strings},level=1){
 const b=a[lang],t=strings[lang],h='#'.repeat(level);
 const day=new Intl.DateTimeFormat(lang==='ru'?'ru-CA':'en-CA',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'}).format(new Date(a.date));
 return [`${h} ${mdEscape(b.title)}`,'',`**${mdEscape(cities[a.city][lang])}** · ${mdEscape(topics[a.topic][lang])} · ${day} · ${a.readingMinutes} ${t.minutes}`,'',`> ${mdEscape(b.summary)}`,'',...b.body.flatMap(p=>[mdEscape(p),'']),`_${mdEscape(t.fiction)}_`].join('\n')+'\n';
}
export function shelfMarkdown(items,lang,dict,now=new Date()){
 const t=dict.strings[lang],day=new Intl.DateTimeFormat(lang==='ru'?'ru-CA':'en-CA',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'}).format(now);
 const list=filterNews(items);
 return [`# ${t.savedTitle} · Canada One`,'',`${t.exportedOn}: ${day} · ${t.mdCount}: ${list.length}`,'',...list.flatMap(a=>['---','',articleMarkdown(a,lang,dict,2)])].join('\n').replace(/\n{3,}/g,'\n\n');
}
export function markdownName(lang,id,now=new Date()){return `canada-news-${id||'saved'}-${lang}-${now.toISOString().slice(0,10)}.md`}
