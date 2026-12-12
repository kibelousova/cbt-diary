# shadcn/ui Migration Plan

## Дата начала: 2026-11-11

## Цели
- Заменить кастомные UI-элементы на shadcn/ui компоненты
- Сохранить все данные, сценарии, логику localStorage и цветовую кодировку интенсивности
- НЕ менять общую компоновку и НЕ добавлять новые функции

## Зависимости

### Уже установлены
| Пакет | Версия |
|-------|--------|
| `tailwindcss` | 4.3.5 |
| `@tailwindcss/vite` | 4.3.5 |
| `react` | 19.3.1 |
| `vite` | 7.3.8 |
| `@vitejs/plugin-react` | 4.7.0 |

### Добавлены для shadcn/ui
| Пакет | Зачем |
|-------|-------|
| `@base-ui/react` | Базовые UI-примитивы (v4 style) |
| `class-variance-authority` | Variants для кнопок |
| `cn` | Utility для className merging |
| `lucide-react` | Иконки |

### shadcn/ui компоненты (установлены)
| Компонент | Путь | Заменяет |
|-----------|------|----------|
| `Button` | `@/components/ui/button.tsx` | Все `<button>` в проекте |
| `Textarea` | `@/components/ui/textarea.tsx` | Все `<textarea>` в EntryForm |
| `Slider` | `@/components/ui/slider.tsx` | Кастомный IntensitySlider |
| `Dialog` | `@/components/ui/dialog.tsx` | Кастомный DeleteConfirmModal |
| `Card` | `@/components/ui/card.tsx` | EntryCard + EntryDetail блоки |

## Порядок работ

### 1. Button ✅
Заменить все кастомные `<button>` на `<Button>` с вариантами:
- `variant="default"` — «Сохранить», «+ Новая запись», «Редактировать» (bg-gray-900)
- `variant="outline"` — «Отмена» (border + outline)
- `variant="destructive"` — «Удалить» (red)
- `variant="ghost"` — «← К списку» (plain text, no bg)
- `size="sm"` — для маленьких кнопок навигации

**Файлы:** App.tsx, EntryForm.tsx, EntryDetail.tsx, DeleteConfirmModal.tsx, EmptyState.tsx

### 2. Textarea ✅
Заменить `<textarea>` на `<Textarea>` в EntryForm.tsx.

### 3. Slider
Заменить кастомный IntensitySlider на shadcn `<Slider>`, но сохранить:
- Диапазон 1-10
- Цвета: 1-4 зелёный, 5-7 жёлтый, 8-10 красный
- Отображение значения и прогресс-бара

**Файл:** IntensitySlider.tsx

### 4. Dialog
Заменить DeleteConfirmModal на `<Dialog>` + `<AlertDialog>` из shadcn.

**Файл:** DeleteConfirmModal.tsx → удалить или переписать

### 5. Card
Перевести EntryCard и EntryDetail на `<Card>` + `<CardHeader>` + `<CardContent>`.
Сохранить цветовую кодировку фона/границы по интенсивности.

**Файлы:** EntryCard.tsx, EntryDetail.tsx

## Сохраняемые данные и логика

| Элемент | Статус |
|---------|--------|
| Структура ThoughtEntry | ✅ не менять |
| localStorage ключ `cbt-diary-entries` | ✅ не менять |
| Цветовая кодировка (1-4 green, 5-7 yellow, 8-10 red) | ✅ не менять |
| Пресет эмоций EMOTION_PRESETS | ✅ не менять |
| Sticky-шапка | ✅ не менять |
| Кнопка «← К списку» | ✅ не менять |
| Валидация форм | ✅ не менять |
| Сортировка по дате | ✅ не менять |
| Пустое состояние EmptyState | ✅ не менять |

## Что НЕ меняем
- Данные и типы (ThoughtEntry, EmotionPreset)
- Хук useLocalStorage
- Логика App.tsx (state management, handlers)
- EmotionSelector (кастомный, shadcn чипсов не имеет)
- Sticky-шапка (оставить как есть)
- Пустое состояние (EmptyState)
- Формы валидации (тексты и правила)
- Цвета интенсивности (inline-стили)
