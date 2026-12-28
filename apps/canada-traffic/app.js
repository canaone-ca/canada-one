import {initialLanguage, applyLanguage} from './language.js';
import {copy} from './strings.js'
import {cityMap, escapeText as esc, trafficColors} from './map.js'
import {route, drive, schedule, compareHomes, clock, tripParams, readTrip} from './model.js'

const $ = selector => document.querySelector(selector)
const main = $('main')
const icons = {
  now:'M3 5l6-3 6 3 6-3v17l-6 3-6-3-6 3z M9 2v17 M15 5v17',
  trip:'M7 5h10a3.5 3.5 0 010 7H7a3.5 3.5 0 000 7h10 M3 5a2 2 0 104 0 2 2 0 10-4 0 M17 19a2 2 0 104 0 2 2 0 10-4 0',
  rent:'M2 11l10-9 10 9 M5 10v11h5v-7h4v7h5V10',
  help:'M22 12a10 10 0 11-20 0 10 10 0 1120 0 M9 9a3 3 0 116 0c0 3-3 2-3 5 M12 17v.2',
  swap:'M3 7h18l-4-4 M21 17H3l4 4'
}
const icon = id => `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="${icons[id]}"/></svg>`
const [network, fares, roads, rentals] = await Promise.all(['network','fares','roads','rentals'].map(async name => {
  const response = await fetch('data/' + name + '.json')
  if (!response.ok) throw new Error(name)
  return response.json()
})).catch(() => {
  const failedLanguage = initialLanguage('ru'); applyLanguage(failedLanguage);
  document.title = failedLanguage === 'ru' ? 'Транспорт · Canada One' : 'Traffic · Canada One';
  main.textContent = failedLanguage === 'ru' ? 'Проверьте файлы данных.' : 'Check the data files.'
  return []
})
const state = {lang:'ru', page:'now', station:'bc', hour:8, from:'bc', to:'ac', time:'08:15',
  mode:'depart', work:'ac', days:5, sort:'total'}
try {
  if (localStorage.getItem('traffic-lang') === 'en') state.lang = 'en'
} catch {}
let t
const station = id => network.stations.find(s => s.id === id)
state.lang = initialLanguage(state.lang)
const name = item => esc(item[state.lang])
const money = cents => {
  const price = (cents / 100).toLocaleString(state.lang === 'ru' ? 'ru-RU' : 'en-CA',
    {minimumFractionDigits: cents % 100 ? 2 : 0, maximumFractionDigits:2})
  return state.lang === 'ru' ? price + ' $' : '$' + price
}
const distance = km => km.toLocaleString(state.lang, {minimumFractionDigits:1, maximumFractionDigits:1})
const lineTag = l => `<b class="tag" style="background:${esc(l.color)}">${esc(l.id)}</b>`
const options = (key, pairs) => `<select id="${key}">${pairs.map(([value, label]) =>
  `<option value="${esc(value)}" ${state[key] === value ? 'selected' : ''}>${label}</option>`).join('')}</select>`
const stationField = key => `<label>${t[key]}${options(key,network.stations.map(s => [s.id,name(s)]))}</label>`

function mapPanel() {
  const s = station(state.station)
  const lines = network.lines.filter(l => l.stops.includes(s.id))
  const lineList = lines.map(l => `<span>${lineTag(l)} ${name(l)}</span>`).join('')
  return `<section class="layout">
    <div class="panel map">
      <div class="maphead"><h2>${t.city}</h2><label>${t.hour}${options('hour',
        Array.from({length:24},(_,i) => [i,clock(i*60)]))}</label></div>
      ${cityMap(network, roads, state.hour, state.station, state.lang, t.network)}
      <div class="legend" aria-label="${t.metro}">${network.lines.map(l => `<span>${lineTag(l)} ${name(l)}</span>`).join('')}</div>
    </div>
    <aside>
      <section class="panel selected" aria-live="polite">
        <small>${t.zone} ${Number(s.zone)}</small><h2>${name(s)}</h2>
        <div class="legend">${lineList}</div>
        <p>${lines.length > 1 ? t.transfer + ' · ' + fares.transferMinutes + ' ' + t.min : t.noTransfer}</p>
        <div class="actions"><button id="start">${t.start}</button><button id="end">${t.end}</button></div>
        <button id="plan" class="primary">${icon('trip')} ${t.plan}</button>
        <small>${t.select}</small>
      </section>
      <section class="panel roadlist"><h2>${t.roads} · ${clock(state.hour * 60)}</h2>
        ${roads.roads.map(road => {
          const level = road.levels[state.hour]
          return `<div><i style="background:${trafficColors[level]}"></i>${name(road)}<b>${t.levels[level]}</b></div>`
        }).join('')}
      </section>
    </aside>
  </section>`
}

