---
name: threejs
description: Создание и ревью первых Three.js сцен и визуализаций.
---

# threejs

## Назначение и применение
Создание и ревью первых Three.js сцен и визуализаций.

## Контекст
Читать examples/AGENTS.md, версию three в lock и https://threejs.org/manual/pages/creating-a-scene.html. Общие инструкции — AGENTS.md.

## Рабочий процесс и правила
1. Установить образовательную цель и нужные Scene/Camera/Geometry/Material. 2. Согласовать координаты, aspect и units. 3. Использовать render по изменению либо один управляемый loop. 4. Определить владение ресурсами и cleanup. 5. Обрабатывать отсутствие WebGL2, resize, отложенную загрузку.

## Типичные ошибки
Неосвобождённые geometry/material, двойной RAF, DOM в SSR, Three.js как источник правил игры.

## Проверка результата
Проверить canvas count, resize, fallback, повторный mount и соответствие исходника уроку.

## Связанные skills
interactive-examples; индекс — docs/project/agents/index.md.
