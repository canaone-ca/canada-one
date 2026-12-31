export const topics = ['housing','health','benefits','seniors','access']
export const people = ['solo','family','older','new']
export const timing = ['soon','plan']

// A general service is open to every profile. Timing determines order.
export function match(programs, {topic, person, time}) {
  const score = p => Number(p.time === time) * 2 + Number(p.people.includes(person))
  return programs.filter(p => p.topic === topic && (!p.people.length || p.people.includes(person)))
    .sort((a,b) => score(b) - score(a))
}

export function progress(program, checked) {
  const keys = [...program.ru.docs, ...program.ru.steps].map((_, index) => program.id + ':' + index)
  return {keys, done:keys.filter(key => checked.has(key)).length, total:keys.length}
}

// Spreadsheet cell: quote when needed, neutralise formula prefixes (see below).
function cell(value) {
  let s = String(value ?? '')
  // Formula prefixes: = + - at-sign (code 64), tab, carriage return.
  if (/^[=+\-\t\r]/.test(s) || s.charCodeAt(0) === 64) s = "'" + s
  return /[",;\n\r]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s
}

// CSV for spreadsheets (UTF-8 with BOM, CRLF). Labels come from strings.js.
export function toCSV(items, lang, t, checked = new Set()) {
  const head = [t.csvNo, t.csvCategory, t.csvProgram, t.csvDescription, t.audience, t.csvTiming, t.docs, t.steps, t.done]
  const rows = items.map((p, index) => {
    const d = p[lang], {done, total} = progress(p, checked)
    return [index + 1, t[p.topic], d.title, d.description, p.people.map(id => t[id]).join(', ') || t.everyone,
      t[p.time === 'soon' ? 'urgent' : 'later'], d.docs.join(' • '), d.steps.join(' • '), done + '/' + total]
  })
  return String.fromCharCode(0xfeff) + [head, ...rows].map(r => r.map(cell).join(',')).join('\r\n') + '\r\n'
}

export function csvName(lang, answers, date = new Date()) {
  const day = date.toISOString().slice(0, 10)
  const parts = ['canada-social', ...['topic', 'person', 'time'].map(k => answers?.[k]).filter(Boolean), lang, day]
  return parts.join('-') + '.csv'
}
