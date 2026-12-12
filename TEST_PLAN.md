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
| **msw** | TBD | Mock Service Worker (Batch 3) |
| **Playwright** | TBD | E2E-тесты (Batch 6) |

**Команды:**
```bash
npm run test      #单次运行所有测试（非 watch 模式）
npm run test:watch # 交互 watch 模式
```

---

## Сводная матрица

| Категория | Уровень | Всего | Batch 1 | Batch 2 | Batch 3 | Batch 4 | Batch 5 | Batch 6 | Статус |
|-----------|---------|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| Unit (логика / утилиты) | Unit | 11 | 11 | 0 | 0 | 0 | 0 | 0 | **11/11** |
| Component | Component | 34 | 9 | 15 | 4 | 0 | 0 | 0 | **9/34** |
| Integration | Integration | 10 | 0 | 4 | 0 | 0 | 6 | 0 | **0/10** |
| E2E (Playwright) | E2E | 3 | 0 | 0 | 0 | 0 | 0 | 3 | **0/3** |
| **Итого** | | **58** | **20** | **19** | **4** | **0** | **6** | **3** | **20/58** |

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

## Batch 2 — Просмотр, редактирование, удаление, сортировка, цвета

| # | ID | Описание | Ур. | Статус |
|---|----|----------|-----|--------|
| 1 | CT-017 | EntryCard — цвет низкой интенсивности | Component | 🔲 |
| 2 | CT-018 | EntryCard — цвет средней интенсивности | Component | 🔲 |
| 3 | CT-019 | EntryCard — цвет высокой интенсивности | Component | 🔲 |
| 4 | CT-016 | EmotionIcon — рендер всех 12 эмоций | Component | 🔲 |
| 5 | CT-020 | EntryCard — клик вызывает onClick | Component | 🔲 |
| 6 | CT-022 | EntryDetail — режим view | Component | 🔲 |
| 7 | CT-023 | EntryDetail — режим edit | Component | 🔲 |
| 8 | CT-025 | DeleteConfirmModal — подтверждение | Component | 🔲 |
| 9 | CT-026 | DeleteConfirmModal — отмена | Component | 🔲 |
| 10 | CT-024 | EntryDetail — кнопка «К списку» | Component | 🔲 |
| 11 | IT-003 | Хронологическая сортировка | Integration | 🔲 |
| 12 | IT-004 | Редактирование: изменение + сохранение | Integration | 🔲 |
| 13 | IT-001 | Полный сценарий: login → create → list → delete | Integration | 🔲 |
| 14 | IT-002 | Сохранение/восстановление из localStorage | Integration | 🔲 |
| 15 | IT-006 | EmptyState → создание → список | Integration | 🔲 |

---

## Batch 3 — Внешние API, ошибки, CBT-вопросы

| # | ID | Описание | Ур. | Статус |
|---|----|----------|-----|--------|
| 1 | CT-030 | SupportTipCard — успешный API (mock) | Component | 🔲 |
| 2 | CT-031 | SupportTipCard — fallback при ошибке API | Component | 🔲 |
| 3 | CT-032 | SupportTipCard — CBT-вопросы для эмоции/интенсивности | Component | 🔲 |
| 4 | CT-033 | SupportTipCard — кнопка «Обновить мысль» | Component | 🔲 |

---

## Batch 4 — Настоящая авторизация, Supabase

| # | ID | Описание | Ур. | Статус |
|---|----|----------|-----|--------|
| 1 | AUTH-001 | Реальная авторизация: валидные/невалидные данные | Component | 🔲 |
| 2 | AUTH-002 | Данные пользователей изолированы | Integration | 🔲 |
| 3 | AUTH-003 | Выход очищает сессию, но не данные | Integration | 🔲 |
| 4 | AUTH-004 | Сессия сохраняется при перезагрузке | Integration | 🔲 |
| 5 | AUTH-005 | Неавторизованный не видит чужие данные | Integration | 🔲 |
| 6 | AUTH-006 | Регистрация создаёт новый контейнер данных | Integration | 🔲 |
| 7 | AUTH-007 | Ошибки авторизации (сервер, сеть) | Integration | 🔲 |
| 8 | AUTH-008 | Loading-состояния авторизации | Component | 🔲 |

---

## Batch 5 — Интеграционные пользовательские сценарии

| # | ID | Описание | Ур. | Статус |
|---|----|----------|-----|--------|
| 1 | IT-005 | Выход из аккаунта | Integration | 🔲 |
| 2 | IT-007 | Кнопка «+ Новая запись» видна только на списке с записями | Integration | 🔲 |
| 3 | IT-008 | Двойное нажатие «Сохранить» — без дубликатов | Integration | 🔲 |
| 4 | UT-005 | CBT-вопросы: все эмоции × intensities (полнота) | Unit | 🔲 |
| 5 | UT-006 | CBT-вопросы: fallback для неизвестной эмоции | Unit | 🔲 |
| 6 | UT-007 | useLocalStorage — чтение, запись, удаление | Unit | 🔲 |

---

## Batch 6 — Playwright (E2E после деплоя)

| # | ID | Описание | Ур. | Статус |
|---|----|----------|-----|--------|
| 1 | E2E-001 | Smoke: приложение загружается без белого экрана | E2E | 🔲 |
| 2 | E2E-002 | Полный сценарий: login → create → list → detail → edit → delete | E2E | 🔲 |
| 3 | E2E-003 | Валидация формы при пустых данных | E2E | 🔲 |

---

## Легенда

| Символ | Значение |
|--------|----------|
| ✅ | Реализовано и проходит |
| 🔲 | Запланировано, не реализовано |
| ⚠️ | Найдена ошибка в приложении (см. отчёт) |
| ❌ | Не проходит, требуется исправление |
