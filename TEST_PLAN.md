# TEST_PLAN.md — План автоматического тестирования CBT Diary

> Актуально для ИДЗ2. План обновляется по мере реализации.

---

## Стек тестирования

| Инструмент | Версия | Назначение |
|------------|--------|-----------|
| **Vitest** | 3.2.7 | Среда выполнения тестов |
| **@testing-library/react** | 16.3.3 | Component-тесты React |
| **@testing-library/jest-dom** | 6.9.1 | Кастомные matchers (toBeInTheDocument и др.) |
| **@testing-library/user-event** | 14.6.15 | Эмуляция действий пользователя |
| **jsdom** | 24.1.3 | DOM-окружение для тестов |
| **msw** | 2.15.0 | Mock Service Worker (Batch 3) |
| **Playwright** | 1.50+ | E2E-тесты (Batch 6) |

**Команды:**
```bash
npm run test        # Vitest — unit + component + integration тесты
npm run test:watch  # Vitest — интерактивный watch-режим
npm run test:e2e    # Playwright — E2E smoke-тесты против опубликованного сайта
npm run test:e2e:headed  # Playwright — с видимым браузером (для отладки)
npm run test:e2e:ui    # Playwright — Playwright Test UI
```

---

## Сводная матрица

| Категория | Уровень | Всего | Batch 1 | Batch 2 | Batch 3 | Batch 4 | Batch 5 | Batch 6 | Статус |
|-----------|---------|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| Unit (логика / утилиты) | Unit | 27 | 11 | 0 | 0 | 7 | 0 | 0 | **27/27** |
| Component | Component | 57 | 9 | 25 | 16 | 7 | 0 | 0 | **57/57** |
| Integration | Integration | 14 | 0 | 0 | 0 | 0 | 14 | 0 | **14/14** |
| E2E (Playwright) | E2E | 3 | 0 | 0 | 0 | 0 | 0 | 11 | **11/11** |
| **Итого** | | **98** | **20** | **25** | **16** | **14** | **14** | **11** | **109/109** |

> **Примечание:** useLocalStorage.test.ts (9 unit-тестов) не отнесён ни к одному батчу — это вспомогательные тесты хука, добавленные параллельно с авторизацией. Они проходят (9/9) и включены в общий итог.

### Распределение по файлам

| Файл | Категория | Кол-во | Батч |
|------|-----------|:---:|------|
| `src/types.test.ts` | Unit | 11 | 1 |
| `src/components/EntryForm.test.tsx` | Component | 9 | 1 |
| `src/components/EntryCard.test.tsx` | Component | 9 | 2 |
| `src/components/EntryDetail.test.tsx` | Component | 6 | 2 |
| `src/components/DeleteConfirmModal.test.tsx` | Component | 5 | 2 |
| `src/components/EmptyState.test.tsx` | Component | 3 | 2 |
| `src/components/IntensitySlider.test.tsx` | Component | 2 | 2 |
| `src/components/SupportTipCard.test.tsx` | Component | 16 | 3 |
| `src/components/AuthScreen.test.tsx` | Component | 7 | 4 |
| `src/hooks/useAuth.test.ts` | Unit | 7 | 4 |
| `src/hooks/useLocalStorage.test.ts` | Unit | 9 | — (доп.) |
| `src/integration.test.tsx` | Integration | 14 | 5 |

---

## Batch 1 — Основная логика и создание записи ✅ РЕАЛИЗОВАНО

Реализовано: 12 тестов (11 unit + 9 component).

| # | ID | Описание | Ур. | Статус |
|---|----|----------|-----|--------|
| 1 | UT-001a | `getIntensityLevel(1)` → `'low'` | Unit | ✅ |
| 2 | UT-001b | `getIntensityLevel(4)` → `'low'` | Unit | ✅ |
| 3 | UT-001c | `getIntensityLevel(5)` → `'medium'` | Unit | ✅ |
| 4 | UT-001d | `getIntensityLevel(7)` → `'medium'` | Unit | ✅ |
| 5 | UT-001e | `getIntensityLevel(8)` → `'high'` | Unit | ✅ |
| 6 | UT-001f | `getIntensityLevel(10)` → `'high'` | Unit | ✅ |
| 7 | UT-003a | `generateId()` — уникальность 50 вызовов | Unit | ✅ |
| 8 | UT-003b | `generateId()` — длина ≥ 10 | Unit | ✅ |
| 9 | UT-004a | `EMOTION_PRESETS.length === 12` | Unit | ✅ |
| 10 | UT-004b | `EMOTION_PRESETS` — все label уникальны | Unit | ✅ |
| 11 | UT-004c | `EMOTION_PRESETS` — все emoji не пусты | Unit | ✅ |
| 12 | CT-006a | Успешное создание записи (все поля) | Component | ✅ |
| 13 | CT-006b | Успешное создание записи (без поведения) | Component | ✅ |
| 14 | CT-007 | Невозможно сохранить без триггера | Component | ✅ |
| 15 | CT-008 | Невозможно сохранить без мысли | Component | ✅ |
| 16 | CT-009 | Невозможно сохранить без эмоции | Component | ✅ |
| 17 | CT-010 | Сохранение без необязательного поля «Поведение» | Component | ✅ |
| 18 | CT-014 | trim() пробелов в текстовых полях | Component | ✅ |
| 19 | CT-011 | Отмена не вызывает onSave | Component | ✅ |
| 20 | Доп. | Пробельные поля проходят валидацию как пустые | Component | ✅ |

