export const text=(value,lang)=>typeof value==='string'?value:(value?.[lang]??'');
export const escapeHTML=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function readStore(storage,key,fallback){try{const x=JSON.parse(storage.getItem(key));return x??fallback}catch{return fallback}}
export function toggle(values,id){return values.includes(id)?values.filter(x=>x!==id):[...values,id]}
export function eventDate(item,today=new Date()){const d=new Date(today.getFullYear(),today.getMonth(),today.getDate()+item.offsetDays,12);return d}
export function inPeriod(item,period,today=new Date()){
 if(!period)return true;
 const base=new Date(today.getFullYear(),today.getMonth(),today.getDate(),12),d=eventDate(item,today);
 if(period==='today')return d.toDateString()===base.toDateString();
 if(period==='month')return d.getMonth()===base.getMonth()&&d.getFullYear()===base.getFullYear();
 if(period==='weekend'){const day=base.getDay();const start=new Date(base);start.setDate(base.getDate()+(day===0?0:day===6?0:6-day));const end=new Date(start);end.setDate(start.getDate()+(day===0?0:1));return d>=start&&d<=end}
 return false;
}
export function cityClock(timezone,now=new Date()){
 const p=Object.fromEntries(new Intl.DateTimeFormat('en-CA',{timeZone:timezone,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(now).filter(x=>x.type!=='literal').map(x=>[x.type,x.value]));
 const weekday=new Date(Date.UTC(+p.year,+p.month-1,+p.day)).getUTCDay();
 return {weekday,minutes:+p.hour*60 + +p.minute,time:`${p.hour}:${p.minute}`};
}
export const minutes=s=>{const [h,m]=s.split(':').map(Number);return h*60+m};
export function isOpen(item,timezone,now=new Date()){
 const {weekday,minutes:time}=cityClock(timezone,now);const hours=item.hours[String(weekday)];
 return !!hours&&time>=minutes(hours[0])&&time<minutes(hours[1]);
}
export function filterItems(items,f,{cities=[],now=new Date(),type='events'}={}){
 const query=(f.search||'').trim().toLocaleLowerCase();
 return items.filter(x=>(!f.city||x.city===f.city)&&(!f.kind||x.kind===f.kind)&&(!f.language||x.languages?.includes(f.language))&&(!query||[...Object.values(x.title),...Object.values(x.description),x.kind].join(' ').toLocaleLowerCase().includes(query))&&(type!=='events'||inPeriod(x,f.when,now))&&(!f.open||isOpen(x,cities.find(c=>c.id===x.city).timezone,now)));
}
export function safeOfficial(value){try{const u=new URL(value);return u.protocol==='https:'&&['canada.ca','ontario.ca','alberta.ca','quebec.ca','gov.bc.ca','gov.qc.ca'].some(h=>u.hostname===h||u.hostname.endsWith('.'+h))}catch{return false}}
function icsEscape(s){return String(s).replace(/\\/g,'\\\\').replace(/\r?\n/g,'\\n').replace(/;/g,'\\;').replace(/,/g,'\\,')}
// Calendar timestamps are expressed in the event city's IANA zone, not the viewer's zone.
export function calendar(item,city,lang,today=new Date()){
 const date=eventDate(item,today),[h,m]=item.time.split(':').map(Number);
 const start=new Date(Date.UTC(date.getFullYear(),date.getMonth(),date.getDate(),h,m));const end=new Date(+start+item.durationMinutes*60000);
 const stamp=d=>d.toISOString().replace(/[-:]/g,'').slice(0,15);
 const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Canada One//Demo Events//EN','CALSCALE:GREGORIAN','METHOD:PUBLISH','BEGIN:VEVENT',`UID:${item.id}-${stamp(start)}@canada-one.invalid`,`DTSTAMP:${stamp(new Date())}Z`,`DTSTART;TZID=${city.timezone}:${stamp(start)}`,`DTEND;TZID=${city.timezone}:${stamp(end)}`,`SUMMARY:${icsEscape(text(item.title,lang))}`,`LOCATION:${icsEscape(text(item.venue,lang)+', '+text(item.address,lang)+', '+text(city.name,lang))}`,`DESCRIPTION:${icsEscape((lang==='ru'?'Демо-данные. ':'Demo data. ')+text(item.description,lang))}`,'END:VEVENT','END:VCALENDAR'];
 // RFC 5545 folds content lines at at most 75 UTF-8 octets.
 const fold=line=>{let result='',part='',length=0;for(const c of line){const size=new TextEncoder().encode(c).length;if(length+size>75){result+=part+'\r\n';part=' ';length=1}part+=c;length+=size}return result+part};
 return lines.map(fold).join('\r\n')+'\r\n';
}
export function stepForProvince(item,p){return {...item,title:Object.fromEntries(Object.entries(item.title).map(([k,v])=>[k,v.replace('{insurance}',p.insurance)])),url:item.id==='health'?p.healthURL:item.id==='drive'?p.driveURL:item.url}}
export function progress(items,checked){const valid=items.filter(x=>checked.includes(x.id)).length;return {done:valid,total:items.length,percent:Math.round(valid/items.length*100)}}
export function nextStep(questions,question,index){const q=questions.find(x=>x.id===question);const a=q?.answers[index];if(!a)throw Error('Invalid answer');return a}

// Embeddable widget (directory). The origin and path come from the running page, so the code always points to where the app is hosted.
export function embedOptions(search,content){const q=new URLSearchParams(search);if(q.get('embed')!=='1')return null;const pick=(key,list)=>list.some(x=>x.id===q.get(key))?q.get(key):'';return {city:pick('city',content.cities),kind:pick('kind',content.kinds)}}
export function embedURL(origin,path,{lang='ru',city='',kind=''}={}){const p=new URLSearchParams({embed:'1',lang:lang==='en'?'en':'ru'});if(city)p.set('city',city);if(kind)p.set('kind',kind);return origin+path+'?'+p.toString()}
export const embedHeight=value=>Math.min(1200,Math.max(400,Math.round(Number(value))||640));
export function embedCode(url,title,height){return `<iframe src="${escapeHTML(url)}" title="${escapeHTML(title)}" width="100%" height="${embedHeight(height)}" style="border:0;max-width:100%" loading="lazy" referrerpolicy="no-referrer"></iframe>`}
