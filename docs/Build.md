# Сборка открытой редакции

[К атласу](../README.md) · [Данные](Data.md) · [Qwen](Qwen.md)

Готовая страница `index.html` содержит интерфейс, графику, шрифт и учебные примеры. Откройте её в современном браузере. На телефоне поддержка локальных HTML-файлов зависит от браузера и операционной системы.

## Из исходников

Из корня проекта запустите следующие команды. В Windows команду `python3` можно заменить на `py -3`.

```sh
python3 scripts/build.py
python3 -m unittest discover -s tests -v
node tests/repertoire.cjs
```

Готовая автономная страница в `dist/Start.html` должна совпадать с `index.html`. В ZIP входят страница, инструкция, уведомление о лицензии шрифта и необязательная команда запуска для macOS.

## Браузерные проверки

Для автоматического прохода по всем трём маршрутам нужны Node.js, npm и браузеры Playwright. Команды выполняются после сборки.

```sh
npm install --no-save --package-lock=false --ignore-scripts playwright-core@1.63.0
npx playwright-core install chromium firefox webkit
node tests/flow.cjs chromium
node tests/flow.cjs firefox
node tests/flow.cjs webkit
```

Сценарий проверяет глобус, пары текстов, выбор варианта, поиск, сохранение заметки, возврат к фрагменту и отсутствие внешних запросов. Локальный сервер с Qwen проверяется отдельно по [инструкции](Qwen.md).
