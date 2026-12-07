# Работа над проектом

Начните с [AGENTS.md](AGENTS.md). Ветка от main: feature/…; PR описывает изменённые уроки, зависимости, тесты, ручную проверку и ограничения. Не добавляйте пустые каталоги. Не меняйте публичные URL уже выпущенных уроков без redirect.

[Правила учебного контента](docs/project/workflow/rules/lesson-writing.md) · [Curriculum](docs/project/curriculum/index.md) · [Сайт](docs/apps/documentation/index.md).

Проверки: из корня `node scripts/check-curriculum.mjs`, `node --test tests/*.test.mjs`; из apps/documentation `npm ci && npm run verify`. Для интерактивного урока дополнительно вручную проверить запуск, reset, управление клавиатурой, resize, уход со страницы, повторный запуск и fallback. PR не считается подтверждением успешной сборки.
