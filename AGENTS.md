# CBT Diary — Project Instructions

> Когнитивно-поведенческая терапия. Дневник автоматических мыслей.

## Быстрый старт

```bash
cd cbt-diary
npm ci               # установка по lockfile
npm run dev          # → http://localhost:5173/cbt-diary/
npm run build        # проверка сборки перед коммитом
npm run test         # 112 тестов Vitest
npm run test:e2e     # Playwright: localhost:5173/cbt-diary/ или SMOKE_BASE_URL
```

Для всех 14 smoke-сценариев задайте в `.env.local` переменные `SMOKE_TEST_EMAIL` и `SMOKE_TEST_PASSWORD` отдельного пустого подтверждённого аккаунта. GitHub Actions запускает проверки под Node.js 24.
Модульные тесты используют Vitest 4. Сборке нужен публичный ключ Supabase с префиксом `sb_publishable_`. Проверки безопасности описаны в [SECURITY.md](SECURITY.md).

## Структура

```
cbt-diary/
├── src/
│   ├── App.tsx              ← Корневой контейнер (state: list/create/detail)
│   ├── index.css            ← DESIGN.md — все цвета, типографика, компоненты
│   ├── types.ts             ← ThoughtEntry, EMOTION_PRESETS
│   ├── test-setup.ts        ← jest-dom matchers для тестов
│   ├── hooks/
│   │   ├── useAuth.ts       ← сессия Supabase
│   │   └── useSupabaseData.ts ← CRUD записей владельца
│   ├── components/
│   │   ├── EntryCard.tsx    ← Карточка в ленте (цвет по интенсивности)
│   │   ├── EntryForm.tsx    ← Форма создания/редактирования
│   │   ├── EntryForm.test.tsx ← Тесты формы
│   │   ├── EntryDetail.tsx  ← Просмотр/редактирование записи
│   │   ├── EmotionIcon.tsx  ← 12 уникальных SVG-иконки эмоций
│   │   ├── EmotionSelector.tsx ← Выбор эмоции (чипсы)
│   │   ├── IntensitySlider.tsx ← Слайдер 1–10 с тремя сегментами
│   │   ├── EmptyState.tsx   ← Пустой экран с CTA
│   │   ├── DeleteConfirmModal.tsx ← Модал удаления
│   │   └── ui/              ← shadcn/ui компоненты
│   └── lib/                 ← клиент Supabase, типы базы и утилиты
├── package.json
├── vitest.config.ts         ← Конфигурация тестового окружения
├── vite.config.ts           ← Tailwind v4 плагин + @alias
├── components.json          ← shadcn/ui конфигурация
└── TEST_PLAN.md             ← План автоматического тестирования
```

## Правила

### Документы (читать перед изменениями)
1. `PRD.md` — функции, сценарии, что входит/не входит в v1
2. `DESIGN.md` — цвета, типографика, компоненты, Do's/Don'ts
3. `ARCHITECTURE.md` — структура данных, API-слой, авторизация

### Запуск и сборка
```bash
cd cbt-diary
npm run dev          # dev server, HMR
npm run build        # tsc -b && vite build — ОБЯЗАТЕЛЬНА перед изменениями
```

### Тесты
```bash
cd cbt-diary
npm run test         # разовый прогон Vitest
npm run test:watch   # режим наблюдения Vitest
```

> ⚠️ Тесты используют `jsdom` окружение. Файлы тестов — `*.test.{ts,tsx}` в `src/`.
> Конфигурация находится в `vitest.config.ts`. MSW подменяет внешние API советов. Локальные тесты Vitest используют моки Supabase, Playwright работает с реальным Supabase.
> Полный план — `TEST_PLAN.md`.

### Особенности
- **Данные**: Supabase Postgres, таблица `public.thoughts` с RLS по владельцу. Формат интерфейса — `ThoughtEntry` из `types.ts`.
- **Цветовая кодировка**: `getIntensityLevel()` из `types.ts` → low(1-4) `#96F2D7`, medium(5-7) `#FFE066`, high(8-10) `#FFA8A8`
- **Эмоции**: все 12 иконок в `EmotionIcon.tsx` уникальны, эмодзи в данных для compat с localStorage
- **shadcn/ui**: компоненты в `@/components/ui/` (base-ui/react), `@/lib/utils.ts`
- **Путь-алиас**: `@/*` → `src/*` (настроен в vite.config.ts и tsconfig.app.json)
- **Кнопки**: всегда порядок — второстепенное слева, главное справа
- **DESIGN.md — шапка**: `static` блок (не `sticky`/`fixed`), прозрачный фон (`bg-transparent`), fade-оверлей `pointer-events-none` на верхнем крае
- **DESIGN.md — кнопка «+ Новая запись»**: видна в шапке ТОЛЬКО на экране списка И при `entries.length > 0`
- **DESIGN.md — поля ввода**: единая чёрная рамка `border: 1px solid #181A1F` всегда (не только при фокусе)

### Что проверять после доработки
1. `npm run build` — без ошибок
2. `http://localhost:5173/cbt-diary/` — интерфейс открывается
3. Supabase — записи сохраняются и загружаются после перезагрузки, доступ к ним есть только у владельца
4. Цветовая кодировка — интенсивность отображается правильно
5. Все 12 эмоций — SVG-иконки уникальны
6. Старые записи под ключом `cbt-diary-entries` остаются в браузере. В Supabase записи привязываются к подтверждённому аккаунту.

### Обновление документов
- Изменилось поведение/функции → **обновить `PRD.md`**
- Изменились стили/цвета/компоненты → **обновить `DESIGN.md`**
- Изменилась структура данных, добавлена авторизация или API → **обновить `ARCHITECTURE.md`**
- Изменились зависимости/команды → **обновить этот файл**

### Функции и PRD
- Не добавляй функции вне согласованного объёма в `PRD.md` без явного разрешения пользователя
- Для демо возможны mock-вход и mock-API-фичи — только после согласования
