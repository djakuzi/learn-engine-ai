# Архитектура Learn Engine

## Границы

```mermaid
flowchart LR
  C[Curriculum manifest] --> W[Documentation app]
  D[docs] --> W
  E[examples] --> W
  C --> V[Validation]
  D --> V
  E --> V
  A[AI skills] --> D
  A --> E
```

Документы и примеры не импортируют приложение. Примеры принимают платформенные зависимости параметрами, сайт владеет DOM и жизненным циклом. Manifest описывает программу, но не хранит текст уроков. Docusaurus строит страницы из docs; sidebar и карта на главной используют manifest. GitHub Markdown остаётся читаемым, MDX подключает демонстрации лишь в нужных местах.

## Решения

- **ADR-001 — Source of truth:** тематические каталоги с index, sections, rules. Взято из [Blind development](https://github.com/djakuzi/blind/tree/development), без его игровой логики или branch deployment.
- **ADR-002 — Стек:** Docusaurus 3.10.2, Three.js r187, Node 22, JS для обучения; TypeScript только для конфигурации сайта. Основание: [Docusaurus installation](https://docusaurus.io/docs/installation), [Three.js installation](https://threejs.org/manual/pages/installation.html). Lock baseline использует разрешённое дерево пакетов документации Blind и независимую запись three из lock Engine; проверка npm ci обязательна. Не объявлять совместимость подтверждённой до CI.
- **ADR-003 — Статические страницы:** без backend, авторизации и серверной БД. Прогресс хранится на устройстве, ключ — canonical ID; при отказе localStorage работа сайта продолжается.
- **ADR-004 — Границы рендеринга:** Three.js отображает данные, не заменяет симуляцию. WebGL/WebGPU и шейдеры на Level 04, сетевой детерминизм на Level 05.
- **ADR-005 — Проверки:** Node test runner вместо Vitest для небольших независимых JS-механизмов. Нет дополнительной зависимости. Docusaurus проверяет маршруты и ссылки.

[Roadmap](sections/roadmap.md) · [Curriculum](../curriculum/index.md) · [Сайт](../../apps/documentation/index.md)
