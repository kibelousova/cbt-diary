# ARCHITECTURE.md — CBT Diary

> Структура данных, слои, планировка на будущее.

> **ИДЗ2, этап 1.** Локальная версия использует Supabase Auth и таблицу `public.thoughts` из [`supabase/schema.sql`](supabase/schema.sql), которую нужно выполнить в SQL Editor проекта. RLS ограничивает чтение и изменение строк их владельцем (`user_id`). Старые записи остаются в браузере под ключом `cbt-diary-entries` и автоматически в аккаунты не переносятся. Блоки ниже о mock-авторизации и localStorage описывают версию ИДЗ1.
>
> **Google OAuth.** Supabase Auth принимает callback от Google и возвращает браузер на URL из текущего origin и Vite `BASE_URL`. Для этого в Supabase добавляются `http://localhost:5173/cbt-diary/` и `https://kibelousova.github.io/cbt-diary/`. Приложение ждёт обработки callback в SDK, читает сессию через `getSession()` и отслеживает дальнейшие изменения через `onAuthStateChange`. Политика из `public/privacy.html` копируется в корень сборки и доступна без сессии.

## Стек

| Слой | Технологии |
|------|------------|
| Фреймворк | Vite 7 + React 19 (TSX) |
| Сборка | @vitejs/plugin-react (Rollup) |
| Стилизация | Tailwind CSS v4 + shadcn/ui (base-ui/react) |
| Стейт | React useState + кастомный хук `useLocalStorage` |
| Хранение | `localStorage` браузера (ключ `cbt-diary-entries`) |
| Авторизация | **mock** — `localStorage` ключ `cbt-diary-auth` (см. ниже) |
| Роутинг | Без роутера — state-based screens (`auth` / `list` / `create` / `detail`) |
| Шрифт | CAKRA (заголовки) + Plus Jakarta Sans (основной текст, кириллица) |

## Данные

### ThoughtEntry

```ts
interface ThoughtEntry {
  id: string;           // `${Date.now()}-${random}`
  trigger: string;      // Ситуация/триггер
  thought: string;      // Автоматическая мысль
  emotion: string;      // Название эмоции (из пресета)
  emotionEmoji: string; // Эмодзи — только для backward-compat с localStorage
  intensity: number;    // 1–10
  behavior: string;     // Поведение (опционально)
  createdAt: string;    // ISO-дата
  updatedAt: string;    // ISO-дата
}
```

### localStorage

```js
// Ключ:
'cbt-diary-entries'

// Значение:
JSON.parse(localStorage.getItem('cbt-diary-entries')) // ThoughtEntry[]
```

### Ограничения localStorage

| Ограничение | Описание |
|-------------|----------|
| Привязка к браузеру/устройству | Данные хранятся в конкретном браузере на конкретном устройстве. Не синхронизируются между устройствами. |
| Отсутствие синхронизации | Если пользователь откроет дневник в другом браузере или на телефоне — данные будут пустыми (или отдельными). |
| Ограничение объёма | ~5 МБ на домен. В текущем прототипе записи содержат только текст — этот лимит практически бесконечен для пользовательского сценария. |
| Потеря данных | При полной очистке хранилища браузера (кэш, cookie, все данные сайта) все записи дневника безвозвратно удаляются. Резервное копирование отсутствует (план — экспорт в v2+). |
| UI-потоковое хранилище | `localStorage` синхронный API — блокирует main thread при записи/чтении. Для текущего объёма данных (десятки записей) это незаметно. |

### Миграция данных

При добавлении новых полей в `ThoughtEntry`:
1. Поля с дефолтами (`''`, `0`, `null`) — обратная совместимость не ломается
2. Поля с обязательными значениями — нужна функция миграции в `useLocalStorage`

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

### Mock-авторизация

> ⚠️ **Внимание:** это **UI-прототип** без серверной проверки и криптографической защиты.
> Данные сессии хранятся в localStorage в открытом виде. **Не используйте для production.**

```ts
interface AuthSession {
  email: string;
}
```

```js
// Ключ:
'cbt-diary-auth'

// Значение (JSON):
JSON.parse(localStorage.getItem('cbt-diary-auth')) // AuthSession | null

// Если null — пользователь гость, показывается AuthScreen.
// Если объект { email: "..." } — пользователь авторизован, показывается лента.
```

**Flow:**

1. При загрузке `App.tsx` проверяет `isLoggedIn` через хук `useAuth`.
2. Если `null` → рендерит `<AuthScreen>` (форма email + пароль).
3. Валидация: email содержит `@`, пароль ≥ 4 символов.
4. При успешном submit → `setTimeout(500ms)` → `localStorage.setItem('cbt-diary-auth', JSON.stringify({ email }))` → переход к `screen: 'list'`.
5. При перезагрузке страницы сессия сохраняется (читается из `localStorage` при монтировании `App.tsx`).
6. Кнопка «Выйти» в шапке → `localStorage.removeItem('cbt-diary-auth')` → `screen: 'auth'`. **Данные дневника (`cbt-diary-entries`) НЕ удаляются.**

**Компоненты:**

- `src/hooks/useAuth.ts` — хук, обёртка над `useLocalStorage` для ключа `cbt-diary-auth`.
- `src/components/AuthScreen.tsx` — экран входа: карточка с email/password полями и кнопкой «Войти».

## Архитектура компонентов

```
App (state container, screens: auth/list/create/detail)
├── AuthScreen              ← экран входа (email + пароль, валидация, loading)
├── useAuth                 ← хук управления сессией (cbt-diary-auth)
├── useLocalStorage         ← generic хук для любого ключа localStorage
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
| `'auth'` | — | `<AuthScreen>` — форма входа (email + пароль) |
| `'list'` | — | Список или EmptyState |
| `'create'` | — | EntryForm (пустой) |
| `'detail'` | `'view'` | EntryDetail (read-only) |
| `'detail'` | `'edit'` | EntryForm (с данными) |

## Слои (на будущее)

```
┌─────────────────────────────────┐
│  Presentation (React components)│
├─────────────────────────────────┤
│  State Layer (useState + hooks) │
├─────────────────────────────────┤
│  Data Layer (localStorage)      │
├─────────────────────────────────┤
│  Future: API Layer (mock → real)│
└─────────────────────────────────┘
```

### Mock API (предполагаемая архитектура)

При подключении бэкенда:
1. Выделить `useLocalStorage` в `DataStorage` интерфейс
2. Заменить реализацию на `ApiStorage` с `fetch`
3. Добавить `AuthProvider` для регистрации/входа
4. Добавить `useThoughts` hook с серверным кэшированием

## CI/CD и развёртывание

### GitHub Actions Workflow

Файл: `.github/workflows/ci-cd.yml`

Workflow запускается на `push` и `pull_request` в `main`.

```
PR → main        ci (Vitest → lint → сборка)
Push → main      ci (Vitest → lint → сборка → артефакт)
                 → deploy (GitHub Pages) → smoke (Playwright по page_url)
```

- Сборка получает публичные переменные Supabase из переменных репозитория. Тестовые email и пароль доступны только шагу Playwright из Actions Secrets.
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
- `index.html` entry point → `/cbt-diary/src/main.tsx`

Шрифты размещены в `src/fonts/` (обработка через Vite asset pipeline).
Файл `public/fonts/` сохранён для совместимости с локальной разработкой.
