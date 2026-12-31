import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {match, progress, topics, people, timing, toCSV, csvName} from '../model.js'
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
// Minimal RFC 4180 reader for the checks below.
function parse(text) {
  const rows = [[]]; let cell = '', quoted = false
  for (let i = 0; i < text.length; i++) {
    const c = text[i]
    if (quoted) { if (c === '"' && text[i + 1] === '"') { cell += '"'; i++ } else if (c === '"') quoted = false; else cell += c }
    else if (c === '"') quoted = true
    else if (c === ',') { rows.at(-1).push(cell); cell = '' }
    else if (c === '\r' && text[i + 1] === '\n') { rows.at(-1).push(cell); cell = ''; rows.push([]); i++ }
    else cell += c
  }
  if (rows.at(-1).length === 0) rows.pop()
  return rows
}
test('CSV of a wizard result has a header, one row per program and checkmark progress', () => {
  const answers = {topic: 'housing', person: 'family', time: 'soon'}
  const items = match(data, answers)
  const {keys} = progress(items[0], new Set())
  const text = toCSV(items, 'ru', ru, new Set([keys[0]]))
  assert.ok(text.charCodeAt(0) === 0xfeff)
  assert.ok(text.endsWith('\r\n'))
  const rows = parse(text.slice(1))
  assert.equal(rows.length, items.length + 1)
  assert.ok(rows.every(r => r.length === 9))
  assert.equal(rows[0][2], ru.csvProgram)
  assert.equal(rows[1][2], items[0]['ru'].title)
  assert.equal(rows[1][6], items[0]['ru'].docs.join(' • '))
  assert.equal(rows[1][8], '1/' + keys.length)
  assert.equal(rows[2][8], '0/' + progress(items[1], new Set()).total)
})
test('English CSV uses English labels and text only', () => {
  const rows = parse(toCSV(data, 'en', en).slice(1))
  assert.equal(rows.length, data.length + 1)
  assert.ok(!rows.flat().some(x => /[А-Яа-яЁё]/u.test(x)))
})
test('quotes, separators and formula prefixes are escaped', () => {
  const p = {...data[0], ru: {...data[0]['ru'], title: '=HYPERLINK("x")', description: 'a, "b"\nc'}}
  const rows = parse(toCSV([p], 'ru', ru).slice(1))
  assert.equal(rows[1][2], '\'=HYPERLINK("x")')
  assert.equal(rows[1][3], 'a, "b"\nc')
  assert.equal(toCSV([], 'ru', ru).split('\r\n').length, 2)
})
test('file name follows answers, language and date', () => {
  const day = new Date('2027-01-01T12:00:00Z')
  assert.equal(csvName('ru', {topic: 'housing', person: 'family', time: 'soon'}, day), 'canada-social-housing-family-soon-ru-2027-01-01.csv')
  assert.equal(csvName('en', {topic: ''}, day), 'canada-social-en-2027-01-01.csv')
})
