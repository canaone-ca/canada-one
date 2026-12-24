import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {match, progress, topics, people, timing} from '../model.js'
import {ru,en} from '../strings.js'

const data = JSON.parse(readFileSync(new URL('../data/programs.json',import.meta.url)))
test('every profile gets suitable options in urgency order',()=>{
  for (const topic of topics) for (const person of people) for (const time of timing) {
    const list = match(data,{topic,person,time})
    assert.ok(list.length >= 2)
    assert.equal(list[0].time,time)
    assert.ok(list.every(p=>p.topic===topic && (!p.people.length || p.people.includes(person))))
  }
})
test('profile-specific option wins ties, planning changes the first result',()=>{
  const answers = {topic:'housing',person:'family',time:'soon'}
  assert.equal(match(data,answers)[0].id,'family-rent')
  assert.equal(match(data,{...answers,time:'plan'})[0].id,'move')
  assert.equal(match(data,{...answers,person:'solo'}).length,2)
  assert.deepEqual(match([],answers),[])
})
test('progress survives serialization and belongs to one program',()=>{
  const {keys,total} = progress(data[0],new Set())
  const checked = new Set(JSON.parse(JSON.stringify(keys)))
  assert.equal(progress(data[0],checked).done,total)
  assert.equal(progress(data[1],checked).done,0)
  checked.delete(keys[0])
  assert.equal(progress(data[0],checked).done,total-1)
})
test('bilingual cards, stable identifiers and labels',()=>{
  assert.deepEqual(Object.keys(ru).sort(),Object.keys(en).sort())
  for (const key of Object.keys(ru)) assert.ok(ru[key] && en[key])
  assert.equal(new Set(data.map(p=>p.id)).size,data.length)
  for (const p of data) {
    assert.match(p.id,/^[a-z-]+$/)
    assert.ok(topics.includes(p.topic) && timing.includes(p.time) && p.people.every(x=>people.includes(x)))
    for (const key of ['docs','steps']) {
      assert.equal(p.ru[key].length,p.en[key].length)
      assert.ok(p.ru[key].length)
    }
    for (const lang of ['ru','en']) {
      const d = p[lang]
      for (const s of [d.title,d.description,...d.docs,...d.steps]) assert.match(s,lang==='ru'?/[а-яё]/i:/[a-z]/i)
    }
  }
})
