# CBT Diary — Дневник автоматических мыслей

Когнитивно-поведенческая терапия. Веб-приложение для фиксации и анализа автоматических мыслей.

## Назначение

Помогает пользователям КПТ-терапии отслеживать автоматические мысли, эмоции и поведение в структурированном формате: триггер → мысль → эмоция → интенсивность → поведение. Цветовая кодировка карточек по интенсивности даёт мгновенную визуальную обратную связь.

## Реализованные функции (v1)

| # | Функция |
|---|---------|
| 1 | **Mock-авторизация** — вход по email + пароль (демонстрационный режим). Пароли не проверяются, сессия хранится в `localStorage`. |
| 2 | **CRUD записей** — создание, просмотр, редактирование, удаление КПТ-записей. |
| 3 | **Список записей** — хронологическая лента с цветовой индикацией интенсивности. |
| 4 | **12 эмоций** — уникальные SVG-иллюстрации (тревога, злость, страх, грусть, усталость, разочарование, беспокойство, стыд, вина, радость, спокойствие, удивление). |
| 5 | **Слайдер интенсивности** — 1–10 с тремя цветовыми сегментами (низкая / средняя / высокая). |
| 6 | **SupportTipCard** — «Мысль дня» из внешнего API (Advice Slip → MyMemory Translate) с CBT-вопросами для рефлексии. |
| 7 | **Автоставление даты/времени** — `createdAt` / `updatedAt` генерируются автоматически. |
| 8 | **Обратная совместимость** — старые записи из `localStorage` корректно отображаются. |

> **Авторизация** — демонстрационная (mock). Данные сессии хранятся в открытом виде в `localStorage`. Не используйте для production.

> **Хранение данных** — `localStorage` браузера. Данные не синхронизируются между устройствами и не требуют бэкенда.

## Технологический стек

| Слой | Технология |
|------|-----------|
| Фреймворк | React 19 + TypeScript (TSX) |
| Сборщик | Vite 7 (Rollup) |
| Стилизация | Tailwind CSS v4 + shadcn/ui (@base-ui/react) |
| Шрифты | CAKRA (заголовки) + Plus Jakarta Sans (текст, SIL OFL) |
| Хранение | `localStorage` браузера |
| Линтинг | oxlint |
| Тестирование | Vitest + RTL + jsdom |

## Установка и запуск

```bash
# 1. Перейти в папку проекта
cd cbt-diary

# 2. Установить зависимости
npm install

# 3. Запустить dev-сервер
npm run dev
# → http://localhost:5173

# 4. Сборка для продакшена
npm run build
# → папка dist/

# 5. Запуск тестов
npm run test
# → vitest run (exit после завершения)

# 6. Watch-режим тестов
npm run test:watch
# → vitest (интерактивный)

# 7. E2E smoke-тесты (Playwright)
npm run test:e2e
# → Playwright E2E против опубликованного сайта

# 8. E2E в headed-режиме (для отладки)
SMOKE_BASE_URL=https://kibelousova.github.io/cbt-diary/ npm run test:e2e:headed
```

## Структура проекта

```
cbt-diary/
├── src/
│   ├── App.tsx                  # Корневой контейнер (state-based routing)
│   ├── types.ts                 # ThoughtEntry, EMOTION_PRESETS
│   ├── hooks/                   # useLocalStorage, useAuth
│   └── components/              # UI-компоненты + shadcn/ui
├── public/fonts/                # CAKRA-Normal.otf
├── package.json
├── vite.config.ts
└── index.css                    # Дизайн-токены, анимации
```

## Сторонние ресурсы

Шрифты: Plus Jakarta Sans — [SIL Open Font License 1.1](LICENSE.fonts). CAKRA — источник лицензии не определён.

## Сборка и публикация

### Локальная сборка

```bash
npm run build   # tsc -b && vite build → dist/
npm run preview # локальный просмотр собранной версии
```

Результат сборки — статические файлы в `dist/`. Все пути к ресурсам (JS, CSS, шрифты)
автоматически преобразуются в относительные с базовым префиксом `/cbt-diary/`.

### Автоматическая публикация (CI/CD)

При каждом пуше в `main` или pull request в `main` запускается GitHub Actions workflow:

1. **CI (Test & Build)** — на ubuntu-latest:
   - Установка Node.js 20
   - `npm ci` — установка зависимостей из lock-файла
   - `npm run test` — запуск 98 автотестов (Vitest + jsdom)
   - `npm run lint` — линтинг через oxlint
   - `npm run build` — production-сборка

2. **Deploy (GitHub Pages)** — выполняется только при push в `main`:
   - Повторный запуск тестов и сборки
   - Загрузка `dist/` как artifact через `actions/upload-pages-artifact@v3`
   - Публикация на GitHub Pages через `actions/deploy-pages@v4`

3. **E2E Smoke Tests** — выполняется после успешного Deploy (только push в `main`):
   - Установка Playwright Chromium + системные зависимости (`--with-deps`)
   - `npm run test:e2e` — запуск 11 E2E smoke-тестов против опубликованного HTTPS-сайта
   - При падении: артефакт `playwright-report/` (HTML-отчёт) с сохранением на 7 дней

Результат: https://kibelousova.github.io/cbt-diary/

### Настройка GitHub Pages

Для работы автоматической публикации необходимо:

1. **GitHub Settings → Pages → Source**: выбрать `GitHub Actions`
2. **GitHub Settings → Pages → Environment**: подтвердить `github-pages`
3. Убедиться, что в `vite.config.ts` установлено `base: '/cbt-diary/'`
   (должно совпадать с именем репозитория)

### Конфигурация Vite для подпути

При публикации на `https://{user}.github.io/{repo}/` в `vite.config.ts`
должна быть установлена опция `base`, равная `/<repo>/`. Это гарантирует,
что все пути к статическим ресурсам (JS, CSS, шрифты) будут сгенерированы
с правильным префиксом.

```ts
export default defineConfig({
  base: '/cbt-diary/',  // ← должно совпадать с именем репозитория
  // ...
})
```

Шрифты из `src/fonts/` обрабатываются Vite как assets и попадают в `dist/assets/`
с хешированными именами. В CSS URL-адреса трансформируются автоматически.