---

## Batch 2 — Просмотр, редактирование, удаление, сортировка, цвета ✅ РЕАЛИЗОВАНО

Реализовано: 25 тестов (0 unit + 25 component).

| # | ID | Описание | Ур. | Статус |
|---|----|----------|-----|--------|
| 1 | CT-017a | EntryCard — цвет low intensity (4) | Component | ✅ |
| 2 | CT-017b | EntryCard — цвет low intensity (1) | Component | ✅ |
| 3 | CT-018a | EntryCard — цвет med intensity (5) | Component | ✅ |
| 4 | CT-018b | EntryCard — цвет med intensity (7) | Component | ✅ |
| 5 | CT-019a | EntryCard — цвет high intensity (8) | Component | ✅ |
| 6 | CT-019b | EntryCard — цвет high intensity (10) | Component | ✅ |
| 7 | CT-020a | EntryCard — клик вызывает onClick | Component | ✅ |
| 8 | CT-020b | EntryCard — отображает эмоцию и название | Component | ✅ |
| 9 | CT-021 | EntryCard — обрезка длинного trigger | Component | ✅ |
| 10 | CT-022a | EntryDetail — режим view: отображаются все поля | Component | ✅ |
| 11 | CT-022b | EntryDetail — режим view: кнопки "Удалить" и "Редактировать" | Component | ✅ |
| 12 | CT-022c | EntryDetail — режим view: название эмоции | Component | ✅ |
| 13 | CT-022d | EntryDetail — режим view: скрытие пустого behavior | Component | ✅ |
| 14 | CT-023 | EntryDetail — режим edit: кнопка "Отмена", нет кнопок view | Component | ✅ |
| 15 | CT-024 | EntryDetail — кнопка "К списку" вызывает onBack | Component | ✅ |
| 16 | CT-025a | DeleteConfirmModal — заголовок, превью, предупреждение | Component | ✅ |
| 17 | CT-025b | DeleteConfirmModal — кнопка "Удалить" вызывает onConfirm | Component | ✅ |
| 18 | CT-026 | DeleteConfirmModal — кнопка "Отмена" вызывает onCancel | Component | ✅ |
| 19 | CT-029a | EmptyState — текст "Записей пока нет" | Component | ✅ |
| 20 | CT-029b | EmptyState — CTA-кнопка "+ Новая запись" | Component | ✅ |
| 21 | CT-029c | EmptyState — клик по CTA вызывает onNewEntry | Component | ✅ |
| 22 | IS-001 | IntensitySlider — отображает текущее значение | Component | ✅ |
| 23 | IS-002 | IntensitySlider — переключение значений через rerender | Component | ✅ |
| 24 | DC-001 | DeleteConfirmModal — исправлен невалидный HTML (вложенные <p>) | Component | ✅ |
| 25 | IS-003 | IntensitySlider — значения отображаются при разных интенсивностях | Component | ✅ |

> ⚠️ **Исключение:** Интерактивное тестирование изменения значения через клик по track IntensitySlider **невозможно в jsdom** из-за отсутствия layout-метриок (getBoundingClientRect возвращает все нули). Этот сценарий перенесён в **Batch 6 (Playwright E2E)**.

---

## Batch 3 — Внешние API, ошибки, CBT-вопросы ✅ РЕАЛИЗОВАНО

Реализовано: 16 тестов (0 unit + 16 component). Файл: `src/components/SupportTipCard.test.tsx`.
MSW (Mock Service Worker) используется для перехвата всех внешних HTTP-запросов.

