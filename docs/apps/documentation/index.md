# Сайт документации

Docusaurus читает `../../docs` из apps/documentation. Маршруты учебных тем закреплены через slug, sidebar формируется из curriculum manifest, главная карта показывает реальные статусы. MDX подключает лаборатории. Скрипт prepare-site извлекает код из examples в игнорируемый JSON. Интерактив запускается явно пользователем; при выходе React очищает ресурсы. Поиск — локальный индекс, без backend. Тема, навигация и TOC — встроенные механизмы Docusaurus.

## Команды

```bash
cd apps/documentation
npm ci
npm run dev
npm run verify
npm run preview
```

verify = проверка графа, Node tests, TypeScript config, production build с проверкой ссылок. Для браузера вручную проверить поиск, размеры 360px и desktop, dark/light, keyboard, reset, прогресс после перезагрузки, WebGL fallback и повторный mount/unmount. Проверка исходников не заменяет браузерный тест.

## GitHub Pages

Владелец: Settings → Pages → Source: GitHub Actions. Workflow deploy запускается вручную из main, после разрешения публикации; затем можно согласовать автоматический запуск на push. URL и baseUrl вычисляются из GITHUB_REPOSITORY (локально fallback Learn Engine); для custom domain задать SITE_URL и BASE_URL. Build не отключает broken links. CI и Pages дополнительно выполняют npm audit --audit-level=high; высокие и критические advisory блокируют публикацию. Не запускать workflow без разрешения. Если Pages ещё не настроен, приложение можно собирать и проверять в CI без публикации.
