export const trafficColors = ['#008363', '#bf6800', '#df3824']
export const escapeText = value => String(value).replace(/[&<>"']/g,
  char => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'}[char]))

const positions = {
  top:[0,-22,'middle'], bottom:[0,34,'middle'], left:[-20,6,'end'],
  right:[20,6,'start'], topLeft:[-17,-20,'end'], topRight:[17,-20,'start']
}

const terrain = `<defs>
  <pattern id="grid" width="70" height="48" patternUnits="userSpaceOnUse" patternTransform="rotate(-12)">
    <rect width="70" height="48" fill="#ecf1f3"/>
    <path d="M0 48V0H70" fill="none" stroke="#fff" stroke-width="8"/>
    <path d="M35 0V48" stroke="#fff" stroke-width="2"/>
  </pattern>
  <pattern id="trees" width="20" height="20" patternUnits="userSpaceOnUse">
    <rect width="20" height="20" fill="#cfe9d7"/>
    <circle cx="7" cy="8" r="3" fill="#b9ddc7"/>
  </pattern>
</defs>
<rect width="640" height="540" fill="url(#grid)"/>
<path d="M0 80L92 58L80 0H0ZM75 275L108 299 66 330H17V275ZM433 361H503V466H433ZM255 55L303 45V8H255Z" fill="url(#trees)"/>
<path d="M535 -5C500 64 596 87 525 150S342 191 334 292 147 344 101 392 145 484 117 545" fill="none" stroke="#fff" stroke-width="32"/>
<path d="M535 -5C500 64 596 87 525 150S342 191 334 292 147 344 101 392 145 484 117 545" fill="none" stroke="#b3deee" stroke-width="25"/>
<path d="M640 386Q600 400 595 453T467 540H640Z" fill="#b3deee"/>
<g fill="#446581" transform="translate(602 22)"><path d="M0 -20L-9 9 0 4 9 9Z"/><text y="20" text-anchor="middle" font-size="16" font-weight="800">N</text></g>`

export function cityMap(network, roads, hour, selected, lang, label) {
  const links = roads.roads.map(road => {
    const color = trafficColors[road.levels[hour]]
    return `<g fill="none" stroke-linejoin="round"><path d="${escapeText(road.path)}" stroke="white" stroke-width="15"/>
      <path d="${escapeText(road.path)}" stroke="${color}" stroke-width="10"/>
      <path d="${escapeText(road.path)}" stroke="white" stroke-width="2" stroke-dasharray="10 9"/></g>`
  }).join('')
  const tracks = network.lines.map(line => {
    const points = line.stops.map(id => {
      const s = network.stations.find(s => s.id === id)
      return [s.x, s.y].join(',')
    }).join(' ')
    return `<g fill="none" stroke-linejoin="round"><polyline points="${escapeText(points)}" stroke="white" stroke-width="16"/>
      <polyline points="${escapeText(points)}" stroke="${escapeText(line.color)}" stroke-width="10"/></g>`
  }).join('')
  const stops = network.stations.map(s => {
    const lines = network.lines.filter(l => l.stops.includes(s.id))
    const [x,y,anchor] = positions[s.label]
    const transfer = lines.length > 1
    const name = escapeText(s[lang])
    return `<g transform="translate(${Number(s.x)} ${Number(s.y)})" role="button" class="stop"
      tabindex="0" data-stop="${escapeText(s.id)}" aria-pressed="${s.id === selected}"
      aria-label="${name} · ${lines.map(l => escapeText(l.id)).join(' / ')}">
      <circle r="33" fill="transparent"/>
      <circle class="ring" r="21"/>
      <circle r="${transfer ? 13 : 10}" fill="white" stroke="${transfer ? '#132942' : escapeText(lines[0].color)}" stroke-width="5"/>
      ${transfer ? '<circle r="5" fill="#132942"/>' : ''}
      <text x="${x}" y="${y}" text-anchor="${anchor}">${name}</text>
    </g>`
  }).join('')
  return `<svg class="city" viewBox="0 0 640 540" role="group" aria-label="${label}">${terrain}${links}${tracks}${stops}</svg>`
}
