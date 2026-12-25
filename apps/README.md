[Русский](README.md) · [English](README_EN.md)

# Мини-приложения Canada One

**[▶ Живой показ всех девяти приложений](https://canaone-ca.github.io/canada-one/?lang=ru)**

Каждое приложение работает отдельно и поддерживает русский и английский языки. Данные демонстрационные.

## Как скачать и запустить одно приложение

1. Откройте **Releases → v1.1 → Assets** на странице репозитория. Скачайте ZIP с названием нужной папки, например `canada-traffic` для транспорта.
2. Распакуйте архив. Откройте терминал в папке с `index.html`.
3. Для запуска нужны Python 3 и современный браузер. Выполните команду из таблицы. В Windows замените `python3` на `py -3`.
4. Откройте в браузере локальный адрес с портом из команды. Для транспорта это `http://localhost:18744/`. Оставьте терминал открытым.

## Выберите приложение

| Экран | Папка приложения | Что можно сделать | Запуск с Python 3 |
| --- | --- | --- | --- |
| [<img src="canada-traffic/docs/screenshots/ru-390-now.png" width="64" alt="Дороги сейчас">](canada-traffic/docs/screenshots/ru-390-now.png) | [Транспорт](canada-traffic/) | Сравните поездки на машине и метро. | `python3 -m http.server 18744 --bind localhost` |
| [<img src="canada-classifieds/docs/screenshots/ru-390-home.png" width="64" alt="Поиск объявлений">](canada-classifieds/docs/screenshots/ru-390-home.png) | [Объявления](canada-classifieds/) | Отберите объявления по городу и цене. | `python3 -m http.server 18774 --bind localhost` |
| [<img src="canada-news/docs/screenshots/ru-390-saved.png" width="64" alt="Сохранённые статьи">](canada-news/docs/screenshots/ru-390-saved.png) | [Новости](canada-news/) | Сохраните статьи для чтения без интернета. | `python3 -m http.server 18754 --bind localhost` |
| [<img src="canada-events/docs/screenshots/ru-390-detail.png" width="64" alt="Карточка события">](canada-events/docs/screenshots/ru-390-detail.png) | [Афиша](canada-events/) | Выберите событие и добавьте его в календарь. | `python3 -m http.server 18784 --bind localhost` |
| [<img src="canada-weather/docs/screenshots/ru-390-week.png" width="64" alt="Прогноз на неделю">](canada-weather/docs/screenshots/ru-390-week.png) | [Погода](canada-weather/) | Посмотрите прогноз на неделю и решите, что надеть. | `python3 -m http.server 18734 --bind localhost` |
| [<img src="canada-social/docs/screenshots/ru-390-now.png" width="64" alt="Подбор программы">](canada-social/docs/screenshots/ru-390-now.png) | [Подбор помощи](canada-social/) | Подберите программу помощи и распечатайте список документов. | `python3 -m http.server 18764 --bind localhost` |
| [<img src="canada-directory/docs/screenshots/ru-390-favorites.png" width="64" alt="Избранные компании">](canada-directory/docs/screenshots/ru-390-favorites.png) | [Компании и специалисты](canada-directory/) | Найдите услугу на своём языке и сохраните контакт. | `python3 -m http.server 18794 --bind localhost` |
| [<img src="canada-newcomer/docs/screenshots/ru-390-progress.png" width="64" alt="Выполненные шаги">](canada-newcomer/docs/screenshots/ru-390-progress.png) | [Первые шаги в Канаде](canada-newcomer/) | Выберите провинцию и отмечайте выполненные шаги. | `python3 -m http.server 18804 --bind localhost` |
| [<img src="canada-health/docs/screenshots/ru-390-guide.png" width="64" alt="Выбор помощи">](canada-health/docs/screenshots/ru-390-guide.png) | [Врач и аптека](canada-health/) | Выберите, куда обратиться, и подготовьте фразы для звонка. | `python3 -m http.server 18814 --bind localhost` |

## Проверка без интернета

Дождитесь загрузки приложения. Отключите интернет и обновите вкладку обычным способом. Приложение должно открыться снова. Переключите язык и проверьте, что подписи изменились. Чтобы остановить сервер, нажмите Ctrl+C в терминале.

Код каждого приложения распространяется по лицензии MIT. Инструкции по запуску через Docker и тестам есть в папке приложения.
