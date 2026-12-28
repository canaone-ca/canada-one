import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {route, drive, schedule, fare, compareHomes, clock} from '../model.js'
const [network, fares, roads, rentals] = ['network','fares','roads','rentals']
  .map(name => JSON.parse(readFileSync(new URL('../data/' + name + '.json', import.meta.url))))
const station = id => network.stations.find(s => s.id === id)

test('fixture references, bidirectional travel and shortest path for all pairs', () => {
  const ids = network.stations.map(s => s.id)
  assert.equal(new Set(ids).size, 22)
  for (const line of network.lines) {
    assert.equal(line.stops.length - 1, line.minutes.length)
    assert.ok(line.stops.every(id => ids.includes(id)))
    assert.ok(line.minutes.every(n => Number.isInteger(n) && n > 0))
  }
  for (const road of roads.roads) {
    assert.equal(road.levels.length, 24)
    assert.ok(road.levels.every(level => roads.multipliers[level] > 0))
  }
  for (const a of ids) for (const b of ids) {
    const fast = route(network, fares, a, b)
    const few = route(network, fares, a, b, true)
    assert.ok(fast.minutes <= few.minutes && few.transfers <= fast.transfers)
    assert.equal(fast.minutes, route(network, fares, b, a).minutes)
    assert.equal(fast.minutes, 2 * fares.walkMinutes + fast.transfers * fares.transferMinutes +
      fast.legs.reduce((n, leg) => n + leg.minutes, 0))
  }
})
test('changing at Maple beats staying on C, with all walking and transfer minutes', () => {
  const trip = route(network, fares, 'bc', 'ac')
  assert.deepEqual(trip.legs, [
    {line:'B',from:'bc',to:'ab',minutes:6}, {line:'A',from:'ab',to:'ac',minutes:6}])
  assert.equal(trip.transfers, 1)
  assert.equal(trip.minutes, 23)
  const direct = route(network, fares, 'bc', 'ac', true)
  assert.equal(direct.minutes, 30)
  assert.equal(direct.transfers, 0)
})
test('base fare plus zone difference, no second ticket on transfer', () => {
  assert.equal(fare(station('c1'),station('ac'),fares),415)
  assert.equal(fare(station('ab'),station('ac'),fares),285)
  assert.equal(route(network, fares, 'bc', 'ac').cents,350)
  assert.equal(route(network, fares, 'bc', 'bc').cents,0)
})
test('round trip commute and monthly cents, including zero days', () => {
  const rows = compareHomes(network,fares,rentals,'ac',5,'total')
  const sail = rows.find(row => row.station === 'bc')
  assert.equal(sail.daily,46)
  assert.equal(sail.transit,15155)
  assert.equal(sail.total,153155)
  assert.ok(rows.every((r,i) => !i || r.total >= rows[i-1].total))
  assert.ok(compareHomes(network,fares,rentals,'ac',0,'total').every(r => r.transit === 0))
})
test('arrive by and depart time cross midnight', () => {
  assert.deepEqual(schedule(23, 10, true), {depart:-13,arrival:10})
  assert.equal(clock(-13),'23:47')
  assert.equal(clock(schedule(23,1430,false).arrival),'00:13')
})
test('car takes longer at rush hour, latest departure still arrives by the deadline', () => {
  const car = (time,arrive=false) => drive(roads,fares,station('c10'),station('a8'),time,arrive)
  assert.ok(car(480).minutes > car(120).minutes)
  for (const deadline of [15,429,490,549,1100]) {
    const latest = deadline - car(deadline,true).minutes
    assert.ok(latest + car(latest).minutes <= deadline)
    assert.ok(latest + 1 + car(latest + 1).minutes > deadline)
  }
})

import { tripParams, readTrip } from '../model.js'
test('shared trip restores supported inputs and drops unrelated fields', () => {
  for (const mode of ['arrive','depart']) {
    const trip = {from:'a1',to:'bc',time:'00:05',mode}
    const query = tripParams({...trip,lang:'en',days:7})
    assert.equal(new URLSearchParams(query).get('lang'),'en')
    assert.ok(!query.includes('days'))
    assert.deepEqual(readTrip(query,network.stations),{...trip,page:'trip'})
    for (const change of [{from:'bad'},{to:'a1'},{time:'24:00'},{time:'00:60'},{mode:'bad'}])
      assert.equal(readTrip(tripParams({...trip,...change}),network.stations),null)
  }
})
