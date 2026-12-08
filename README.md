# Learn Engine

Интерактивная инженерная документация по 3D Game Development, Computer Graphics и Game Engine Architecture для веб-разработчиков.

[Карта обучения](docs/learning/index.md) · [Учебная программа](docs/project/curriculum/index.md) · [Roadmap](docs/project/workflow/roadmap.md) · [Архитектура сайта](docs/apps/documentation/index.md)

Версия продукта: **1.0.0 — Beginner**. [Сайт Learn Engine](https://djakuzi.github.io/learn-engine-ai/) · [GitHub Releases](https://github.com/djakuzi/learn-engine-ai/releases) · [Changelog](CHANGELOG.md). 50 уроков, 26 лабораторий, 31 редактор JavaScript, Crystal Collector. Публичная версия Beginner прошла полный [HTTPS smoke test](https://github.com/djakuzi/learn-engine-ai/actions/runs/47948805213). Точный SHA версии 1.0.0 проверяется и публикуется через Repository / Release; факт выпуска определяется тегом и GitHub Release. [Правила релизов](docs/project/workflow/rules/releaseRule.md) · [Отчёт приёмки](docs/project/workflow/sections/release-verification.md).

## Проверки без сторонних зависимостей

Node.js 22.12+:

```sh
npm run verify:core
node tools/project/prepare-site.mjs
node tools/project/export-preview.mjs game-state-preview.html
node tools/project/export-first-scene-preview.mjs first-scene-preview.html
node tools/project/export-spatial-preview.mjs spatial-preview.html
node tools/project/export-object-preview.mjs object-preview.html
node tools/project/export-camera-preview.mjs camera-preview.html
node tools/project/export-time-preview.mjs time-preview.html
node tools/project/export-input-preview.mjs input-preview.html
node tools/project/export-crystal-preview.mjs crystal-preview.html
```

Открой один из HTML-preview в браузере без сервера. Для браузерных тестов (Python Playwright и Chromium; `CHROMIUM_PATH` для другого исполняемого файла):

```sh
python tools/project/browser-preview.py
python tools/project/browser-first-scene-preview.py
python tools/project/browser-spatial.py
python tools/project/browser-objects.py
python tools/project/browser-camera.py
python tools/project/browser-time.py
python tools/project/browser-input.py
python tools/project/browser-crystal.py
```

## Сайт и 3D-пример

```sh
npm ci          # установка по зафиксированному lock-файлу
npm run dev
npm run build
npm run example:first-scene
npm run example:crystal-collector
```

Не перегенерировать проверенный `package-lock.json` при обычной установке. Не выдавать неподтверждённую сборку за готовую. Публикация только после согласования.

## Единый автономный предпросмотр Beginner

В Phase 10 добавлен генератор единого учебного HTML: 50 уроков, 26 доступных лабораторий, поиск, оглавление, навигация, формулы MathML, схемы SVG и локальная самооценка. Предпросмотр не заменяет WebGL и Docusaurus.

```sh
python tools/project/offline/export.py learn-engine-offline.html
python tools/project/offline/browser.py
```

Требования к инструменту экспорта и ограничения описаны в [документации сайта](docs/apps/documentation/index.md). Для полноценной приёмки после успешной сборки: `python tools/project/browser-docusaurus.py` (Playwright 1.57.0, установленный Chromium). Релизный барьер: `node tools/project/release-gate.mjs`.

## История разработки

Следующие записи описывают состояние на соответствующей фазе, а не актуальные блокеры версии 1.0.0.

## Phase 11 — практическая разработка

В пяти уроках Crystal Collector добавлены пошаговые контрольные точки и редактируемые задания с автоматическими тестами. В автономном предпросмотре открывай последнее содержимое курса, затем «Открыть редактор и тесты» в уроке. Тесты выполняются локально в Worker, ответ доступен после попытки; это не итоговая оценка готовности. 10 фундаментальных уроков дополнены разбором диагностики и примерами.

```sh
npm run verify:core
python tools/project/browser-challenges.py
python tools/project/offline/browser.py
```

113/113 core tests и браузерные проверки 5 заданий, 18 проверок эталонных решений, 50 страниц и 25 автономных лабораторий пройдены в Phase 11. Production build, WebGL и lock-файл по-прежнему не подтверждены.

## Phase 12 — фундаментальные испытания

Добавлены десять исполняемых заданий (пять Bug Hunt), расширены десять уроков; всего 15 редакторов и 48 проверок эталонных решений. Черновики сохраняются по ID через проверяемый мост родительского документа, без доступа sandbox к localStorage. Проверки: `npm run verify:core`, `python tools/project/browser-challenges.py`, `python tools/project/offline/browser.py`. Реальный HTTP origin и npm Registry заблокированы; статус курса остаётся preview.

## Phase 13 — полное покрытие содержательного прохода

Дополнены оставшиеся 25 уроков и добавлены 16 программных испытаний: всего 31 редактор JavaScript, 96 проверок эталонов. [Отчёт покрытия](docs/project/curriculum/sections/beginner-review.md). Проверены 50 страниц, 25 автономных лабораторий, 31 редактор и сохранение через mock. Все материалы сохраняют preview; установка npm, lock-файл, Docusaurus build и WebGL не подтверждены.


## Phase 14 — Learning Hub & итоговое испытание

Добавлены панель обучения, каталог 57 практических материалов (26 лабораторий, 31 редактор) с комбинированными фильтрами и прямым запуском доступных экспериментов, итоговая самостоятельная игра на новой арене и десять критериев с локальными заметками-доказательствами. Самооценка не меняет готовность урока или профессиональный грейд. Основной сайт использует те же данные, но пока не собран.

```sh
npm run verify:core
python tools/project/offline/browser-hub.py
python tools/project/offline/export.py learn-engine-offline.html
```

151 core test, Chromium: каталог, критерии, 320/390/768/1360 px; регрессия 50 страниц, 25 лабораторий и 31 редактора. Хранение проверено через mock. Блокеры релиза: npm Registry (`EAI_AGAIN`), lock-файл, Docusaurus production build, WebGL и окончательная приёмка. Release gate корректно блокирует публикацию.

## Phase 16 — Release Candidate / автономное покрытие

Все 26 лабораторий запускаются из автономного курса. First Scene получила отдельную CPU-модель перспективной проекции на Canvas 2D, проверку параметров и исходник модели; это не Three.js/WebGL. Запускать `python tools/project/offline/export.py learn-engine-offline.html`. Сборка основного сайта, npm lock-файл, WebGL, реальный origin и финальная приёмка остаются блокерами; публикация не выполнена. См. [отчёт](docs/project/workflow/sections/release-verification.md).


## Phase 17 — Production acceptance

В окружении с Node.js 22.12+, доступом к npm, Python Playwright 1.57.0 и установленным Chromium выполнить:

```sh
node tools/project/production-acceptance.mjs --diagnostic-lock --out release-evidence
```

`--diagnostic-lock` разрешает создать настоящий npm lock-файл, если он ещё отсутствует. Затем сценарий проверяет его и запускает чистую установку `npm ci`, сборку, WebGL2 и production browser tests. После ревью и сохранения lock-файла повторить без `--diagnostic-lock`. Отчёт и отдельные журналы находятся в `release-evidence/`; они привязаны к SHA-256 исходных файлов, а не являются одобрением релиза. Workflow **Documentation / Verify** выполняет те же проверки, сохраняя доказательства даже при ошибке. Проверки не отправляют код в GitHub, не публикуют сайт и не меняют статусы уроков.

Production smoke дополнительно проверяет полный раунд Crystal Collector на реальном подключённом рендерере, точный состав результатов 31 задания, перезагрузку прогресса, черновика и итоговой самооценки на HTTP origin. Сам сценарий игрового раунда проверен на автономном SVG; WebGL-прохождение пока не подтверждено.


## Phase 18 — переносимость MDX и стабильные маршруты

Исправлены восемь уроков, в которых MDX мог интерпретировать фигурные скобки и знак меньше как программное выражение. Все десять модулей имеют явные обзорные страницы и связи с sidebar. `npm run verify:core` включает проверку 67 исходных документов. После сборки `node tools/project/verify-built-routes.mjs` проверяет 70 ожидаемых HTML-страниц, включая главную, практику и итоговое испытание; production acceptance и deploy вызывают эту проверку до браузерных сценариев. Автономный экспорт по-прежнему включает 50 канонических уроков и 26 лабораторий.

Следующий необходимый шаг — проверка существующего Release Candidate в окружении с npm и WebGL2. Публикация и отправка исходников не выполнены.


## Phase 19 — standalone production examples

`npm run build:examples` собирает оба самостоятельных Three.js/Vite-проекта с относительным base (`./`) и проверяет наличие скомпилированных JS/CSS-ресурсов. `python tools/project/browser-built-examples.py` проверяет их под вложенным HTTP-путём, реальную отрисовку, управление первой сценой и полный игровой раунд. Production acceptance включает обе стадии отдельно от Docusaurus.

Исправлен жизненный цикл Crystal Collector: при `pagehide` с `persisted=true` игра ставится на паузу с сохранением раунда; при окончательном уходе `dispose` удаляет ресурсы. Проверены автономная сборка и ES Modules в Chromium через синтетические события, не реальная история HTTP. Vite и WebGL не проверены из-за ограничений окружения.


## Phase 20 — целостность доказательств и передача Release Candidate

Выполнять приёмку в окружении с Node.js 22.12+, npm Registry, Python 3 и Chromium (WebGL2). Команды из корня проекта:

```sh
python -m pip install playwright==1.57.0
python -m playwright install --with-deps chromium
node tools/project/production-acceptance.mjs --diagnostic-lock --out release-evidence/diagnostic
```

Диагностическая стадия может создать `package-lock.json`, если его не было. После успешной генерации проверить его и сохранить в исходниках. Для повторной приёмки использовать новую папку:

```sh
node tools/project/production-acceptance.mjs --out release-evidence/final
node tools/project/verify-acceptance-evidence.mjs release-evidence/final
```

Проверка evidence требует полный список успешных стадий, неизменные исходники, существовавший до запуска lock-файл и корректные SHA-256 всех журналов. Диагностический отчёт не является доказательством воспроизводимой сборки. Папка отчёта должна быть пустой; повторный запуск не перезаписывает старые доказательства. Это проверка согласованности, а не криптографическое подтверждение доверенного происхождения. После ручной образовательной и визуальной приёмки синхронизировать статусы, повторить проверку на окончательных исходниках и выполнить `node tools/project/release-gate.mjs`. Отправка в GitHub и публикация — только с разрешения владельца.

См. [порядок передачи и критерии завершения](docs/project/workflow/sections/release-handoff.md).


## Phase 21 — передача в release/beginner

Ветка `release/beginner` создана на исходном коммите `main`. Три проверочных workflow автоматически запускаются при push в эту ветку; workflow публикации по-прежнему только ручной и ограничен основной веткой. Production-приёмка и загрузка исходников не подтверждены до появления фактического коммита и результатов CI.

## Phase 23 — проверка безопасности зависимостей

Production acceptance дополнительно выполняет `npm audit --audit-level=high --json --fetch-retries=0` после установки. Отдельный журнал `dependency-audit.log` обязателен для evidence; high/critical или ошибка доступа к advisory registry блокируют успешную приёмку. Диагностические сборки выполняются независимо от результата аудита, а ручной deploy требует успешный аудит до сборки. Не применять `npm audit fix --force` без анализа совместимости. Фактический аудит текущего дерева ещё не выполнен: требуется lock-файл и доступ к npm.
