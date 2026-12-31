import {initialLanguage, applyLanguage} from './language.js';
import {topics, people, timing, match, progress, toCSV, csvName} from './model.js'
import * as strings from './strings.js'

const $ = selector => document.querySelector(selector)
const main = $('main')
const key = 'canada-social-v1:' + location.pathname
let saved = {}, persistent = true
try {
  saved = JSON.parse(localStorage.getItem(key)) || {}
} catch { persistent = false }
let lang = initialLanguage(saved.lang === 'en' ? 'en' : 'ru')
let font = saved.font === 'large' ? 'large' : 'normal'
let checked = new Set(Array.isArray(saved.checked) ? saved.checked : [])
let t, programs, view = 'now', filter = 'all', selected, origin, answers = {}
const choices = {topic:topics,person:people,time:timing}
const questions = Object.keys(choices)
const screens = ['now','person','time','results']

function status() {
  $('#offline').hidden = navigator.onLine
  $('#offline').textContent = t.offline
  $('#warning').hidden = persistent
  $('#warning').textContent = t.storage
}
function save() {
  try {
    localStorage.setItem(key,JSON.stringify({lang,font,checked:[...checked]}))
    persistent = true
  } catch { persistent = false }
  status()
}

function el(parent, tag, text, cls) {
  const node = document.createElement(tag)
  if (text) node.textContent = text
  if (cls) node.className = cls
  parent.append(node)
  return node
}
function button(parent, text, fn, cls) {
  const node = el(parent,'button',text,cls)
  node.onclick = fn
  return node
}
function heading(text) {
  const title = el(main,'h2',text)
  title.tabIndex = -1
}
function go(next, focus) {
  view = next
  render()
  const target = focus ? document.getElementById(focus) : $('h2')
  target.focus({preventScroll:true})
  if (focus) target.scrollIntoView({block:'center'})
  else window.scrollTo(0,0)
}

function wizard(index) {
  const question = questions[index]
  el(main,'p',t.step+' '+(index+1)+' '+t.of+' 3','eyebrow')
  const track = el(main,'div',null,'track')
  el(track,'span').style.width = ((index+1)/3*100)+'%'
  heading(t[question])
  if (!index) el(main,'p',t.intro)
  const grid = el(main,'div',null,'choices')
  for (const id of choices[question]) {
    const option = button(grid,t[id],()=>{
      answers[question] = id
      go(screens[index+1])
    })
    option.id = 'option-'+id
    const arrow = el(option,'span','→')
    arrow.setAttribute('aria-hidden','true')
  }
  if (index) button(main,t.back,()=>go(screens[index-1],'option-'+answers[questions[index-1]]),'back')
}

function directory() {
  const result = view === 'results'
  heading(t[view])
  if (result) {
    el(main,'p',questions.map(q => t[answers[q]]).join(' · '))
    button(main,t.again,()=>go('now'),'back')
  } else {
    const label = el(main,'label',t.topic,'filter')
    const select = el(label,'select')
    select.id = 'filter'
    for (const id of ['all',...topics]) el(select,'option',t[id]).value = id
    select.value = filter
    select.onchange = () => { filter = select.value; update() }
  }
  const tools = el(main,'div',null,'actions listtools')
  const csv = button(tools,t.csv,()=>{
    const blob = new Blob([toCSV(current,lang,t,checked)],{type:'text/csv;charset=utf-8'})
    const link = document.createElement('a')
    link.href = URL.createObjectURL(blob)
    link.download = csvName(lang,result ? answers : {topic:filter==='all'?'':filter})
    document.body.append(link); link.click(); link.remove()
    setTimeout(()=>URL.revokeObjectURL(link.href),1000)
    note.textContent = t.csvDone
  })
  csv.id = 'csv'
  button(tools,t.printList,()=>{
    document.body.classList.add('printing-list')
    window.print()
    setTimeout(()=>document.body.classList.remove('printing-list'),0)
  },'primary').id = 'print-list'
  const note = el(main,'p',t.listHint,'hint')
  note.setAttribute('role','status')
  const count = el(main,'p',null,'eyebrow')
  count.setAttribute('role','status')
  const list = el(main,'div',null,'cards')
  const sheet = el(main,'section',null,'printlist')
  let current = []
  function printable(items) {
    sheet.replaceChildren()
    const when = new Intl.DateTimeFormat(lang==='ru'?'ru-CA':'en-CA',{dateStyle:'long'}).format(new Date())
    el(sheet,'p',(result ? questions.map(q => t[answers[q]]).join(' · ') : t[filter])+' · '+t.printedOn+' '+when,'eyebrow')
    items.forEach((p,index) => {
      const data = p[lang], {keys} = progress(p,checked)
      const box = el(sheet,'article')
      el(box,'h3',(index+1)+'. '+data.title)
      el(box,'p',t[p.topic]+' · '+t.audience+': '+(p.people.map(id=>t[id]).join(', ') || t.everyone))
      el(box,'p',data.description)
      for (const section of ['docs','steps']) {
        el(box,'h4',t[section])
        const ul = el(box,'ul')
        for (const text of data[section]) el(ul,'li',(checked.has(keys.shift())?'☑ ':'☐ ')+text)
      }
    })
  }
  function update() {
    const items = result ? match(programs,answers) : programs.filter(p => filter === 'all' || p.topic === filter)
    current = items
    printable(items)
    csv.disabled = !items.length
    list.replaceChildren()
    count.textContent = items.length ? t.found+' · '+items.length : t.empty
    for (const p of items) {
      const card = el(list,'article')
      const data = p[lang]
      el(card,'span',t[p.topic],'eyebrow')
      el(card,'h3',data.title)
      el(card,'p',data.description)
      if (result) {
        const profile = p.people.length ? t[answers.person] : t.reason
        el(card,'p',t.why+': '+profile+' · '+t[p.time==='soon'?'urgent':'later'],'reason')
      }
      const {done,total} = progress(p,checked)
      const open = button(card,t.more+' · '+done+'/'+total,()=>{
        origin = view
        selected = p
        go('detail')
      })
      open.id = 'open-'+p.id
      open.setAttribute('aria-label',open.textContent+' — '+data.title)
    }
  }
  update()
}

