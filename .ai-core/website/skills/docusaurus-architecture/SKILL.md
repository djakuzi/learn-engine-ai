---
name: docusaurus-architecture
description: "Изменение конфигурации, маршрутов и подключения учебного Markdown. Использовать при соответствующей задаче Learn Engine."
---

# docusaurus-architecture

## Контекст
Прочитать корневой `AGENTS.md`, локальные инструкции и источники: apps/documentation/AGENTS.md; docs/project/architecture/sections/repository.md.

## Процесс
Используй docs как источник, manifest для навигации и generated данные только как производные. Проверь SSR и base URL. Компоненты подключай через общий MDX механизм.

## Типичные ошибки и приёмка
Проверить сборку, ссылки и отсутствие копий статей; не ослаблять onBrokenLinks.

В отчёте указать фактически выполненные проверки. При расхождении источников не выдумывать результат, а зафиксировать и устранить причину. См. `docs/project/agents/index.md` и соседние skills соответствующей области.
