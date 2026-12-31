import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {validateNews,filterNews,readSaved,toggleSaved,relatedNews,articleMarkdown,shelfMarkdown,markdownName} from '../model.js';
import {strings,cities,topics} from '../strings.js';
const news=JSON.parse(fs.readFileSync(new URL('../data/news.json',import.meta.url)));
const storage=()=>{const m=new Map();return {getItem:k=>m.get(k)||null,setItem:(k,v)=>m.set(k,v)}};
test('24 valid fictional bilingual stories; each city and topic represented',()=>{
 assert.equal(validateNews(news),news);assert.equal(news.length,24);
 for(const c of Object.keys(cities))assert.equal(news.filter(a=>a.city===c).length,4);
 for(const t of Object.keys(topics))assert.equal(news.filter(a=>a.topic===t).length,6);
 for(const a of news){assert.equal(a.ru.body.length,a.en.body.length);assert.ok(a.ru.body.join(' ').length>400);assert.ok(a.en.body.join(' ').length>400)}
});
test('city and topic filters intersect',()=>{
 assert.equal(filterNews(news,{city:'toronto'}).length,4);
 const result=filterNews(news,{city:'calgary',topic:'events'});assert.equal(result.length,1);assert.equal(result[0].id,'story-11');
 assert.equal(filterNews(news,{city:'missing'}).length,0);
});
test('case insensitive RU and EN search across translations and body',()=>{
 assert.deepEqual(filterNews(news,{query:'АВТОБУС'}).map(a=>a.id),['story-01']);
 assert.deepEqual(filterNews(news,{query:'  BUS   LOOP '}).map(a=>a.id),['story-01']);
 assert.deepEqual(filterNews(news,{query:'указатель с двумя'}).map(a=>a.id),['story-21']);
 assert.deepEqual(filterNews(news,{query:'GROUND OUTLINE'}).map(a=>a.id),['story-17']);
 assert.equal(filterNews(news,{query:'абвгдxyz'}).length,0);
 assert.equal(filterNews(news,{query:'   '}).length,24);
});
test('sort by actual date both directions without mutating source',()=>{
 const shuffled=[news[9],news[0],news[23],news[3]],before=[...shuffled];
 assert.deepEqual(filterNews(shuffled).map(a=>a.id),['story-01','story-04','story-10','story-24']);
 assert.deepEqual(filterNews(shuffled,{sort:'oldest'}).map(a=>a.id),['story-24','story-10','story-04','story-01']);assert.deepEqual(shuffled,before);
});
test('read later adds complete bilingual snapshot, restores and removes',()=>{
 const s=storage();let saved=toggleSaved([],news[0],s);assert.equal(saved.length,1);
 assert.deepEqual(readSaved(s)[0],news[0]);
 saved=toggleSaved(saved,news[3],s);assert.equal(readSaved(s).length,2);
 saved=toggleSaved(saved,news[0],s);assert.equal(saved.length,1);assert.equal(readSaved(s)[0].id,news[3].id);
 saved=toggleSaved(saved,news[3],s);assert.deepEqual(readSaved(s),[]);
});
test('broken or blocked storage cannot fabricate success',()=>{
 const s=storage();s.setItem('canada-news.saved.v1','{broken');assert.deepEqual(readSaved(s),[]);
 const denied={getItem(){throw Error('denied')},setItem(){throw Error('quota')}};assert.deepEqual(readSaved(denied),[]);assert.throws(()=>toggleSaved([],news[0],denied),/quota/);
 s.setItem('canada-news.saved.v1',JSON.stringify([news[0],news[0],{id:'bad'}]));assert.equal(readSaved(s).length,1);
});
test('translations have equal UI keys and nonempty city and topic names',()=>{
 assert.deepEqual(Object.keys(strings.ru).sort(),Object.keys(strings.en).sort());
 for(const group of [strings,cities,topics])for(const entry of Object.values(group))for(const value of Object.values(entry))assert.ok(typeof value==='string'&&value.trim());
});
test('invalid or incomplete custom feeds rejected',()=>{
 for(const change of [a=>{delete a.en.body},a=>{a.city='unknown'},a=>{a.city='constructor'},a=>{a.topic='__proto__'},a=>{a.topic='toString'},a=>{a.date='2026-02-31T12:00:00Z'},a=>{a.readingMinutes=0},a=>{a.ru.title=' '},a=>{a.id='<script>'}]){
  const a=structuredClone(news[0]);change(a);assert.throws(()=>validateNews([a]));
 }
 assert.throws(()=>validateNews([news[0],news[0]]));assert.throws(()=>validateNews([]));assert.throws(()=>validateNews({}));
});
test('related stories exclude current story and favour the same topic',()=>{
 const result=relatedNews(news,news[0]);assert.equal(result.length,3);assert.ok(result.every(a=>a.id!==news[0].id&&a.topic==='transport'));
});
test('service worker precaches all covers and full bundled data; relative resources exist',()=>{
 const sw=fs.readFileSync(new URL('../sw.js',import.meta.url),'utf8');assert.ok(sw.includes("'data/news.json'"));
 for(const topic of Object.keys(topics))for(let i=0;i<6;i++)assert.ok(fs.existsSync(new URL(`../art/${topic}-${i}.svg`,import.meta.url)));
 const manifest=JSON.parse(fs.readFileSync(new URL('../manifest.webmanifest',import.meta.url)));assert.equal(manifest.scope,'./');for(const i of manifest.icons)assert.ok(fs.existsSync(new URL('../'+i.src,import.meta.url)));
});
const mdItems=validateNews(JSON.parse(fs.readFileSync(new URL('../data/news.json',import.meta.url))));
const mdDict={strings,cities,topics};
test('story Markdown has title, meta, summary quote, every paragraph and the demo note',()=>{
 for(const lang of ['ru','en']){
  const a=mdItems[0],md=articleMarkdown(a,lang,mdDict);
  assert.ok(md.startsWith('# '));
  assert.ok(md.includes(cities[a.city][lang])&&md.includes(topics[a.topic][lang]));
  assert.ok(md.includes('\n> '));
  assert.equal(md.split('\n\n').length>=a[lang].body.length+3,true);
  assert.ok(md.trimEnd().endsWith('_'));
  assert.ok(md.includes(strings[lang].fiction.slice(0,20)));
 }
 assert.ok(!/[А-Яа-яЁё]/u.test(articleMarkdown(mdItems[0],'en',mdDict)));
});
test('shelf Markdown lists saved stories newest first as level-2 sections',()=>{
 const pick=[mdItems[3],mdItems[0],mdItems[5]],md=shelfMarkdown(pick,'ru',mdDict,new Date('2027-01-01T00:00:00Z'));
 assert.ok(md.startsWith('# '+strings['ru'].savedTitle));
 assert.ok(md.includes(strings['ru'].mdCount+': 3'));
 assert.equal((md.match(/^## /gm)||[]).length,3);
 const order=[...md.matchAll(/^## (.*)$/gm)].map(m=>m[1]);
 const expected=[...pick].sort((a,b)=>Date.parse(b.date)-Date.parse(a.date)||a.id.localeCompare(b.id)).map(a=>articleMarkdown(a,'ru',mdDict).split('\n')[0].slice(2));
 assert.deepEqual(order,expected);
 assert.ok(!/\n{3,}/.test(md));
 assert.ok(shelfMarkdown([],'en',mdDict).includes(strings.en.mdCount+': 0'));
});
test('Markdown special characters in titles do not break formatting',()=>{
 const a=structuredClone(mdItems[0]);a.en.title='# 1. *Big* [sale] <b>';a.en.body=['- not a list','2. not numbered'];
 const md=articleMarkdown(a,'en',mdDict);
 assert.ok(md.startsWith('# \\# 1. \\*Big\\* \\[sale\\] \\<b\\>'));
 assert.ok(md.includes('\n\\- not a list\n')&&md.includes('\n2\\. not numbered\n'));
});
test('file names carry story id, language and date',()=>{
 const d=new Date('2027-01-01T08:00:00Z');
 assert.equal(markdownName('ru','',d),'canada-news-saved-ru-2027-01-01.md');
 assert.equal(markdownName('en',mdItems[0].id,d),`canada-news-${mdItems[0].id}-en-2027-01-01.md`);
});