function stamp(minute) {
  const day = minute < 0 ? t.yesterday : minute >= 1440 ? t.tomorrow : ''
  return clock(minute) + (day ? ' (' + day + ')' : '')
}

function tripPanel() {
  const fields = `<div class="panel fields journey">
    ${stationField('from')}<button id="swap" aria-label="${t.swap}">${icon('swap')}</button>${stationField('to')}
    <label>${t.mode}${options('mode',[['depart',t.depart],['arrive',t.arrive]])}</label>
    <label>${t.time}<input id="time" type="time" required value="${state.time}"></label>
  </div>`
  if (state.from === state.to) return fields + `<p role="status">${t.same}</p>`
  const [h,m] = state.time.split(':').map(Number)
  const time = h * 60 + m
  const arrive = state.mode === 'arrive'
  const fast = route(network, fares, state.from, state.to)
  const few = route(network, fares, state.from, state.to, true)
  const driveAt = (time,arrive) => drive(roads, fares, station(state.from), station(state.to), time, arrive)
  const carStart = arrive ? time - driveAt(time,true).minutes : time
  const car = driveAt(carStart,false)
  const row = (label, minutes) => `<li><span>${label}</span><b>${minutes} ${t.min}</b></li>`
  function card(key, trip) {
    const times = key === 'car' ? schedule(trip.minutes,carStart,false) : schedule(trip.minutes,time,arrive)
    const walk = row(t.walk,fares.walkMinutes)
    const steps = key === 'car'
      ? row(t.ride + ' · ' + distance(car.distance) + ' ' + t.km, car.driving) + row(t.parking, roads.parkingMinutes)
      : walk + trip.legs.map((leg,i) => {
        const line = network.lines.find(l => l.id === leg.line)
        const change = i ? row(t.transfer,fares.transferMinutes) : ''
        return change + row(`${lineTag(line)} ${name(station(leg.from))} → ${name(station(leg.to))}`,leg.minutes)
      }).join('') + walk
    return `<article class="panel" id="${key}">
      <h2>${t[key]}</h2><div class="summary"><b>${trip.minutes} ${t.min}</b>${money(trip.cents)}</div>
      <p class="times">${stamp(times.depart)} → ${stamp(times.arrival)}</p>
      <small>${key === 'car' ? t.parking + ' · ' + money(fares.parkingCents) : t.transfers + ' · ' + trip.transfers}</small>
      <ul>${steps}</ul>
    </article>`
  }
  return fields + `<details class="panel share">
    <summary>${t.share}</summary>
    <label>${t.link}<input id="trip-link" readonly></label>
    <button data-copy="trip-link">${t.copyLink}</button>
    <label>${t.summaryText}<textarea id="trip-summary" readonly rows="7"></textarea></label>
    <button data-copy="trip-summary">${t.copyText}</button>
    <span role="status"></span>
  </details><section class="results" aria-live="polite">${card('fast',fast)}
    ${few.transfers < fast.transfers ? card('few',few) : ''}${card('car',car)}</section>
    <p class="note">${t.estimate} CAD.</p>`
}

function rentPanel() {
  const homes = compareHomes(network, fares, rentals, state.work, state.days, state.sort)
  const fields = ['rentOnly','transit','total','daily']
  return `<div class="panel fields">
    ${stationField('work')}<label>${t.days}${options('days',Array.from({length:8},(_,i) => [i,i]))}</label>
    <label>${t.sort}${options('sort',[['total',t.byTotal],['daily',t.byDaily],['rent',t.byRent],['transit',t.byTransit]])}</label>
  </div><div class="panel table"><table>
    <thead><tr>${['home',...fields].map(key => `<th scope="col">${t[key]}</th>`).join('')}</tr></thead>
    <tbody>${homes.map((home,i) => `<tr><th scope="row">${!i ? `<em>${t.best}</em>` : ''}
      ${name(home)}<small>${name(station(home.station))}</small></th>
      ${[money(home.rent*100),money(home.transit),money(home.total),home.daily + ' ' + t.min]
        .map((value,j) => `<td><small>${t[fields[j]]}</small>${value}</td>`).join('')}</tr>`).join('')}</tbody>
  </table></div><p class="note">${t.note.replace(state.lang === 'ru' ? '4,33' : '4.33',fares.weeksPerMonth.toLocaleString(state.lang))}</p>`
}

