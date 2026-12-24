import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {initialLanguage, applyLanguage} from '../language.js';
const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const json = file => JSON.parse(fs.readFileSync(path.join(root,file),'utf8'));
const pairs=[];
function strings(value) {
 if(typeof value==='string')return [value];
 if(Array.isArray(value))return value.flatMap(strings);
 if(value && typeof value==='object')return Object.values(value).flatMap(strings);
 return [];
}
function inspect(value,at='') {
 if(!value || typeof value!=='object')return;
 if(Object.hasOwn(value,'ru') || Object.hasOwn(value,'en')) {
  assert.ok(Object.hasOwn(value,'ru') && Object.hasOwn(value,'en'),at+' missing language');
  const ru=strings(value.ru),en=strings(value.en);
  assert.ok(ru.length && en.length,at+' empty translation');
  assert.equal(ru.length,en.length,at+' unequal translated field counts');
  assert.ok(!en.some(x=>/[А-Яа-яЁё]/u.test(x)),at+' Russian text in English data');
  pairs.push({ru,en,at});
 } else for(const [k,v] of Object.entries(value))inspect(v,at+'/'+k);
}
test('all bundled translatable records and UI dictionaries contain complete RU/EN pairs',async()=>{
 for(const name of fs.readdirSync(path.join(root,'data')))if(name.endsWith('.json'))inspect(json('data/'+name),name);
 if(fs.existsSync(path.join(root,'strings.json')))inspect(json('strings.json'),'UI');
 if(fs.existsSync(path.join(root,'strings.js'))) {
  const m=await import('../strings.js');
  for(const [k,v]of Object.entries(m))if(v && typeof v==='object')inspect(v,'UI/'+k);
  // The weather dictionary is exposed through translate(), rather than an object.
  if(m.translate)for(const city of ['Toronto','Calgary','Vancouver','Montreal','Ottawa','Edmonton']) {
   assert.match(m.translate('ru',city),/[А-Яа-яЁё]/u);
   assert.ok(!/[А-Яа-яЁё]/u.test(m.translate('en',city)));
  }
 }
 assert.ok(pairs.length || path.basename(root)==='canada-weather');
});
test('manifest identity, installed names, language and startup URL follow chosen language',()=>{
 const ru=json('manifest.ru.webmanifest'),en=json('manifest.webmanifest');
 assert.equal(ru.id,en.id);assert.equal(ru.scope,en.scope);
 assert.equal(ru.lang,'ru');assert.equal(en.lang,'en');
 assert.match(ru.name,/[А-Яа-яЁё]/u);assert.match(ru.short_name,/[А-Яа-яЁё]/u);
 assert.ok(!/[А-Яа-яЁё]/u.test(en.name+en.short_name+en.description));
 assert.equal(new URL(ru.start_url,'https://app.test/').searchParams.get('lang'),'ru');
 assert.equal(new URL(en.start_url,'https://app.test/').searchParams.get('lang'),'en');
});
test('actual language controller respects startup query and replaces manifest in both directions',()=>{
 const attrs={href:'manifest.webmanifest'}, meta={content:''};
 globalThis.document={documentElement:{},querySelector:s=>s.includes('manifest')?{getAttribute:k=>attrs[k],setAttribute:(k,v)=>attrs[k]=v}:s.includes('description')?meta:null};
 for(const [search,fallback,expected]of [['?lang=en','ru','en'],['?lang=ru','en','ru'],['?lang=xx','en','en'],['','ru','ru']]) {
  globalThis.location={search};assert.equal(initialLanguage(fallback),expected);
 }
 for(const l of ['ru','en','ru']){
  applyLanguage(l);assert.equal(document.documentElement.lang,l);
  assert.equal(attrs.href,l==='ru'?'manifest.ru.webmanifest':'manifest.webmanifest');
  assert.ok(meta.content);assert.equal(/[А-Яа-яЁё]/u.test(meta.content),l==='ru');
 }
 delete globalThis.document;delete globalThis.location;
});
test('both manifests and language controller remain available offline',()=>{
 const sw=fs.readFileSync(path.join(root,'sw.js'),'utf8');
 for(const f of ['manifest.webmanifest','manifest.ru.webmanifest','language.js'])assert.ok(sw.includes("'"+f+"'"),f);
 for(const [ru,en]of [['README.md','README_EN.md'],['CHANGELOG.md','CHANGELOG_EN.md'],['docs/DATA_FORMAT.md','docs/DATA_FORMAT_EN.md'],['AGENTS.md','AGENTS_EN.md'],['TRADEMARK.md','TRADEMARK_EN.md'],['llms_ru.txt','llms.txt']]){
  for(const f of [ru,en])assert.ok(fs.existsSync(path.join(root,f)),f);
  assert.ok(fs.readFileSync(path.join(root,ru),'utf8').split('\n')[0].includes(path.basename(en)));
  assert.ok(fs.readFileSync(path.join(root,en),'utf8').split('\n')[0].includes(path.basename(ru)));
 }
});
