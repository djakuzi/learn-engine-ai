# AI Agents и Skills

Корневой AGENTS содержит общие границы; локальные файлы — специфичные правила, без копирования корневого. Перед специализированной работой читать skill по имени. Метаданные name и description обязательны; name совпадает с директорией. Skill содержит контекст, порядок, ошибки и проверку, а не копию урока.

| Skill | Область |
| --- | --- |
| curriculum-architecture, lesson-design | curriculum |
| technical-writing | documentation |
| interactive-examples | game-development |
| threejs | computer-graphics |
| docusaurus-architecture | website |

Источник: `.ai-core/<область>/skills/<name>/SKILL.md`. Локальный marketplace: `.agents/plugins/marketplace.json`; манифесты плагинов в `.codex-plugin/plugin.json`. Формат основан на Blind и [документации OpenAI](https://developers.openai.com/plugins/build/plugins). Установить marketplace/плагин через поддерживаемый клиент и проверить, что skill доступен; автоматическая регистрация в текущем клиенте не проверена. Если недоступен — читать SKILL.md напрямую. При изменении правил обновить соответствующий skill и документацию, версию плагина при необходимости.