function showPage(focus) {
  main.dataset.view = state.page
  main.innerHTML = ({now:mapPanel,trip:tripPanel,rent:rentPanel})[state.page]()
  if ($('#trip-link')) {
    const url = new URL(location.href)
    url.hash = ''
    url.search = tripParams(state)
    $('#trip-link').value = url.href
    const heading = station(state.from)[state.lang] + ' → ' + station(state.to)[state.lang]
    const cards = [...main.querySelectorAll('.results article')].map(card =>
      [...card.querySelectorAll('h2,.summary,.times,small,li')].map(el => el.innerText.replace(/\s+/g,' ')).join(' · '))
    $('#trip-summary').value = [t.demo + ' · CAD', heading, t[state.mode] + ' ' + state.time, ...cards].join('\n')
  }
  for (const button of document.querySelectorAll('nav button')) {
    if (button.dataset.page === state.page) button.setAttribute('aria-current','page')
    else button.removeAttribute('aria-current')
  }
  if (focus) $(focus)?.focus({preventScroll:true})
}
function render() {
  t = copy[state.lang]
  applyLanguage(state.lang);document.title = t.title + ' · Canada One'
  $('h1').textContent = t.title
  $('#demo').textContent = t.demo
  $('#offline').textContent = t.offline
  $('#languages').setAttribute('aria-label',t.lang)
  for (const lang of ['ru','en']) $('#'+lang).setAttribute('aria-pressed',String(lang === state.lang))
  $('#help').innerHTML = icon('help') + t.help
  $('dialog').setAttribute('aria-labelledby','instructions')
  $('dialog').innerHTML = `<h2 id="instructions">${t.how}</h2>${t.tips.map(tip => `<p>${tip}</p>`).join('')}
    <form method="dialog"><button class="primary">${t.close}</button></form>`
  $('nav').innerHTML = ['now','trip','rent'].map(key =>
    `<button data-page="${key}">${icon(key)} ${t[key]}</button>`).join('')
  showPage()
}

document.addEventListener('click', async event => {
  const target = event.target.closest('button,[data-stop]')
  if (!target) return
  const {id,dataset} = target
  if (dataset.copy) {
    const field = $('#'+dataset.copy)
    const status = $('.share [role="status"]')
    try {
      await navigator.clipboard.writeText(field.value)
      status.textContent = t.copied
    } catch {
      field.focus()
      field.select()
      status.textContent = t.manual
    }
    return
  }
  if (id === 'ru' || id === 'en') {
    state.lang = id
    try { localStorage.setItem('traffic-lang',id) } catch {}
    render()
  } else if (id === 'help') $('dialog').showModal()
  else if (dataset.page) {
    state.page = dataset.page
    showPage()
  } else if (dataset.stop) {
    state.station = dataset.stop
    showPage('[data-stop="' + CSS.escape(state.station) + '"]')
  } else if (id === 'swap') {
    ;[state.from,state.to] = [state.to,state.from]
    showPage('#swap')
  } else if (id === 'start' || id === 'end') {
    const key = id === 'start' ? 'from' : 'to'
    const other = key === 'from' ? 'to' : 'from'
    if (state[other] === state.station) state[other] = state[key]
    state[key] = state.station
    showPage('#'+id)
    const button = $('#'+id)
    button.textContent = '✓ ' + button.textContent
    $('#plan').textContent = name(station(state.from)) + ' → ' + name(station(state.to))
  } else if (id === 'plan') {
    state.page = 'trip'
    showPage('#from')
    window.scrollTo(0,0)
  }
})
main.addEventListener('keydown',event => {
  if (event.target.matches('[data-stop]') && ['Enter',' '].includes(event.key)) {
    event.preventDefault()
    event.target.dispatchEvent(new MouseEvent('click',{bubbles:true}))
  }
})
main.addEventListener('change',event => {
  const {id,value} = event.target
  if (!value) {
    event.target.value = state[id]
    return
  }
  state[id] = ['hour','days'].includes(id) ? Number(value) : value
  showPage('#'+id)
})
function connection() { $('#offline').hidden = navigator.onLine }
window.addEventListener('offline',connection)
window.addEventListener('online',connection)
connection()
if (network) {
  Object.assign(state, readTrip(location.search, network.stations))
  render()
}
if ('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js')
