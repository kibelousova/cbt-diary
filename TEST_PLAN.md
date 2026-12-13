# TEST_PLAN.md — План автоматического тестирования CBT Diary

> Итог ИДЗ2 за 14 декабря 2026 года. Локально прошли 112 тестов Vitest на Node.js 24 и 14 тестов Playwright на production-сборке с реальным Supabase.

---

## Стек тестирования

| Инструмент | Версия | Назначение |
|------------|--------|-----------|
| **Vitest** | 4.1.12 | Среда выполнения тестов |
| **@testing-library/react** | 16.3.3 | Component-тесты React |
| **@testing-library/jest-dom** | 6.9.1 | Кастомные matchers (toBeInTheDocument и др.) |
| **@testing-library/user-event** | 14.6.15 | Эмуляция действий пользователя |
| **jsdom** | 24.1.3 | DOM-окружение для тестов |
| **msw** | 2.15.0 | Mock Service Worker (Batch 3) |
| **Playwright** | 1.66.0 | E2E-тесты (Batch 6) |

**Команды:**
```bash
npm run test        # Vitest — unit + component + integration тесты
npm run test:watch  # Vitest — интерактивный watch-режим
npm run test:e2e    # Playwright — локальный URL или SMOKE_BASE_URL
npm run test:e2e:headed  # Playwright — с видимым браузером (для отладки)
npm run test:e2e:ui    # Playwright — Playwright Test UI
```

---

## Сводная матрица

| Категория | Уровень | Всего | Batch 1 | Batch 2 | Batch 3 | Batch 4 | Batch 5 | Batch 6 | Статус |
|-----------|---------|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| Unit | Unit | 28 | 11 | 0 | 0 | 8 | 0 | 0 | **28/28**, включая 9 тестов `useLocalStorage` вне батчей |
| Component | Component | 62 | 9 | 25 | 16 | 12 | 0 | 0 | **62/62** |
| Integration | Integration | 22 | 0 | 0 | 0 | 0 | 22 | 0 | **22/22** |
| **Vitest** | | **112** | **20** | **25** | **16** | **20** | **22** | — | **112/112** |
| Playwright | E2E | 14 | 0 | 0 | 0 | 0 | 0 | 14 | **14/14** |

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
| `src/components/AuthScreen.test.tsx` | Component | 12 | 4 |
| `src/hooks/useAuth.test.ts` | Unit | 8 | 4 |
| `src/hooks/useLocalStorage.test.ts` | Unit | 9 | — (доп.) |
| `src/integration.test.tsx` | Integration | 22 | 5 |

---

## Batch 1 — Основная логика и создание записи ✅ РЕАЛИЗОВАНО

Реализовано 20 тестов (11 unit и 9 component).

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

## Batch 4 — Supabase Auth

- `src/components/AuthScreen.test.tsx` содержит 12 тестов формы. Они покрывают вход, валидацию email и пароля от шести символов, ожидание ответа, регистрацию и запрос восстановления.
- `src/hooks/useAuth.test.ts` содержит 8 тестов хука с моками Supabase. Проверяются начальное состояние, вход и отказ, регистрация с подтверждением, URL возврата Google на GitHub Pages, выход, запрос восстановления и получение пользователя.
- Вход по email и выход с реальным Supabase проверяет Playwright. Регистрация по письму, смена пароля и вход через Google на опубликованном сайте проверены вручную. Изоляция записей и анонимный доступ проверены прямыми REST-запросами к реальному Supabase. [Результаты аудита](SECURITY.md)

---

## Batch 5 — Интеграционные пользовательские сценарии

В `src/integration.test.tsx` выполняются 22 теста React с моками Supabase Auth и таблицы записей. MSW перехватывает Advice Slip и MyMemory. Проверка POST и RLS на реальном Supabase относится к E2E и аудиту.

| # | ID | Описание | Ур. | Статус |
|---|----|----------|-----|--------|
| 1 | IT-001 | Полный сценарий: login → create → list → delete | Integration | ✅ |
| 2 | IT-002 | Загрузка записей из мока Supabase при повторном монтировании | Integration | ✅ |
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

Сценарии IT-001–IT-012 дают 14 тестов, включая три проверки видимости кнопки в IT-007. Ещё два теста проверяют смену аккаунта и сохранение нового пароля. Шесть сценариев Google OAuth покрывают восстановление сессии из `getSession`, ошибки callback в query и hash, ошибку обмена кода, возврат на localhost и отказ при запуске OAuth.

---

## Batch 6 — Playwright после деплоя

14 сценариев в `tests/e2e/smoke.spec.ts`. Обычный запуск проверяет локальный URL `http://localhost:5173/cbt-diary/`. CI запускает весь набор после деплоя по URL GitHub Pages.

| Категория | Проверки |
|---|---|
| Экран входа и ошибки | Загрузка гостевого экрана, неверный формат email, пароль короче шести символов, отказ реального Supabase для несуществующего аккаунта |
| Дневник тестового аккаунта | Пустой дневник, вход, полный цикл создания, просмотра, редактирования и удаления, ошибки формы без обязательных полей |
| Перезагрузка и выход | Восстановление сессии и записи после перезагрузки, сохранение изменений, отсутствие удалённой записи, выход и гостевой экран после перезагрузки |
| Резервный совет | В браузере имитируются сетевой сбой Advice Slip и ответ MyMemory `429`. В обоих случаях показан локальный совет на русском. Авторизация и CRUD работают через реальный Supabase. |

Для десяти сценариев нужен отдельный пустой Supabase-аккаунт с подтверждённым email. Задайте `SMOKE_TEST_EMAIL` и `SMOKE_TEST_PASSWORD` в `.env.local` либо в GitHub Actions Secrets. Локально без учётных данных выполняются четыре гостевых теста. GitHub Actions требует все переменные. Записи с уникальными маркерами удаляются через API после сценария или ошибки теста. Подробности настройки в [README.md](README.md#настройка-github-actions).

---

## Легенда

| Символ | Значение |
|--------|----------|
| ✅ | Реализовано и проходит |
| 🔲 | Запланировано, не реализовано |
| ⚠️ | Найдена ошибка в приложении (см. отчёт) |
| ❌ | Не проходит, требуется исправление |
