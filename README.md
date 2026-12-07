# Learn Engine

Интерактивная документация по разработке 3D-игр, компьютерной графике и архитектуре движков для веб-разработчиков. JavaScript + Three.js; шесть образовательных уровней, от Beginner до Boss.

**Статус:** foundation, Level 01 в разработке. Реализованные уроки перечислены в [учебной карте](docs/learning/index.md); запланированные темы не считаются готовыми.

## Запуск

Node.js 22.13+ (рекомендуется актуальная версия Node 22), npm.

```bash
cd apps/documentation
npm ci
npm run dev
```

Проверки из той же папки: `npm run verify`. Локально без npm-зависимостей из корня: `node scripts/check-curriculum.mjs` и `node --test tests/*.test.mjs`.

## Карта проекта

- [Учебная программа](docs/learning/index.md) и `curriculum/manifest.json` — уровни, темы, зависимости.
- [Архитектура](docs/project/architecture/index.md) — границы и принятые решения.
- [Правила разработки](CONTRIBUTING.md) и [AGENTS.md](AGENTS.md).
- `apps/documentation/` — Docusaurus, навигация, интерактивные компоненты.
- `examples/` — исполняемые исходники, используемые на сайте.
- `.ai-core/` — инструкции для AI-агентов.

Публикация через GitHub Pages настраивается владельцем по [инструкции](docs/apps/documentation/index.md); сайт не опубликован этим изменением.
