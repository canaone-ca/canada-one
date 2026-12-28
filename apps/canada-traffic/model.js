export function hourAt(minute) {
  return Math.floor(((minute % 1440) + 1440) % 1440 / 60)
}

export function clock(minute) {
  const part = n => String(n).padStart(2, '0')
  return part(hourAt(minute)) + ':' + part(((minute % 60) + 60) % 60)
}

export function fare(from, to, fares) {
  if (from.id === to.id) return 0
  return fares.baseCents + Math.abs(from.zone - to.zone) * fares.perZoneCents
}

// Each (station, last line) is a separate vertex. The next edge can change lines.
export function route(network, fares, from, to, fewer = false) {
  const station = id => network.stations.find(s => s.id === id)
  const compare = (a, b) => fewer
    ? a.transfers - b.transfers || a.minutes - b.minutes
    : a.minutes - b.minutes || a.transfers - b.transfers
  const queue = [{id:from, line:null, minutes:2 * fares.walkMinutes, transfers:0, steps:[]}]
  const visited = new Set()
  while (queue.length) {
    queue.sort(compare)
    const current = queue.shift()
    const key = JSON.stringify([current.id, current.line])
    if (visited.has(key)) continue
    visited.add(key)
    if (current.id === to) {
      const legs = []
      for (const step of current.steps) {
        const last = legs.at(-1)
        if (last && last.line === step.line) {
          last.to = step.to
          last.minutes += step.minutes
        } else legs.push({...step})
      }
      return {minutes:current.minutes, transfers:current.transfers,
        cents:fare(station(from), station(to), fares), legs}
    }
    for (const line of network.lines) {
      const index = line.stops.indexOf(current.id)
      if (index < 0) continue
      const transfer = current.line !== null && current.line !== line.id ? 1 : 0
      for (const next of [index - 1, index + 1]) {
        const id = line.stops[next]
        if (id === undefined) continue
        const minutes = line.minutes[Math.min(index, next)]
        queue.push({id, line:line.id, minutes:current.minutes + minutes + transfer * fares.transferMinutes,
          transfers:current.transfers + transfer,
          steps:[...current.steps, {from:current.id, to:id, line:line.id, minutes}]})
      }
    }
  }
  throw new Error('Disconnected network')
}

export function schedule(minutes, time, arrive) {
  const depart = arrive ? time - minutes : time
  return {depart, arrival:depart + minutes}
}

// Count road minutes forwards or backwards, adjusting speed at each hour boundary.
export function drive(roads, fares, from, to, time, arrive) {
  const distance = (Math.abs(from.x - to.x) + Math.abs(from.y - to.y)) / roads.unitsPerKm
  let work = distance * roads.minutesPerKm
  let driving = 0
  while (work > 1e-8) {
    const minute = arrive ? time - roads.parkingMinutes - driving - 1 : time + driving
    const hour = hourAt(minute)
    const factor = roads.roads.reduce((sum, road) =>
      sum + roads.multipliers[road.levels[hour]], 0) / roads.roads.length
    if (!Number.isFinite(factor) || factor <= 0) throw new Error('Invalid traffic profile')
    work -= 1 / factor
    driving++
  }
  return {minutes:driving + roads.parkingMinutes, driving, distance,
    cents:Math.round(distance * fares.carCentsPerKm) + fares.parkingCents}
}

export function compareHomes(network, fares, rentals, destination, days, sort) {
  return rentals.map(home => {
    const trip = route(network, fares, home.station, destination)
    const transit = Math.round(trip.cents * 2 * days * fares.weeksPerMonth)
    return {...home, transit, total:home.rent * 100 + transit, daily:trip.minutes * 2}
  }).sort((a,b) => a[sort] - b[sort] || a.total - b.total || a.daily - b.daily)
}

export function tripParams({from, to, mode, time, lang}) {
  return new URLSearchParams({from, to, mode, time, lang}).toString()
}

export function readTrip(search, stations) {
  const params = new URLSearchParams(search)
  const [from, to, mode, time] = ['from','to','mode','time'].map(key => params.get(key))
  if (from === to || ![from,to].every(id => stations.some(s => s.id === id)) ||
      !['arrive','depart'].includes(mode) || !/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(time)) return null
  return {from, to, mode, time, page:'trip'}
}
