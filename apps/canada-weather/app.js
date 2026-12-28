import {initialLanguage, applyLanguage} from './language.js';
import {cities, compareWeek, otherCity, valid, degrees, feelsLike, tips, alerts} from './model.js'
import {translate} from './strings.js'

const $ = selector => document.querySelector(selector)
const main = $('main')
const pages = ['now','hourly','week','compare','alerts','wear']
const paths = {
  clear:'M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0',
  cloud:'M6 17a4 4 0 0 1 0-8 6 6 0 0 1 12 0 4 4 0 0 1 0 8Z',
  snow:'M12 2v20M3.3 7l17.4 10m0-10L3.3 17M9 4l3 3 3-3M9 20l3-3 3 3M4 10l4-1-1-4m10 14-1-4 4-1M4 14l4 1-1 4M17 5l-1 4 4 1',
  rain:'M6 14a4 4 0 0 1 0-8 6 6 0 0 1 12 0 4 4 0 0 1 0 8ZM8 17l-1 3m6-3-1 4m6-4-1 3',
  hourly:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M12 6v6l4 2',
  week:'M3 5h18v16H3ZM3 10h18M8 3v4m8-4v4M8 15h1m5 0h1',
  compare:'M3 7h17l-4-4M21 17H4l4 4',
  alerts:'M12 3 2 21h20ZM12 10v4m0 3v.2',
  wear:'M8 3a4 4 0 0 0 8 0l6 4-3 5-2-1v10H7V11l-2 1-3-5Z',
  wind:'M3 8h10a3 3 0 1 0-3-3M2 12h17a2.5 2.5 0 1 0-2-4M4 16h10a3 3 0 1 1-3 3',
  humidity:'M12 2Q5 11 5 15a7 7 0 0 0 14 0Q19 11 12 2ZM9 15q0 3 3 3',
  pop:'M2 12a10 9 0 0 1 20 0ZM12 12v7a2 2 0 0 1-4 0M12 2v1',
  moon:'M19 16A10 10 0 0 1 8 4a9 9 0 1 0 11 12Z'
}
const icon = name => `<svg class="${name}" viewBox="0 0 24 24" aria-hidden="true"><path d="${paths[name]}"/></svg>`
const state = {city:'Toronto',other:'Calgary',lang:'ru',unit:'c'}
for (const [k, allowed] of Object.entries({city:cities,other:cities,lang:['ru','en'],unit:['c','f']})) {
  try {
    const value = localStorage.getItem('weather.' + k)
    if (allowed.includes(value)) state[k] = value
  } catch {}
}
state.other = otherCity(state.city,state.other)
let page = 'now', data, error = false
state.lang = initialLanguage(state.lang)
const tr = key => translate(state.lang,key)
const temp = t => String(degrees(t,state.unit)).replace('-', '−') + '°'
const hour = i => (data.hour+i)%24
const time = i => String(hour(i)).padStart(2,'0') + ':00'
const date = i => new Date(Date.parse(data.date)+i*86400000).toLocaleDateString(state.lang === 'ru' ? 'ru' : 'en-CA',
  {weekday:'short', day:'numeric', month:'short',timeZone:'UTC'})
function select(key,value) {
  if (key === 'city' && value === state.other) {
    state.other = state.city
    try { localStorage.setItem('weather.other',state.other) } catch {}
  }
  state[key] = value
  try { localStorage.setItem('weather.'+key,value) } catch {}
  render()
}

