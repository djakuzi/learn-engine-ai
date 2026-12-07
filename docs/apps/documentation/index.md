# Сайт документации

Docusaurus читает `docs/learning` напрямую. Учебная навигация строится по manifest, постоянные URL — пути документов без расширения. `tools/project/prepare-site.mjs` собирает производные данные в `src/generated/learning.json` (не коммитить). Текст урока не дублируется. Файлы `docs/project` остаются инженерной документацией на GitHub.

## Интерактивность

Markdown-блок `learn-lab` содержит ID лаборатории, `learn-source` — ID исходника, `learn-progress` — ID урока, `learn-challenge` — ID редактируемого задания из `curriculum/challenges.json`. Remark-преобразователь подставляет глобальные MDX-компоненты. В GitHub блоки читаются как идентификаторы; урок содержит и текстовое объяснение. Источник исполняемого кода — `examples/registry.json`. Тяжёлые компоненты загружаются по явному запуску, WebGL не инициализируется при SSR.

## Локальный запуск

Node 22.12+; из корня `npm install` для первоначального lock-файла, затем `npm ci`, `npm run dev`, `npm run build`. Версии предварительно закреплены; фактическая установка пока заблокирована сетью. Docusaurus 3.10.2 и API MDX сверены с [документацией](https://docusaurus.io/docs/markdown-features/react). Формулы — [remark-math 6, rehype-katex 7](https://docusaurus.io/docs/markdown-features/math-equations).

GitHub Pages baseUrl выводится из GITHUB_REPOSITORY, переопределяется DOCS_BASE_URL. Публикация не разрешена до согласования. До релиза проверить SSR, поиск, ссылки, browser tests, доступность и создание lock-файла.

## Пространственные лаборатории

`examples/01-beginner/spatial-labs/` содержит восемь лабораторий, чистые математические ES modules, общий SVG-адаптер `view.mjs` и стили. Визуализация использует ортографическую проекцию 3D-точек (а не WebGL). Математика и координаты не зависят от вида. Адаптер не использует animation loop; dispose удаляет обработчики и DOM. Сайт монтирует адаптер через `SpatialLab.jsx`, автономный HTML создаётся `node tools/project/export-spatial-preview.mjs spatial-preview.html`. Проверки: `npm run verify:core` и `python tools/project/browser-spatial.py`. Браузерная проверка автономного HTML и отдельных ES modules не заменяет проверку production build Docusaurus.

## Лаборатории игрового времени

`examples/01-beginner/time-labs/` содержит `fps.mjs` (контролируемый опыт с фиксированной частотой кадров, не архитектура fixed timestep), `loop.mjs` (модель update/render и владелец RAF) и `view.mjs` (DOM/SVG-адаптер). `TimeLab.jsx` монтирует адаптер только на клиенте. Автоматический цикл использует timestamp браузера; видимая анимация сравнения воспроизводит независимые модельные шаги. При паузе, reset, закрытии и смене видимости отменяются запланированные callback; скрытая вкладка не возобновляет проигрывание автоматически. Ограничение delta time — учебная политика с потерей избыточного времени, не компенсация задержки.

Экспорт: `node tools/project/export-time-preview.mjs time-preview.html`. Проверки: `npm run verify:core`, `python tools/project/browser-time.py`. Браузерные проверки используют локальный HTML через set_content и ES modules через Blob URL; полная сборка и интеграция в сайт остаются отдельным требованием.

## Автономный предпросмотр курса

`tools/project/offline/export.py` создаёт один HTML-файл непосредственно из канонических Markdown-уроков, manifest и уже проверенных автономных лабораторий. Это инструмент образовательной приёмки, а не второй источник материалов или замена Docusaurus. Формулы преобразуются в MathML на этапе экспорта; простые Mermaid flowcharts — в SVG через Graphviz. Лаборатории запускаются в изолированных iframe только по запросу; при закрытии iframe удаляется. Прогресс — локальная самооценка, отдельная от статуса готовности урока и от прогресса основного сайта.

Для повторяемого экспорта нужны Python с `mistune==3.2.1`, Node.js, MathJax 3 (`mathjax-full`, доступный через `NODE_PATH` либо глобальную установку) и Graphviz `dot`. Ученик не устанавливает эти зависимости: они используются только генератором.

```sh
python tools/project/offline/export.py learn-engine-offline.html
python tools/project/offline/browser.py
```

В текущем окружении интеграционный тест выполняется через `set_content` и подставной storage-адаптер: прямые переходы браузера блокируются политикой среды. Проверка не доказывает персистентность `file://` во всех браузерах. Предпросмотр содержит 26 лабораторий; First Scene использует отдельную CPU-модель перспективной проекции на Canvas 2D, игра использует SVG. Three.js-версии требуют установки. Основной сайт и WebGL ещё требуют отдельной проверки.

## CI и публикация

`documentation-verify.yml` проверяет сборку и браузерные сценарии production-версии; при отсутствии lock-файла допускает только диагностическую установку и сохраняет полученный lock-файл в артефакте. Lock-файл необходимо проверить и добавить в репозиторий до релиза. `documentation-deploy.yml` запускается вручную из ветки по умолчанию, требует `release-gate.mjs`, воспроизводимой установки, сборки и браузерных тестов. В Settings → Pages необходимо выбрать GitHub Actions, а среду `github-pages` настроить в соответствии с политикой владельца. Публикация не выполнена и не разрешена до приёмки.

## Редактор практических заданий

`curriculum/challenges.json` хранит условие, starter, эталонную реализацию и исполняемые тесты каждого из 31 испытания (26 фундаментальных и 5 итогового проекта). `tools/project/challenge-frame.mjs` строит iframe из этих данных. Docusaurus и автономный экспорт используют один и тот же HTML. Связь с уроком проверяется при подготовке сайта и тестировании; испытания не увеличивают число лабораторий в curriculum.

Код учащегося выполняется в отдельном Worker, не в основном документе. Iframe имеет `sandbox="allow-scripts"` без `allow-same-origin`; CSP разрешает необходимые inline-скрипты и blob-worker, запрещает сетевые соединения через `connect-src 'none'`. Worker прекращается при завершении, отмене или лимите 2 с; его URL освобождается. Это локальная учебная песочница, не сервер для исполнения произвольного стороннего кода и не защищённый экзамен: тесты и ответы доступны в клиентском артефакте. Черновики сохраняет родительская страница отдельно по ID испытания через localStorage: sandbox не получает доступ к хранилищу. Общий адаптер `challenge-drafts.mjs` проверяет источник сообщения, opaque origin, ID, тип и длину текста (65536 символов максимум). При закрытии удаляются обработчики. Reset удаляет черновик; при недоступном хранилище интерфейс предупреждает пользователя. Персистентность проверена через storage mock, а проверка реального HTTP origin блокируется политикой браузерной среды. Не сохраняй секреты в редакторе. Ограничения памяти и защита от злоумышленника не гарантируются.

Проверки: `npm run verify:core`, `python tools/project/browser-challenges.py`, а после полной сборки — `python tools/project/browser-docusaurus.py`. Первичные источники: [MDN — Using Web Workers](https://developer.mozilla.org/en-US/docs/Web/API/Web_Workers_API/Using_web_workers), [Content Security Policy](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Security-Policy), [iframe srcdoc](https://developer.mozilla.org/en-US/docs/Web/API/HTMLIFrameElement/srcdoc) · [Window.postMessage](https://developer.mozilla.org/en-US/docs/Web/API/Window/postMessage) · [contentWindow](https://developer.mozilla.org/en-US/docs/Web/API/HTMLIFrameElement/contentWindow).

## Learning Hub и итоговая самооценка — Phase 14

Каталог `/labs/` и `#practice` в автономном HTML формируется из реестров лабораторий и программных испытаний (26 + 31). Фильтры по модулю, типу и тексту комбинируются; ссылка ведёт к каноническому уроку. В автономном режиме все 26 лабораторий и 31 задание запускаются из каталога, один iframe за раз. First Scene и Crystal Collector явно помечены как альтернативные представления без WebGL. Смена фильтра удаляет активный iframe и мост черновика.

`curriculum/beginner-assessment.json` — один источник задания «Crystal Collector: новая арена» и десяти критериев (по одному на модуль). Каждый критерий требует самостоятельной проверки и непустой заметки о полученном результате; отметки не являются автоматическим подтверждением компетенции. `learning-hub.mjs` содержит чистые селекторы прогресса, фильтров и критериев; используется обоими представлениями. Уроки preview можно отмечать как личную самооценку без изменения статуса материала. Хранилище самооценки итогового проекта отделено от отметок уроков и черновиков.

Проверки: `npm run verify:core`, `python tools/project/offline/browser-hub.py`, `python tools/project/offline/browser.py`, `python tools/project/browser-challenges.py`. Основной сайт требует отдельной сборки; реальное HTTP-хранилище ещё не проверено. Текст заметок ограничен 2000 символами, нельзя считать наличие текста доказательством истинности результата.

## Release Engineering — Phase 15

Переносимые блоки `math` преобразуются до стандартных remark-преобразований в display math с классами для rehype-katex. Проверка структуры AST не заменяет проверку скомпилированной страницы: production smoke проверяет `.katex-display .katex`.

Сессионный прогресс Docusaurus сохраняет отметки при отказе localStorage и повторно пытается записать их при следующем изменении. Не обещает персистентность после перезагрузки, если запись не удалась. Код Worker ограничен 65536 символами, входящий результат проверяется и ограничивается; это не гарантия лимита памяти и не защищённый экзамен.

Для сцен с собственным WebGLRenderer очистка освобождает GPU-ресурсы и намеренно теряет принадлежащий этой сцене WebGL-контекст перед удалением Canvas. Этот подход нельзя переносить на общий рендерер. Production smoke должен подтвердить, что создан контекст, выполняются команды draw, контекст освобождается, а повторное открытие снова рисует сцену. Подробности и фактические результаты: [отчёт релизной проверки](../../project/workflow/sections/release-verification.md).

## Release Candidate — Phase 16

`examples/01-beginner/first-scene/preview-model.mjs` — CPU-демонстрация перспективной камеры с видимыми гранями кубов и отсечением линий сетки, не рендерер общего назначения. `preview-view.mjs` рисует в Canvas 2D, реагирует на resize, не использует RAF. Экспорт: `node tools/project/export-first-scene-preview.mjs first-scene-preview.html`. Фактически исполняемый исходник модели выводится внутри экспортированной лаборатории; `learn-source` в уроке продолжает показывать канонический Three.js-вариант. Проверка: `python tools/project/browser-first-scene-preview.py`. Workflow `offline-verify.yml` проверяет автономный курс независимо от сборки Docusaurus; публикация им не выполняется.
