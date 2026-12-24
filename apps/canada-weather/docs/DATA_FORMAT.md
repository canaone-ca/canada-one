# Данные о погоде / Weather data

[Полный пример / Full example](../data/weather.json)

Путь задаётся относительно папки приложения. Можно заменить файл или указать свой адрес в `config.json`. Для другого домена используйте HTTPS и разрешите чтение через CORS. При изменении адреса откройте страницу с сетью и дождитесь загрузки. Никаких секретов в статических файлах.

Paths resolve from the app folder. Replace the sample or set your JSON address in `config.json`. For another domain use HTTPS and enable CORS. After changing the address, reload online and wait for the data. Keep secrets out of static files.

```json
{"url":"./data/weather.json"}
```

| Поле / Field | Описание | Definition |
|---|---|---|
| date | Местная дата ГГГГ-ММ-ДД | Local date YYYY-MM-DD |
| hour | Местный час 0–23 | Local hour 0–23 |
| cities | Объект со всеми шестью ключами из примера | Object with all six city keys from the example |
| cities.*.wind | Ветер 0–300 км/ч | Wind 0–300 km/h |
| cities.*.humidity | Влажность 0–100 % | Humidity 0–100% |
| cities.*.hourly | 24 записи подряд с текущего часа | 24 entries starting at the current hour |
| hourly[].temp | Температура от −70 до 60 °C | Temperature from −70 to 60 °C |
| hourly[].pop | Вероятность осадков 0–100 % | Chance of precipitation 0–100% |
| cities.*.week | Семь дней подряд с сегодняшнего | Seven days starting today |
| week[].low, week[].high | Минимум и максимум в том же диапазоне | Low and high in the same temperature range |
| sky | В каждой записи часа и дня | Required on each hour and day |

Все числа целые. Минимум ≤ максимум. Первая температура входит в диапазон первого дня. `sky` принимает `clear` (ясно), `cloud` (облачно), `rain` (дождь) или `snow` (снег). Приложение само строит предупреждения из первого часа и скорости ветра. Все города используют одинаковые показания местных часов.

All numbers are integers. Low ≤ high. The first temperature falls within the first day's range. Choose `clear`, `cloud`, `rain` or `snow` for `sky`. Alerts derive from the first hour and wind speed. Each city uses the same local clock reading.
