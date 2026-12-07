---
name: curriculum-architecture
description: Проектирование и ревью структуры программы, новых тем и границ уровней.
---

# curriculum-architecture

## Назначение и применение
Проектирование и ревью структуры программы, новых тем и границ уровней.

## Контекст
Читать manifest и docs/project/curriculum/index.md. Общие инструкции — AGENTS.md.

## Рабочий процесс и правила
1. Найти существующий canonical ID и проблему. 2. Определить level/module, цель и измеримый критерий. 3. Добавить обязательные связи только с предыдущими темами; обновить next. 4. Planned сохраняет path=null. 5. Проверить карту уровня и validator.

## Типичные ошибки
Дублирование темы под другим именем, цикл, доступный урок с planned prerequisite.

## Проверка результата
node scripts/check-curriculum.mjs; проверить новые/изменённые цели и их уникальность.

## Связанные skills
lesson-design; индекс — docs/project/agents/index.md.
