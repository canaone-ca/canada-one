const UTF8_BOM = String.fromCodePoint(0xFEFF);
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {text,escapeHTML,readStore,toggle,eventDate,inPeriod,cityClock,isOpen,filterItems,safeOfficial,calendar,stepForProvince,progress,nextStep,checklistCSV} from '../model.js';
const d=JSON.parse(fs.readFileSync(new URL('../data/content.json',import.meta.url)));
const strings=JSON.parse(fs.readFileSync(new URL('../strings.json',import.meta.url)));
test('all visible strings have RU and EN',()=>{for(const [k,v]of Object.entries(strings)){assert.ok(v.ru,k);assert.ok(v.en,k)}});
test('sample records use unique IDs and translated distinct descriptions',()=>{assert.equal(new Set(d.items.map(x=>x.id)).size,d.items.length);assert.equal(new Set(d.items.map(x=>x.description.ru)).size,d.items.length);for(const x of d.items){assert.ok(x.title.ru);assert.ok(x.title.en);assert.ok(x.description.ru);assert.ok(x.description.en)}});
test('escape local edited data before HTML insertion',()=>{assert.equal(escapeHTML('<script>"&'), '&lt;script&gt;&quot;&amp;');assert.equal(text({ru:'да',en:'yes'},'en'),'yes')});
test('storage errors and broken JSON do not throw',()=>{assert.deepEqual(readStore({getItem:()=>'{broken'},'x',[]),[]);assert.equal(readStore({getItem:()=>{throw Error()}},'x','ru'),'ru');assert.deepEqual(toggle(toggle([],'a'),'a'),[])});
test('official URL guard rejects lookalikes and executable addresses',()=>{for(const u of ['javascript:alert(1)','https://ontario.ca.evil.invalid/','https://canada.ca@evil.invalid/','http://canada.ca/'])assert.equal(safeOfficial(u),false);assert.equal(safeOfficial('https://www2.gov.bc.ca/gov/content'),true)});
test('offline cache is complete and all files are local',()=>{const sw=fs.readFileSync(new URL('../sw.js',import.meta.url),'utf8');for(const file of ['app.js','model.js','style.css','strings.json','data/content.json','manifest-en.webmanifest'])assert.ok(sw.includes(file));assert.match(sw,/u.origin!==location.origin/);assert.match(sw,/ignoreSearch:true/)});
test('manifest pair share application identity with appropriate languages',()=>{const r=JSON.parse(fs.readFileSync(new URL('../manifest.ru.webmanifest',import.meta.url)));const e=JSON.parse(fs.readFileSync(new URL('../manifest-en.webmanifest',import.meta.url)));assert.equal(r.id,e.id);assert.equal(r.lang,'ru');assert.equal(e.lang,'en');assert.notEqual(r.name,e.name)});
if(d.type==='events'){
 test('today, current month and weekend handle Sunday and month boundary',()=>{const today=new Date(2026,11,24,12);assert.equal(inPeriod({offsetDays:0},'today',today),true);assert.equal(inPeriod({offsetDays:1},'today',today),false);assert.equal(inPeriod({offsetDays:2},'weekend',today),true);assert.equal(inPeriod({offsetDays:3},'weekend',today),true);assert.equal(inPeriod({offsetDays:4},'weekend',today),false);assert.equal(inPeriod({offsetDays:8},'month',today),false);assert.equal(inPeriod({offsetDays:0},'weekend',new Date(2026,11,27)),true);assert.equal(inPeriod({offsetDays:1},'weekend',new Date(2026,11,27)),false);assert.equal(eventDate({offsetDays:8},today).getFullYear(),2027)});
 test('all three event filters intersect',()=>{const f={city:'toronto',kind:'concert',when:'today'},rows=filterItems(d.items,f,{cities:d.cities,type:d.type,now:new Date(2026,11,24)});assert.equal(rows.length,1);assert.equal(rows[0].city,'toronto');assert.equal(filterItems(d.items,{city:'unknown'},{type:d.type}).length,0)});
 test('calendar preserves event timezone, escapes text and folds UTF-8 lines',()=>{const item={...d.items[0],title:{ru:'Тест, проверка; '+ 'Длинное название '.repeat(15),en:'Test'},description:{ru:'Первая\nВторая',en:'Test'}};const c=calendar(item,d.cities[0],'ru',new Date(2026,11,24));assert.match(c,/BEGIN:VCALENDAR\r\n/);assert.match(c,/DTSTART;TZID=America\/Toronto:20261224T193000/);assert.match(c,/DTEND;TZID=America\/Toronto:20261224T210000/);assert.match(c,/UID:/);assert.match(c,/\\,/);assert.match(c,/\\;/);for(const line of c.split('\r\n'))assert.ok(Buffer.byteLength(line)<=75)});
}
if(d.type==='directory'){
 test('every phone is a fictional reserved 555-01xx number',()=>{for(const x of d.items)assert.match(x.phone,/^\+1 \d{3} 555-01\d{2}$/)});
 test('open now uses local city weekday and exact closing boundary',()=>{const x={hours:{'1':['09:00','17:00']}};assert.equal(isOpen(x,'America/Toronto',new Date('2026-12-21T14:00:00Z')),true);assert.equal(isOpen(x,'America/Toronto',new Date('2026-12-21T22:00:00Z')),false);assert.equal(isOpen(x,'America/Toronto',new Date('2026-12-20T14:00:00Z')),false);assert.equal(cityClock('America/Vancouver',new Date('2026-12-21T02:00:00Z')).weekday,0)});
 test('combined service, city, language, text and opening filters',()=>{const x=d.items[0],rows=filterItems(d.items,{city:x.city,kind:x.kind,language:'RU',search:'Кедровый',open:true},{cities:d.cities,type:d.type,now:new Date('2026-12-21T16:00:00Z')});assert.equal(rows.length,1);assert.equal(filterItems(d.items,{search:'zzzz'},{cities:d.cities,type:d.type}).length,0)});
}
if(d.type==='newcomer'){
 test('province selection changes insurance and licensing destination',()=>{const a=stepForProvince(d.items.find(x=>x.id==='health'),d.provinces[0]);const b=stepForProvince(d.items.find(x=>x.id==='health'),d.provinces[1]);assert.notEqual(a.title.ru,b.title.ru);assert.notEqual(a.url,b.url);for(const p of d.provinces)for(const x of d.items)assert.ok(safeOfficial(stepForProvince(x,p).url))});
 test('progress ignores duplicate and unknown completed IDs',()=>{assert.deepEqual(progress(d.items,['sin','sin','bogus']),{done:1,total:10,percent:10});assert.equal(progress(d.items,d.items.map(x=>x.id)).percent,100)});
 test('all four planning stages are populated',()=>{assert.deepEqual([...new Set(d.items.map(x=>x.stage))],['day','week','month','quarter'])});
}
if(d.type==='health'){
 test('emergency route immediately offers 911',()=>{const n=nextStep(d.health.questions,'emergency',0);assert.equal(n.result,'emergency');assert.equal(d.health.results[n.result].phone,'911')});
 test('all care routes reachable and no dead ends',()=>{const seen=new Set();function visit(id){const q=d.health.questions.find(x=>x.id===id);assert.ok(q);for(let i=0;i<q.answers.length;i++){const a=nextStep(d.health.questions,id,i);if(a.result){assert.ok(d.health.results[a.result]);seen.add(a.result)}else visit(a.next)}}visit('emergency');assert.equal(seen.size,5)});
 test('health phrases are complete in both languages and help references are official',()=>{for(const p of d.health.phrases){assert.ok(p.ru);assert.ok(p.en)}for(const p of d.provinces){assert.ok(safeOfficial(p.helpURL));assert.equal(p.line,'811')}assert.throws(()=>nextStep(d.health.questions,'emergency',9))});
}

