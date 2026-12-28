import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {cities, compareWeek, otherCity, valid, degrees, feelsLike, tips, alerts, skies} from '../model.js'
import {copy, translate} from '../strings.js'

const data = JSON.parse(readFileSync(new URL('../data/weather.json',import.meta.url)))
test('six complete forecasts, 24 hours and seven days', () => {
  assert.deepEqual(Object.keys(data.cities).sort(),[...cities].sort())
  assert.equal(valid(data),true)
})
test('invalid inputs fail validation', () => {
  for (const breakInput of [
    d=>delete d.cities.Ottawa, d=>d.date='2026-02-29', d=>d.hour=24,
    d=>d.cities.Toronto.hourly.pop(), d=>d.cities.Calgary.week.pop(),
    d=>d.cities.Montreal.hourly[3].sky='mist', d=>d.cities.Edmonton.wind=-3,
    d=>d.cities.Vancouver.hourly[0].pop=101, d=>d.cities.Toronto.humidity='50',
    d=>d.cities.Toronto.week[1].low=50, d=>d.cities.Ottawa.hourly[4].temp=null
  ]) {
    const bad = structuredClone(data)
    breakInput(bad)
    assert.equal(valid(bad),false,String(breakInput))
  }
  assert.equal(valid(null),false)
})
test('clothing thresholds use Celsius, percent and km/h', () => {
  assert.deepEqual(tips(-10,50,30),['layers','waterproof','hood'])
  assert.deepEqual(tips(-9,49,0),['coat','dry','normal'])
  assert.equal(tips(0,0,0)[0],'coat')
  assert.equal(tips(1,0,0)[0],'jacket')
  assert.equal(tips(14,0,0)[0],'jacket')
  assert.equal(tips(15,0,0)[0],'light')
})
test('weather alerts and units', () => {
  assert.deepEqual(alerts(data.cities.Toronto),['snowAlert'])
  assert.deepEqual(alerts(data.cities.Ottawa),['none'])
  assert.deepEqual(alerts(data.cities.Edmonton),['coldAlert'])
  assert.deepEqual(alerts(data.cities.Calgary),['windAlert'])
  assert.deepEqual(alerts(data.cities.Vancouver),['rainAlert'])
  assert.equal(degrees(-4,'f'),25)
  assert.equal(degrees(-4,'c'),-4)
})
test('toggle language in both directions', () => {
  assert.deepEqual(['ru','en','ru'].map(lang=>translate(lang,'now')),['Сейчас','Now','Сейчас'])
})
test('every string and all generated keys have both translations', () => {
  const app = readFileSync(new URL('../app.js',import.meta.url),'utf8')
  const keys = [...Object.keys(copy),...skies,...Array.from(app.matchAll(/tr\('([a-zA-Z]+)'\)/g),m=>m[1]),
    ...cities.flatMap(city=>alerts(data.cities[city])),
    ...[-10,0,1,15].flatMap(t=>[...tips(t,50,30),...tips(t,0,0)])]
  for (const key of keys) {
    for (const lang of ['ru','en']) assert.ok(translate(lang,key).trim(),key)
  }
})
test('city names and page title in both languages', () => {
  assert.deepEqual(cities.map(c=>translate('ru',c)),['Торонто','Калгари','Ванкувер','Монреаль','Оттава','Эдмонтон'])
  assert.deepEqual(cities.map(c=>translate('en',c)),cities)
  assert.deepEqual(['ru','en'].map(lang=>translate(lang,'weather')+' · Canada One'),
    ['Погода · Canada One','Weather · Canada One'])
  assert.match(readFileSync(new URL('../index.html',import.meta.url),'utf8'),/<title>Погода · Canada One<\/title>/)
})
test('Canadian wind chill and clothing thresholds', () => {
  assert.equal(feelsLike(1,30),1)
  assert.equal(feelsLike(-10,0),-10)
  assert.equal(feelsLike(-10,4),-12)
  assert.equal(feelsLike(0,5),-2)
  assert.equal(feelsLike(-4,22),-11)
  assert.deepEqual(tips(-4,80,22),['layers','waterproof','hood'])
  assert.deepEqual(tips(-3,49,22),['coat','dry','normal'])
  assert.deepEqual(tips(-10,49,0),['layers','dry','normal'])
  assert.equal(tips(1,49,29)[2],'normal')
  assert.equal(tips(1,49,30)[2],'hood')
})

test('Toronto and Calgary compare seven daily highs and precipitation chances', () => {
  const a = data.cities.Toronto.week, b = data.cities.Calgary.week
  const rows = compareWeek(a,b,'c')
  assert.equal(rows.length,7)
  assert.equal(rows[0].high,-9)
  assert.equal(rows[0].pop,-80)
  assert.equal(compareWeek(a,b,'f')[0].high,-16)
  for (const [i,row] of rows.entries()) {
    assert.equal(row.high,b[i].high-a[i].high)
    assert.equal(row.pop,b[i].pop-a[i].pop)
  }
  assert.equal(compareWeek(b,a,'c')[0].pop,80)
  assert.equal(compareWeek(a,a,'f')[0].high,0)
})
test('daily precipitation is optional, zero is distinct from missing', () => {
  const sample = structuredClone(data)
  const a = sample.cities.Toronto.week, b = sample.cities.Calgary.week
  delete a[0].pop
  assert.ok(valid(sample))
  assert.equal(compareWeek(a,b,'c')[0].pop,null)
  for (const value of [-1,101,null,'0',0.5]) {
    a[0].pop = value
    assert.equal(valid(sample),false)
  }
  a[0].pop = 0
  b[0].pop = 100
  assert.ok(valid(sample))
  assert.equal(compareWeek(a,b,'c')[0].pop,100)
})
test('restore only distinct supported city pairs', () => {
  assert.equal(otherCity('Toronto','Vancouver'),'Vancouver')
  assert.equal(otherCity('Toronto','Toronto'),'Calgary')
  assert.equal(otherCity('Calgary','unknown'),'Toronto')
})
