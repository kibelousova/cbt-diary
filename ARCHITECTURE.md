# ARCHITECTURE.md — CBT Diary

> Актуальная архитектура ИДЗ2. React SPA размещается на GitHub Pages. Supabase предоставляет авторизацию и хранение дневника.

## Стек

| Слой | Технологии |
|------|------------|
| Фреймворк | Vite 7 + React 19 (TSX) |
| Сборка | @vitejs/plugin-react (Rollup) |
| Стилизация | Tailwind CSS v4 + shadcn/ui (base-ui/react) |
| Состояние | React state, `useAuth` и `useSupabaseData` |
| Хранение записей | Supabase Postgres, таблица `public.thoughts` |
| Авторизация | Supabase Auth по email и паролю или через Google |
| Роутинг | Без роутера — state-based screens (`auth` / `list` / `create` / `detail`) |
| Шрифт | CAKRA (заголовки) + Plus Jakarta Sans (основной текст, кириллица) |

## Данные

### ThoughtEntry

```ts
interface ThoughtEntry {
  id: string;           // UUID записи в Supabase
  trigger: string;      // Ситуация/триггер
  thought: string;      // Автоматическая мысль
  emotion: string;      // Название эмоции (из пресета)
  emotionEmoji: string; // Эмодзи пресета, интерфейс использует SVG
  intensity: number;    // 1–10
  behavior: string;     // Поведение (опционально)
  createdAt: string;    // ISO-дата
  updatedAt: string;    // ISO-дата
}
```

### Хранение и изоляция

- [Схема базы](supabase/schema.sql) создаёт таблицу `public.thoughts`. База генерирует UUID и начальные даты, триггер обновляет `updated_at` при изменении записи.
- `useSupabaseData` загружает, сохраняет и удаляет записи через Supabase JS. Хук сопоставляет строки базы с `ThoughtEntry` и фильтрует операции по владельцу. На сервере RLS проверяет совпадение `auth.uid()` и `user_id`. Права на операции с таблицей выданы роли `authenticated`.
- React монтирует `Diary` с ключом `userId`, поэтому при смене аккаунта его открытая запись и список сбрасываются. Старые записи ИДЗ1 под ключом `cbt-diary-entries` остаются в браузере без автоматического импорта.

### External API: SupportTipCard «Фокус поддержки»

Компонент `SupportTipCard.tsx` запрашивает поддерживающую мысль из **двойной API-цепочки** при открытии записи в режиме просмотра.

**API Step 1 — Advice Slip:** `https://api.adviceslip.com/advice` (без ключей, публичный)

```ts
// Response format:
{
  "slip": {
    "id": number,
    "advice": string  // English text
  }
}
```

**API Step 2 — MyMemory Translate:** `https://api.mymemory.translated.net/get?q=${encodeURIComponent(adviceText)}&langpair=en|ru`

```ts
// Response format (simplified):
{
  "responseData": {
    "translatedText": string  // Russian translation
  }
}
```

**Flow:**

1. `useEffect` при монтировании компонента делает `fetch(adviceslip)`.
2. Параметр `t=${Date.now()}` добавлен для предотвращения кэширования браузером.
3. При получении английского текста — автоматически второй `fetch` к MyMemory Translate (`langpair=en|ru`).
4. **Успех:** переведённый на русский текст `responseData.translatedText` отображается в блоке «Мысль дня».
5. **Ошибка** (любой API недоступен, 4xx/5xx, CORS): показывается fallback-совет из массива `FALLBACK_TIPS` на русском + пометка «(показывается сохранённый совет)».
6. Кнопка «Обновить мысль» вызывает `fetchTip()` повторно (пере-fetch обе цепочки).

**CBT-вопросы для рефлексии:**

Внутри карточки — динамический блок **«Вопрос для КПТ-рефлексии»**, который подбирается по `entry.emotion` и `entry.intensity`:

| Эмоция | Высокая интенсивность (8–10) | Средняя (5–7) | Низкая (1–4) |
|--------|------------------------------|---------------|--------------|
| Тревога | Проверка фактов, де-катастрофизация | Альтернативное объяснение | Что хорошего уже происходит? |
| Страх | Оценка реальной опасности | Контроль vs неконтроль | Вспомни успех в похожей ситуации |
| Вина | Само-сострадание, двойные стандарты | Что бы ты сказал себе, если бы любил? | Что ты узнал? |
| Стыд | Отделение чувства от фактов | Почему ты заслуживаешь поддержку? | Что в тебе сильное? |
| Злость | Анализ нарушенных границ | Что подконтрольно? | Что тебя поддерживает? |
| Разочарование | Анализ нереалистичных ожиданий | Чего ты заслуживаешь? | На что опереться? |
| Грусть | Маленький шаг для себя | Кто приносит поддержку? | Что приносило радость? |
| Усталость | Право на отдых, не слабость | Что наполняет энергией? | Вспомни момент лёгкости |
| Радость | Якорение позитивного опыта | Запомни это чувство | Что радовало на неделе? |
| Спокойствие | Как удержать мир? | Что дало ощущение мира? | Вспомни безопасность |
| Беспокойство | Что ты можешь контролировать прямо сейчас? | Есть ли альтернативный взгляд? | Вспомни, когда тревога стихала |
| Удивление | Что тебя сейчас радует — даже маленькое? | На что ты можешь опереться? | Вспомни момент лёгкости |

