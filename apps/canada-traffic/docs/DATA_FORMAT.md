# Свой город / Custom city

Все четыре файла в `data/` локальные. Сохраните их в UTF-8. Используйте короткие названия для обеих языковых версий. Меняйте ссылки на станции одновременно в линиях, квартирах и начальном состоянии в `app.js` (поля `station`, `from`, `to`, `work`). После изменений проверьте подписи на экране телефона и обновите тесты для своей сети.

All four files under `data/` are local UTF-8 JSON. Use short labels in both languages. If a station ID changes, update lines, rentals and the initial `station`, `from`, `to` and `work` in `app.js`. Check the labels on a phone and adapt the example tests to your new network.

## network.json

```json
{"id":"ab","ru":"Клён","en":"Maple","x":220,"y":240,"zone":1,"label":"topLeft"}
```

- `stations[]` — уникальный строковый `id`, названия `ru` и `en`, целая тарифная зона `zone`. Координаты SVG от левого верхнего угла, ширина 640, высота 540. Позиции подписи `top`, `bottom`, `left`, `right`, `topLeft`, `topRight`.
- `lines[]` — уникальный `id`, названия, цвет `color` в формате #RRGGBB. Массив `stops` содержит идентификаторы станций по порядку, без повторений. В `minutes` для каждой пары соседей укажите целое число минут больше нуля. Так, для трёх станций нужны два числа. Направления равноправны. Все станции должны быть связаны. Общий идентификатор станции на двух линиях обозначает пересадку.
- Алгоритм Дейкстры хранит станцию и последнюю линию. Для быстрого пути он сравнивает время, при равенстве — пересадки. Второй вариант меняет порядок критериев.

Each station has a unique string ID, a name in both languages and an integer fare zone. The SVG canvas is 640 × 540 with the origin at top left. The label positions are listed above. Each line needs a unique ID, both names, a hex colour, an ordered array of distinct station IDs and one positive integer travel time per adjacent pair. Times apply in both directions. Keep the network connected. Reuse a station ID across lines for transfers. Dijkstra’s algorithm tracks the station and last line, ranking by time then transfers or vice versa.

## fares.json

| Поле / Field | Единицы и назначение / Meaning |
| --- | --- |
| `baseCents` | Билет в центах / Base fare in cents |
| `perZoneCents` | Доплата за единицу разницы зон / Cents per zone difference |
| `walkMinutes` | Пешком на каждом конце / Walk in minutes at each end |
| `transferMinutes` | Минут на пересадку / Minutes per transfer |
| `carCentsPerKm` | Центов на километр / Driving cost in cents per kilometre |
| `parkingCents` | Парковка один раз / One parking charge in cents |
| `weeksPerMonth` | Среднее число недель / Average weeks per month |

Цена билета равна базовой плюс модуль разницы зон отправления и прибытия, умноженный на доплату. Пересадки бесплатны. Если жильё рядом с рабочей станцией, остаются две пешие части пути без билета. Все значения неотрицательные, время и центы задаются целыми числами.

The ticket costs the base fare plus the absolute difference between endpoint zones times the supplement. Transfers are free. Living at the work station leaves two walks and no ticket. Use nonnegative values, with whole minutes and cents.

## roads.json

Для каждого элемента `roads[]` задайте названия, путь SVG `path` и 24 индекса `levels` с полуночи. Уровни 0, 1, 2 означают свободное движение, плотный поток и пробки. Массив `multipliers` даёт три положительных множителя длительности. Длина поездки в километрах равна сумме модулей разностей координат, делённой на `unitsPerKm`. Задайте положительные `unitsPerKm` и `minutesPerKm`, целое время парковки `parkingMinutes` от нуля.

Это оценка по всему городу. На каждой минуте модель учитывает средний множитель всех дорог за текущий час. Для прибытия к сроку расчёт идёт назад от начала парковки, затем вперёд от найденного времени выезда.

Each road needs both names, an SVG path and 24 hourly levels from midnight. Levels 0, 1 and 2 mean clear, busy and heavy traffic. Give three positive duration multipliers. Divide the sum of absolute coordinate differences by positive `unitsPerKm` for kilometres. Use positive `minutesPerKm` and nonnegative whole parking minutes. The citywide estimate averages road multipliers each minute. Arrival planning counts backwards from parking, then forwards again to show actual arrival.

## rentals.json

Массив квартир. Для каждой укажите `ru`, `en`, идентификатор станции `station` и месячную аренду `rent` в целых канадских долларах. Проезд за месяц в центах равен цене билета × 2 × число дней в неделю × `weeksPerMonth`, с округлением в конце. Время в день равно удвоенному времени быстрого пути.

Each home has two names, a station ID and monthly rent in whole Canadian dollars. Monthly transit cents equal one fare × 2 × days per week × average weeks per month, rounded once at the end. Daily travel time is twice the fastest one-way duration.
