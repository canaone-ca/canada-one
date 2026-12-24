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