**Компонент:**

- `src/components/SupportTipCard.tsx` — рендерится в `EntryDetail.tsx` только при `mode === 'view'`.
- Принимает `entry: ThoughtEntry` (emotion + intensity для CBT-вопросов).
- Состояния: `loading` («Подбираем поддерживающую мысль...»), `tip`, `error`.
- Стиль: DESIGN.md — `bg: #FFFFFF`, `border: 1px solid #181A1F`, `borderRadius: 22px`, `padding: 20px`.

## Авторизация и сессия

- `AuthScreen` показывает вход, регистрацию с подтверждением email, запрос восстановления и форму нового пароля. `useAuth` вызывает Supabase Auth, выводит состояние загрузки и передаёт ошибку callback в интерфейс.
- Для Google Supabase принимает callback провайдера и возвращает браузер на URL из текущего origin и Vite `BASE_URL`. В разрешённых URL Supabase указаны `http://localhost:5173/cbt-diary/` и `https://kibelousova.github.io/cbt-diary/`. Политика `public/privacy.html` доступна по подпути приложения.
- При загрузке SDK обрабатывает callback. Хук ждёт `initialize()`, читает сессию через `getSession()` и реагирует на изменения через `onAuthStateChange`. Событие восстановления открывает форму нового пароля. Выход завершает локальную сессию и возвращает к форме входа.
- SDK хранит сессию в `localStorage`. Ограничения браузерной сессии, implicit flow и результат прямой проверки RLS описаны в [SECURITY.md](SECURITY.md).

## Архитектура компонентов

```
App (загрузка, авторизация и Diary)
├── AuthScreen              ← формы входа, регистрации и восстановления
├── useAuth                 ← хук управления сессией Supabase
├── useSupabaseData         ← CRUD записей владельца в Diary
├── SupportTipCard          ← внешнее API: Advice Slip → MyMemory Translate (только view mode)
├── EntryCard               ← список записей (лента, цветовая кодировка)
├── EntryForm               ← создание / редактирование
├── EntryDetail             ← просмотр / edit-mode → EntryForm
├── DeleteConfirmModal      ← модал подтверждения удаления
├── EmptyState              ← пустая лента
└── ui/*                    ← shadcn/ui: Button, Card, Dialog, Slider, Textarea
```

### Состояния экрана

| screen | detailMode | отображается |
|--------|-----------|-------------|
| `'auth'` | — | `<AuthScreen>` — формы авторизации и восстановления |
| `'list'` | — | Список или EmptyState |
| `'create'` | — | EntryForm (пустой) |
| `'detail'` | `'view'` | EntryDetail (read-only) |
| `'detail'` | `'edit'` | EntryForm (с данными) |

## CI/CD и развёртывание

### GitHub Actions Workflow

Файл: `.github/workflows/ci-cd.yml`

Workflow запускается на `push` и `pull_request` в `main`.

```
PR → main        ci (Gitleaks → Vitest → lint → сборка)
Push → main      ci (Gitleaks → Vitest → lint → сборка → артефакт)
                 → deploy (GitHub Pages) → smoke (Playwright по page_url)
```

- Actions закреплены на полных SHA, checkout отключает сохранение Git-учётных данных. Gitleaks сканирует полную доступную историю с правилами по умолчанию.
- Сборка получает публичные переменные Supabase из переменных репозитория и проверяет формат `sb_publishable_…`. Тестовые email и пароль доступны только шагу Playwright из Actions Secrets.
- `pages: write` и `id-token: write` используются только в job деплоя. Прогоны для `main` выполняются последовательно, чтобы smoke успевал удалить свои записи до следующего деплоя. Устаревший запуск для того же PR отменяется.
- Playwright использует обычный вход Supabase по email. Резервная очистка авторизуется отдельно под тем же тестовым аккаунтом и фильтрует записи по владельцу и уникальному маркеру.

### Vite Base Path

```ts
// vite.config.ts
export default defineConfig({
  base: '/cbt-diary/',  // Идентично имени репозитория
  // ...
})
```

Это влияет на:
- HTML `<script>` / `<link>` теги → `/cbt-diary/assets/...`
- CSS `url()` для шрифтов → `/cbt-diary/assets/...`
- HTML и публичные ресурсы доступны под `/cbt-diary/`, включая `/cbt-diary/privacy.html`.

Шрифты размещены в `src/fonts/` (обработка через Vite asset pipeline).
Файл `public/fonts/` сохранён для совместимости с локальной разработкой.