| # | ID | Описание | Ур. | Статус |
|---|----|----------|-----|--------|
| 1 | CT-030 | SupportTipCard — успешный API (mock) | Component | ✅ |
| 2 | CT-030-b | SupportTipCard — не показывает ошибку при успехе | Component | ✅ |
| 3 | CT-031 | SupportTipCard — fallback при ошибке API (500) | Component | ✅ |
| 4 | CT-031-b | SupportTipCard — пометка fallback при ошибке | Component | ✅ |
| 5 | CT-032 | CBT-вопросы: Тревога + high intensity | Component | ✅ |
| 6 | CT-032-b | CBT-вопросы: Грусть + medium intensity | Component | ✅ |
| 7 | CT-032-c | CBT-вопросы: Радость + low intensity | Component | ✅ |
| 8 | CT-032-d | CBT-вопросы: fallback для неизвестной эмоции | Component | ✅ |
| 9 | CT-033 | Кнопка «Обновить мысль» перезапускает загрузку | Component | ✅ |
| 10 | PRIV-001 | Конфиденциальность: личные данные не передаются в API | Component | ✅ |
| 11 | PRIV-002 | Конфиденциальность: в MyMemory передаётся только текст совета | Component | ✅ |
| 12 | ERR-001 | HTTP 404 от Advice Slip API → fallback | Component | ✅ |
| 13 | ERR-002 | HTTP 500 от MyMemory Translate → fallback | Component | ✅ |
| 14 | RESP-001 | Пустой ответ от Advice Slip API → fallback | Component | ✅ |
| 15 | RESP-002 | Некорректная структура ответа MyMemory → fallback | Component | ✅ |
| 16 | LOAD-001 | Состояние загрузки при начальном рендере | Component | ✅ |

> **Техническое примечание:** MSW настроен через `setupServer` с `server.listen()`/`server.close()` в `beforeAll`/`afterAll`. Каждый тест вызывает `server.resetHandlers()` для изоляции. Тест конфиденциальности (PRIV-001) использует MSW-интерцепцию для записи URL всех перехваченных запросов — избегая конфликта с `global.fetch`, который нарушает работу MSW.

---

## Batch 4 — Авторизация (mock, localStorage)

> ⚠️ В v1 авторизация — mock через `localStorage` (без серверной проверки, без регистрации).
> Тесты покрывают UI AuthScreen и хук `useAuth`. План Batch 4 с Supabase не реализован.

| # | ID | Описание | Ур. | Статус |
|---|----|----------|-----|--------|
| 1 | AUTH-001 | UI: успешный вход вызывает onLogin | Component | ✅ |
| 2 | AUTH-002 | Данные пользователей изолированы | Integration | ❌ |
| 3 | AUTH-003 | Выход очищает сессию, но не данные | Integration | ❌ |
| 4 | AUTH-004 | Сессия сохраняется при перезагрузке | Integration | ❌ |
| 5 | AUTH-005 | Неавторизованный не видит чужие данные | Integration | ❌ |
| 6 | AUTH-006 | Регистрация создаёт новый контейнер данных | Integration | ❌ |
| 7 | AUTH-007 | Валидация: email без @, пустой email, пароль < 4 | Component | ✅ |
| 8 | AUTH-008 | Loading-состояние кнопки | Component | ✅ |

**Реализовано: 14 тестов** (7 Component — `AuthScreen.test.tsx` + 7 Unit — `useAuth.test.ts`).
Не реализовано: AUTH-002, AUTH-003, AUTH-004, AUTH-005, AUTH-006 (требуют реальной серверной авторизации/регистрации).
Сценарии изоляции сессии (logout/reload) проверены косвенно в интеграционных тестах IT-002, IT-005.

---

## Batch 5 — Интеграционные пользовательские сценарии

Реализовано: 14 тестов (0 unit + 14 integration). Файл: `src/integration.test.tsx`.
MSW настроен для перехвата API SupportTipCard (блокировка остального трафика убрана).
Все тесты используют `userEvent.type()` для надёжного ввода в jsdom.
Для IT-002 использован отдельный DOM-container при повторном монтировании App для избежания дублирования элементов.
Для IT-007 проверка кнопки «+ Новая запись» выполняется через `document.querySelectorAll('header')` — кнопка в шапке скрыта на пустом списке, но CTA-кнопка в EmptyState видна (это разные кнопки).

