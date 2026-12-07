# Roadmap

## Foundation — в разработке

- Реализован manifest шести уровней и план 26 канонических тем Level 01, проверка графа.
- Подготовлены Module 01 (три урока) и первая сцена Module 02; публикация и проверка браузером не подтверждены.
- Реализован базовый UI, исходники лабораторий и локальные навыки для текущих задач. Проверить npm ci, typecheck, production build, поиск, keyboard и mobile.

## Блокеры релиза

Первый CI подтвердил npm ci, curriculum, 6 Node tests и typecheck; build обнаружил автоматическое удаление числовых префиксов из sidebar IDs. Добавлена настройка numberPrefixParser: false и внешний docsDir поиска; повторная сборка требуется. npm ci также сообщил 27 advisory (3 low, 5 moderate, 2 high, 17 critical). Разобрать npm audit, обновить или заменить уязвимые зависимости с тестированием совместимости; не использовать npm audit fix --force вслепую. Публикация заблокирована audit gate.

## Остальная часть Level 01

- Modules 03–07: пространство, математика, TRS, объекты, камера и свет. Добавить KaTeX через официальную интеграцию remark-math/rehype-katex и проверить lock перед первым математическим уроком.
- Modules 08–09: FPS, время, цикл, ввод и движение. Добавить лабораторию сравнения 30/60/144 FPS.
- Module 10: Crystal Collector, счёт, условия победы, перезапуск; тестирование чистой логики и браузерная интеграция.
- Дополнить навыки knowledge-dependencies, curriculum-review, documentation-architecture, educational-illustration, source-verification, game-development-fundamentals, game-mathematics, game-loop, gameplay-programming, rendering-fundamentals, graphics-mathematics, visual-debugging, documentation-ui, documentation-navigation, interactive-learning, github-pages-deployment при первой соответствующей задаче. Не создавать формальные пустые skills.

## Level 02–06

Только обзорные границы. Не публиковать будущие уроки как готовые. Последовательность — в [карте](../../../learning/index.md).