function detail() {
  const p = selected, data = p[lang]
  el(main,'p',t[p.topic],'eyebrow')
  heading(data.title)
  el(main,'p',data.description)
  el(main,'p',t.audience+': '+(p.people.map(id=>t[id]).join(', ') || t.everyone))
  const live = el(main,'p',null,'reason')
  live.setAttribute('role','status')
  function update() {
    const {done,total} = progress(p,checked)
    live.textContent = t.done+' '+done+' '+t.of+' '+total
  }
  update()
  const {keys} = progress(p,checked)
  for (const section of ['docs','steps']) {
    el(main,'h3',t[section])
    for (const text of data[section]) {
      const label = el(main,'label',null,'check')
      const box = el(label,'input')
      const id = keys.shift()
      box.type = 'checkbox'
      box.checked = checked.has(id)
      box.onchange = () => {
        if (box.checked) checked.add(id)
        else checked.delete(id)
        save()
        update()
        hint.hidden = !persistent
      }
      el(label,'span',text)
    }
  }
  const hint = el(main,'p',t.saved,'hint')
  hint.hidden = !persistent
  const actions = el(main,'div',null,'actions')
  button(actions,t.print,()=>window.print(),'primary').id = 'print'
  button(actions,t.back,()=>go(origin,'open-'+p.id),'back')
}

function render() {
  t = strings[lang]
  applyLanguage(lang);document.documentElement.className = font
  document.title = t.title+' · Canada One'
  $('h1').textContent = t.title
  $('#skip').textContent = t.skip
  $('#demo').replaceChildren()
  el($('#demo'),'strong',t.demo)
  $('#demo').append(' '+t.note)
  for (const group of ['language','font']) $('#'+group).setAttribute('aria-label',t[group])
  for (const id of ['normal','large','ru','en']) {
    const control = $('#'+id)
    control.setAttribute('aria-pressed',String(id===lang || id===font))
    if (t[id]) control.setAttribute('aria-label',t[id])
  }
  const active = (view==='detail'?origin:view)==='catalog'?'catalog':'now'
  for (const id of ['now','catalog']) {
    $('#'+id).textContent = t[id]
    $('#'+id).setAttribute('aria-current',id===active?'page':'false')
  }
  status()
  main.dataset.view = view
  main.replaceChildren()
  if (!programs) return heading(t.failure)
  if (view === 'detail') detail()
  else if (['results','catalog'].includes(view)) directory()
  else wizard(screens.indexOf(view))
}
for (const id of ['ru','en','normal','large']) {
  $('#'+id).onclick = ()=>{
    if (['ru','en'].includes(id)) lang = id
    else font = id
    render()
    save()
  }
}
for (const id of ['now','catalog']) $('#'+id).onclick = ()=>go(id)
window.addEventListener('offline',()=>t && status())
window.addEventListener('online',()=>t && status())
if ('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js').catch(()=>{})
try {
  const {url} = await (await fetch('config.json')).json()
  const data = await (await fetch(url)).json()
  if (Array.isArray(data)) programs = data
} catch { programs = null }
render()
