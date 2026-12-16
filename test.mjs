// Checks what differs from Tiny BLR, on a made-up airfield: crossing runways cut into pieces, and the terminals.
import assert from 'node:assert/strict'
import { convert } from './src/osm.mjs'
import { World } from './src/world.mjs'
import { toLatLon } from './public/shared/geo.js'

function field() {
	const elements = []
	let id = 1
	const node = (x, y, tags) => {
		const [lat, lon] = toLatLon(x, y)
		elements.push({ type: 'node', id, lat, lon, tags })
		return id++
	}
	const way = (nodes, tags) => elements.push({ type: 'way', id: id++, nodes, tags })
	const rect = (x, y, w, h, tags) => {
		const c = [node(x, y), node(x + w, y), node(x + w, y + h), node(x, y + h)]
		way([...c, c[0]], tags)
	}
	// 09/27 in two pieces and 14/32 in two, meeting at the middle.
	const mid = node(0, 0)
	way([node(-1700, 0), mid], { aeroway: 'runway', ref: '09/27', width: '45' })
	way([mid, node(1700, 0)], { aeroway: 'runway', ref: '09/27', width: '45' })
	way([node(-900, 900), mid], { aeroway: 'runway', ref: '14/32', width: '45' })
	way([mid, node(900, -900)], { aeroway: 'runway', ref: '14/32', width: '45' })
	const taxi = [-1700, -1000, -300, 400, 1100, 1700].map((x) => node(x, 180))
	way(taxi, { aeroway: 'taxiway', ref: 'N' })
	way([node(-1700, 0), taxi[0]], { aeroway: 'taxiway' })
	way([node(1700, 0), taxi.at(-1)], { aeroway: 'taxiway' })
	for (let i = 0; i < 16; i++) node(150 + i * 70, 300, { aeroway: 'parking_position', ref: `A${i + 1}` })
	for (let i = 0; i < 10; i++) node(-1500 + i * 70, 300, { aeroway: 'parking_position', ref: `B${i + 1}` })
	rect(150, 360, 1100, 90, { aeroway: 'terminal', name: 'Chhatrapati Shivaji International Airport Terminal 2' })
	rect(-1500, 360, 700, 80, { aeroway: 'terminal', name: 'Terminal 1B' })
	rect(100, 220, 1200, 130, { aeroway: 'apron' })
	rect(-1550, 220, 800, 130, { aeroway: 'apron' })
	rect(-2000, -1100, 4000, 1900, { aeroway: 'aerodrome', icao: 'VABB' })
	return { elements }
}

const airport = convert(field())
assert.equal(airport.runways.length, 2, 'pieces of a runway are joined')
assert.deepEqual(airport.runways[0].ends.map((e) => e.id), ['09', '27'])
assert.deepEqual(airport.runways[1].ends.map((e) => e.id), ['14', '32'])
assert.ok(airport.runways.every((r) => r.ends.every((e) => e.node !== undefined)))
assert.deepEqual(airport.buildings.filter((b) => b.kind === 'terminal').map((b) => b.name).sort(), ['Terminal 1', 'Terminal 2'])

const world = new World(airport)
assert.equal(world.activeDir(Date.now()), '27', 'calm: the main runway westwards')
assert.equal(world.runwayAt([0, 0], 270, Date.now()).id, '27', 'at the crossing, going west')
assert.equal(world.runwayAt([0, 0], 135, Date.now()).id, '14', 'at the crossing, going south-east')
assert.equal(world.runwayAt([0, 0], 315, Date.now()).id, '32', 'at the crossing, going north-west')
console.log('ok')