for (const city of cities) $('#city').add(new Option(city,city))
$('#other').onchange = e => select('other',e.target.value)
$('#city').onchange = e => select('city',e.target.value)
for (const id of ['ru','en','c','f']) $('#'+id).onclick = () => select(id.length===1?'unit':'lang',id)
function connectivity() {
  $('#offline').hidden = navigator.onLine
  $('#offline').textContent = tr('offline')
}
addEventListener('online', connectivity)
addEventListener('offline', connectivity)
function navigate(target) {
  page = target
  render()
  $('[data-page="'+page+'"]').focus()
}
document.addEventListener('click', e => {
  const button = e.target.closest('[data-page]')
  if (button) navigate(button.dataset.page)
})
function render() {
  applyLanguage(state.lang);document.title = tr('weather') + ' · Canada One'
  $('h1').textContent = tr('weather')
  $('#demo').textContent = tr('demo')
  for (const option of $('#city').options) option.text = data?.cities[option.value]?.[state.lang] || tr(option.value)
  $('#city').value = state.city
  $('#pair').hidden = page !== 'compare'
  $('#pair label').textContent = tr('second')
  $('#other').replaceChildren(...Array.from($('#city').options)
    .filter(option => option.value !== state.city).map(option => new Option(option.text,option.value)))
  $('#other').value = state.other
  for (const [id,label] of Object.entries({city:'city',units:'unit',languages:'language'}))
    $('#'+id).setAttribute('aria-label',tr(label))
  for (const id of ['ru','en','c','f']) $('#'+id).setAttribute('aria-pressed',String([state.lang,state.unit].includes(id)))
  connectivity()
  $('nav').innerHTML = pages.map(p => `<button data-page="${p}" aria-current="${page===p?'page':'false'}">${icon(p==='now'?'clear':p)}${tr(p)}</button>`).join('')
  if (!data) {
    main.textContent = tr(error?'failed':'loading')
    if (error) {
      const button = document.createElement('button')
      button.textContent = tr('retry')
      button.onclick = () => location.reload()
      main.append(button)
    }
    return
  }
  const d = data.cities[state.city]
  const {sky,temp:t,pop} = d.hourly[0]
  const day = d.week[0]
  const values = {wind:d.wind+' '+tr('km'),humidity:d.humidity+'%',pop:pop+'%',feels:temp(feelsLike(t,d.wind))}
  const conditions = (s,i) => icon(s==='clear' && (hour(i)>=17 || hour(i)<8)?'moon':s)
  const hours = n => `<div class="hours ${n===6?'preview':''}">${d.hourly.slice(0,n).map((v,i)=>`
    <div><small>${i===0?tr('now'):time(i)}</small>${conditions(v.sky,i)}<b>${temp(v.temp)}</b>
    <small>${tr(v.sky)}</small><span aria-label="${tr('pop')}">${icon('humidity')}${v.pop}%</span></div>`).join('')}</div>`
  const headline = key => `<div class="heading"><h2>${tr(key)}</h2><small>${date(0)} · ${time(0)} · ${tr('local')}</small></div>`
  const comparison = () => {
    const rows = compareWeek(d.week,data.cities[state.other].week,state.unit)
    const signed = n => (n > 0 ? '+' : '') + String(n).replace('-', '−')
    const cell = v => `<td><b>${temp(v.high)}</b><small>${v.pop === undefined ? '—' : v.pop+'%'}</small></td>`
    return `<table id="comparison">
      <caption>${tr('metrics')} (${tr(state.other)} − ${tr(state.city)}).</caption>
      <thead><tr>${['day',state.city,state.other,'difference'].map(k=>`<th scope="col">${tr(k)}</th>`).join('')}</tr></thead>
      <tbody>${rows.map(({first,second,high,pop},i)=>`<tr>
        <th scope="row">${date(i)}</th>${cell(first)}${cell(second)}
        <td><b>${signed(high)}°</b><small>${pop === null ? '—' : signed(pop)+' '+tr('points')}</small></td>
      </tr>`).join('')}</tbody></table>` +
      (rows.some(row => row.pop === null) ? `<p>${tr('missing')}</p>` : '')
  }
  const views = {
    compare:comparison,
    now:()=>`<section class="hero"><small>${date(0)} · ${time(0)}</small>
      <div class="reading">${temp(t)}${conditions(sky,0)}</div><h2>${tr(sky)}</h2>
      <p>${tr('feels')} ${values.feels}</p><p>${tr('hi')} ${temp(day.high)} &nbsp; ${tr('lo')} ${temp(day.low)}</p></section>
      <section class="stats">${['pop','wind','humidity'].map(k=>`<div>${icon(k)}<small>${tr(k)}</small><b>${values[k]}</b></div>`).join('')}</section>
      <div class="heading"><h2>${tr('next')}</h2><button data-page="hourly">${tr('all')} →</button></div>${hours(6)}`,
    hourly:()=>headline('full')+hours(24),
    week:()=>headline('days')+`<section class="weeklist">${d.week.map((v,i)=>`<div><b>${i?date(i):tr('today')}</b><span>${icon(v.sky)}${tr(v.sky)}</span>
      <small>${temp(v.low)}</small><i style="--left:${(v.low+70)/3}%;--width:${(v.high-v.low)*2+8}%"></i><b>${temp(v.high)}</b></div>`).join('')}</section>`,
    alerts:()=>headline('alerts')+`<section class="cards">${alerts(d).map(key=>`<article>${icon('alerts')}<p>${tr(key)}</p></article>`).join('')}</section><p>${tr('warning')}</p>`,
    wear:()=>headline('wear')+`<section class="cards">${tips(t,pop,d.wind).map((key,i)=>{
      const metric = ['feels','pop','wind'][i]
      return `<article>${icon(i?metric:'wear')}<div><small>${tr(metric)} · ${values[metric]}</small><p>${tr(key)}</p></div></article>`
    }).join('')}</section>`
  }
  main.innerHTML = views[page]()
  main.dataset.view = page
}
render()
if ('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js').catch(()=>{})
async function json(url) {
  const response = await fetch(url)
  if (!response.ok) throw Error()
  return response.json()
}
try {
  const source = await json('config.json')
  const result = await json(source.url)
  if (!valid(result)) throw Error()
  data = result
} catch { error = true }
render()
