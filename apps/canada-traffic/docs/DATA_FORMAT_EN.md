[Русский](DATA_FORMAT.md) · [English](DATA_FORMAT_EN.md)

# Custom city

All four files under `data/` are local UTF-8 JSON. Use short labels in both languages. If a station ID changes, update lines, rentals and the initial `station`, `from`, `to` and `work` in `app.js`. Check the labels on a phone and adapt the example tests to your new network.

## network.json

Each station has a unique string ID, a name in both languages and an integer fare zone. The SVG canvas is 640 × 540 with the origin at top left. Label positions: `top`, `bottom`, `left`, `right`, `topLeft`, `topRight`. Each line needs a unique ID, both names, a hex colour, an ordered array of distinct station IDs and one positive integer travel time per adjacent pair. Times apply in both directions. Keep the network connected. Reuse station IDs across lines for transfers. Dijkstra's algorithm tracks station and last line, ranking by time then transfers or vice versa.

```json
{"id":"ab","ru":"Клён","en":"Maple","x":220,"y":240,"zone":1,"label":"topLeft"}
```

## fares.json

| Field | Meaning |
| --- | --- |
| `baseCents` | Base fare in cents |
| `perZoneCents` | Cents per zone difference |
| `walkMinutes` | Walk in minutes at each end |
| `transferMinutes` | Minutes per transfer |
| `carCentsPerKm` | Driving cost in cents per kilometre |
| `parkingCents` | One parking charge in cents |
| `weeksPerMonth` | Average weeks per month |

The ticket costs the base fare plus the absolute difference between endpoint zones times the supplement. Transfers are free. Living at the work station leaves two walks and no ticket. Use nonnegative values, with whole minutes and cents.

## roads.json

Each road needs both names, an SVG path and 24 hourly levels from midnight. Levels 0, 1 and 2 mean clear, busy and heavy traffic. Give three positive duration multipliers. Divide the sum of absolute coordinate differences by positive `unitsPerKm` for kilometres. Use positive `minutesPerKm` and nonnegative whole parking minutes. The citywide estimate averages road multipliers each minute. Arrival planning counts backwards from parking, then forwards again to show actual arrival.

## rentals.json

Each home has two names, a station ID and monthly rent in whole Canadian dollars. Monthly transit cents equal one fare × 2 × days per week × average weeks per month, rounded once at the end. Daily travel time is twice the fastest one-way duration.