| # | ID | Описание | Ур. | Статус |
|---|----|----------|-----|--------|
| 1 | IT-001 | Полный сценарий: login → create → list → delete | Integration | ✅ |
| 2 | IT-002 | Сохранение/восстановление из localStorage | Integration | ✅ |
| 3 | IT-003 | Хронологическая сортировка записей | Integration | ✅ |
| 4 | IT-004 | Редактирование: изменение + сохранение | Integration | ✅ |
| 5 | IT-005 | Выход из аккаунта | Integration | ✅ |
| 6 | IT-006 | EmptyState → создание → список | Integration | ✅ |
| 7 | IT-007 | Кнопка «+ Новая запись» видна только на списке с записями | Integration | ✅ |
| 8 | IT-008 | Двойное нажатие «Сохранить» — без дубликатов | Integration | ✅ |
| 9 | IT-009 | Создание записи сохраняется и отображается в списке | Integration | ✅ |
| 10 | IT-010 | Редактирование записи обновляет данные в списке | Integration | ✅ |
| 11 | IT-011 | Отмена редактирования — без изменений | Integration | ✅ |
| 12 | IT-012 | Отмена удаления — запись остаётся | Integration | ✅ |

> **Технические детали реализации Batch 4/5:**
> - **MSW**: `setupServer` без catch-all `http.all('*', ...)`. handlers для Advice Slip + MyMemory Translate.
> - **localStorage**: polyfill через `Map<string, string>` в `test-setup.ts`. `clear()` очищает map.
> - **userEvent**: все тесты используют `userEvent.setup()` + `user.type()` для надёжного ввода.
> - **Изоляция**: `afterEach` вызывает `server.resetHandlers()` + `localStorage.clear()`.
> - **IT-002**: повторный рендер App через отдельный DOM-container.
> - **IT-007**: проверка header-кнопки через `querySelectorAll('header')`.

---

## Batch 6 — Playwright (E2E после деплоя) ✅ РЕАЛИЗОВАНО

Файл: `tests/e2e/smoke.spec.ts`

Запуск: `SMOKE_BASE_URL=https://kibelousova.github.io/cbt-diary/ npm run test:e2e`

Реализовано: 11 тестов в 5 описаниях. Все тесты независимы, используют уникальные тестовые данные, устойчивые локаторы по ролям/label.

| # | ID | Описание | Ур. | Статус |
|---|----|----------|-----|--------|
| 1 | E2E-001a | Smoke: страница загружается, отображается AuthScreen | E2E | ✅ |
| 2 | E2E-001b | Smoke: после входа показывается «Записей пока нет» | E2E | ✅ |
| 3 | E2E-002 | Полный сценарий: login → create → list → detail → edit → delete | E2E | ✅ |
| 4 | E2E-003a | Валидация: нельзя сохранить без триггера | E2E | ✅ |
| 5 | E2E-003b | Валидация: нельзя сохранить без эмоции | E2E | ✅ |
| 6 | NEG-001 | Негативный: email без @ не проходит валидацию | E2E | ✅ |
| 7 | NEG-002 | Негативный: пароль < 4 символов не проходит валидацию | E2E | ✅ |
| 8 | NEG-003 | Позитивный: вход с валидными данными | E2E | ✅ |
| 9 | PERS-001 | Сессия сохраняется после перезагрузки страницы | E2E | ✅ |
| 10 | PERS-002 | Записи сохраняются после перезагрузки и появляются в списке | E2E | ✅ |
| 11 | LOGOUT-001 | Кнопка «Выйти» возвращает на AuthScreen | E2E | ✅ |

> **Технические особенности реализации:**
> - Слайдер интенсивности — кастомный div-based компонент без `<input>`. Playwright `getByLabel` не работает. Решение: `page.evaluate()` с dispatch MouseEvent на thumb-элемент (z-index: 10).
> - Отправка форм — `form.requestSubmit()` через `page.evaluate()`, так как `press('Enter')` на textarea не всегда срабатывает в Chromium.
> - Валидация авторизации — `requestSubmit()` на форме AuthScreen с проверкой рендера ошибки.
> - Тестовые данные: SMOKE_TEST_EMAIL / SMOKE_TEST_PASSWORD через env vars. По умолчанию `test@cpt.diary` / `test123`.
> - Запуск против: `https://kibelousova.github.io/cbt-diary/`

---

## Легенда

| Символ | Значение |
|--------|----------|
| ✅ | Реализовано и проходит |
| 🔲 | Запланировано, не реализовано |
| ⚠️ | Найдена ошибка в приложении (см. отчёт) |
| ❌ | Не проходит, требуется исправление |
