---
name: docusaurus-architecture
description: Настройка Docusaurus, навигации, сборки и подключения учебного контента.
---

# docusaurus-architecture

## Назначение и применение
Настройка Docusaurus, навигации, сборки и подключения учебного контента.

## Контекст
Читать apps/documentation/AGENTS.md и docs/apps/documentation/index.md, manifest и текущую конфигурацию. Общие инструкции — AGENTS.md.

## Рабочий процесс и правила
1. Использовать docs как источник и manifest для навигации. 2. Сохранять slug, baseUrl и ссылки. 3. SSR-safe React, тяжёлые зависимости по запросу. 4. Обеспечить доступные controls и fallback. 5. Выполнить npm ci, verify и браузерный smoke.

## Типичные ошибки
Копии Markdown, абсолютные ссылки без baseUrl, обращение к window на сервере, отключение broken links.

## Проверка результата
Проверить production build, поиск, dark/light, mobile, keyboard и локальный прогресс.

## Связанные skills
interactive-examples; индекс — docs/project/agents/index.md.
