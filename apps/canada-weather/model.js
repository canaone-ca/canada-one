export const cities = ['Toronto','Calgary','Vancouver','Montreal','Ottawa','Edmonton']
export const skies = ['clear','cloud','snow','rain']
const inRange = (v, min, max) => Number.isInteger(v) && min <= v && v <= max
const temperature = v => inRange(v, -70, 60)
const percent = v => inRange(v, 0, 100)
const series = (a, n, check) => Array.isArray(a) && a.length === n &&
  a.every(v => skies.includes(v?.sky) && check(v))

export function valid(data) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(data?.date) || !Number.isFinite(Date.parse(data.date)) ||
      new Date(data.date).toISOString().slice(0,10) !== data.date || !inRange(data.hour,0,23)) return false
  return cities.every(name => {
    const d = data.cities?.[name]
    return inRange(d?.wind,0,300) && percent(d.humidity) &&
      series(d.hourly,24,v => temperature(v.temp) && percent(v.pop)) &&
      series(d.week,7,v => temperature(v.low) && temperature(v.high) && v.low <= v.high &&
        (v.pop === undefined || percent(v.pop))) &&
      d.week[0].low <= d.hourly[0].temp && d.hourly[0].temp <= d.week[0].high
  })
}

// Canadian wind chill in Celsius, with wind speed in km/h.
export function feelsLike(temp, wind) {
  if (temp > 0 || wind === 0) return temp
  const chill = wind < 5
    ? temp + (-1.59 + 0.1345 * temp) * wind / 5
    : 13.12 + 0.6215 * temp + (-11.37 + 0.3965 * temp) * wind ** 0.16
  return Math.round(chill)
}

export function tips(actual, pop, wind) {
  const temp = feelsLike(actual, wind)
  const protect = wind >= 30 || (temp <= -10 && wind > 0)
  return [temp <= -10 ? 'layers' : temp <= 0 ? 'coat' : temp < 15 ? 'jacket' : 'light',
    pop >= 50 ? 'waterproof' : 'dry', protect ? 'hood' : 'normal']
}

export function alerts({hourly:[{temp,sky}], wind}) {
  const keys = []
  if (sky === 'snow' || sky === 'rain') keys.push(sky + 'Alert')
  if (temp <= -15) keys.push('coldAlert')
  if (wind >= 30) keys.push('windAlert')
  return keys.length ? keys : ['none']
}

export const degrees = (t, unit) => unit === 'f' ? Math.round(t * 9/5 + 32) : t

export function otherCity(city, preferred) {
  return cities.includes(preferred) && preferred !== city ? preferred : cities.find(c => c !== city)
}

export function compareWeek(a, b, unit) {
  return a.map((first,i) => {
    const second = b[i]
    return {first, second,
      high: degrees(second.high,unit) - degrees(first.high,unit),
      pop: percent(first.pop) && percent(second.pop) ? second.pop - first.pop : null}
  })
}
