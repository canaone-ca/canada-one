[Русский](AGENTS.md) · [English](AGENTS_EN.md)

# Участие в Canada One

Папки `ru` и `en` содержат парные инструкции. Сохраняйте номера глав, навигацию и кадры экрана в обоих языках. `images` содержит иллюстрации, `downloads` — версии для печати. В `apps` находятся девять независимых статических демонстрационных приложений; полный указатель — [здесь](apps/README.md).

## Запуск приложения

Откройте терминал в папке выбранного приложения. Выполните команду Python и откройте указанный порт на том же компьютере. Остановка — Ctrl+C.

| Папка | Команда Python | Порт Docker |
|---|---|---|
| canada-weather | python3 -m http.server 18734 --bind localhost | 18735 |
| canada-traffic | python3 -m http.server 18744 --bind localhost | 18745 |
| canada-news | python3 -m http.server 18754 --bind localhost | 18755 |
| canada-social | python3 -m http.server 18764 --bind localhost | 18765 |
| canada-classifieds | python3 -m http.server 18774 --bind localhost | 18775 |
| canada-events | python3 -m http.server 18784 --bind localhost | 18785 |
| canada-directory | python3 -m http.server 18794 --bind localhost | 18795 |
| canada-newcomer | python3 -m http.server 18804 --bind localhost | 18805 |
| canada-health | python3 -m http.server 18814 --bind localhost | 18815 |

Для Docker выполните `python3 docker.py up` в той же папке и используйте порт Docker. После работы выполните `python3 docker.py down`.

## Проверка изменения

- Запускайте `node --test` в каждом изменённом приложении. Проверьте два языка, клавиатуру, офлайн-перезагрузку, узкий и широкий экран.
- Приложения самостоятельны: относительные пути и локальные ресурсы. Обновляйте версию кэша при изменении статики, сохраняйте оба языковых manifest.
- Пометка демо должна быть видна. Используйте вымышленные записи. Не копируйте настоящие объявления, личные данные, ключи или закрытые настройки.
- Не добавляйте аналитику, удалённые запросы, внешние скрипты, сборку и зависимости от соседних приложений.
- Лицензия каждого приложения — MIT; текст инструкций — CC BY 4.0. Перед повторным использованием бренда или изображений прочитайте [уведомление](TRADEMARK.md).
