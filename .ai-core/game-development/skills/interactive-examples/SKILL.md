---
name: interactive-examples
description: Реализация учебной лаборатории, изоляция исходника, тесты.
---

# interactive-examples

## Назначение и применение
Реализация учебной лаборатории, изоляция исходника, тесты.

## Контекст
Читать examples/AGENTS.md, задачу урока и docs/project/workflow/rules/lesson-writing.md. Общие инструкции — AGENTS.md.

## Рабочий процесс и правила
1. Выделить один механизм. 2. Создать JS ES module в examples. 3. Проверить чистую логику через node:test. 4. Подключить исходник через prepare-site и UI через React-адаптер. 5. Добавить reset, fallback и dispose; проверить unmount.

## Типичные ошибки
Копия исходника в уроке, лишняя зависимость, скрытая игровая логика в UI, утечка listeners.

## Проверка результата
Node tests, build, ручной запуск, reset, уход и возврат на страницу.

## Связанные skills
threejs; индекс — docs/project/agents/index.md.