{
  const {items, provinces} = JSON.parse(fs.readFileSync(new URL('../data/content.json', import.meta.url)));
  const province = id => provinces.find(p => p.id === id);

  test('CSV exports all steps in checklist order with the current Russian province and marks', () => {
    const csv = checklistCSV([...items].reverse(), province('QC'), ['health', 'unknown'], 'ru');
    const rows = csv.split('\r\n');
    assert.equal(rows.shift(), UTF8_BOM+'Этап,Шаг,Выполнено,Провинция');
    assert.equal(rows.pop(), '');
    assert.equal(rows.length, items.length);
    assert.match(rows[0], /^Первый день,/);
    assert.match(rows.at(-1), /^Первые 3 месяца,/);
    assert.deepEqual(rows.filter(row => row.includes(',да,')), [
      'Первая неделя,Проверить регистрацию в RAMQ,да,Квебек'
    ]);
    assert.equal(rows.filter(row => row.endsWith(',нет,Квебек')).length, items.length - 1);
  });

  test('English export resolves insurance and uses the selected progress only', () => {
    const health = items.filter(item => item.id === 'health');
    const header = UTF8_BOM+'Stage,Step,Completed,Province\r\n';
    assert.equal(checklistCSV(health, province('ON'), [], 'en'),
      header + 'First week,Check registration for OHIP,no,Ontario\r\n');
    assert.equal(checklistCSV(health, province('BC'), ['health'], 'en'),
      header + 'First week,Check registration for MSP,yes,British Columbia\r\n');
    assert.equal(checklistCSV([], province('BC'), [], 'en'), header);
  });

  test('CSV quotes multiline custom titles, commas and quotes and guards formula prefixes', () => {
    const custom = ['Find "work",\nthen rent', ' =1+1'].map(en => ({stage:'day', title:{en}}));
    assert.equal(checklistCSV(custom, province('ON'), [], 'en'),
      UTF8_BOM+'Stage,Step,Completed,Province\r\n' +
      'First day,"Find ""work"",\nthen rent",no,Ontario\r\n' +
      "First day,' =1+1,no,Ontario\r\n");
  });
}
