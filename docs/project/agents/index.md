# AI-инфраструктура

Пять локальных плагинов в `.ai-core/`, реестр `.agents/plugins/marketplace.json`. Канонические правила — AGENTS.md и docs. Skills описывают процедуры выполнения задач. Агент читает нужный skill, а при недоступности плагина — его SKILL.md напрямую.

## Подключение

В поддерживаемом Codex добавить локальный marketplace, установить требуемые плагины и проверить, что skills доступны в новой сессии. Формат ориентирован на Blind и [официальную документацию](https://developers.openai.com/plugins/build/plugins). Фактическая установка не проверена в текущем окружении.

## Развитие

Созданы навыки для текущей инфраструктуры и Beginner. Более узкие skills (knowledge-dependencies, educational-illustration, gameplay-programming, rendering-fundamentals, graphics-mathematics, documentation-navigation, github-pages-deployment) добавлять по необходимости, а не как пустые файлы. Проверка структуры: `npm run verify:core`.
