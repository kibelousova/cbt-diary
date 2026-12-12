import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import EntryForm from '@/components/EntryForm';
import type { ThoughtEntry } from '@/types';

/* ------------------------------------------------------------------ */
/*  Конфигурация                                                       */
/* ------------------------------------------------------------------ */

// Элементарный тестовый компонент, который передаём в EntryForm
// для захвата созданного объекта ThoughtEntry.
function makeSaveCallback() {
  return vi.fn<(entry: ThoughtEntry) => void>();
}

/* ------------------------------------------------------------------ */
/*  CT-011  Отмена создания — не вызывает onSave                       */
/* ------------------------------------------------------------------ */

describe('EntryForm — отмена создания', () => {
  it('не вызывает onSave при нажатии «Отмена»', async () => {
    const onSave = makeSaveCallback();
    const onCancel = vi.fn();

    render(<EntryForm onSave={onSave} onCancel={onCancel} />);

    await userEvent.click(screen.getByRole('button', { name: /отмена/i }));

    expect(onSave).not.toHaveBeenCalled();
    expect(onCancel).toHaveBeenCalledOnce();
  });
});

/* ------------------------------------------------------------------ */
/*  CT-007  Валидация — пустой триггер блокирует сохранение            */
/* ------------------------------------------------------------------ */

describe('EntryForm — валидация триггера', () => {
  it('не позволяет сохранить при пустом поле «Триггер»', async () => {
    const onSave = makeSaveCallback();
    render(
      <EntryForm
        onSave={onSave}
        onCancel={vi.fn()}
      />
    );

    const thoughtField = screen.getByLabelText(/автоматическая мысль/i);
    await userEvent.type(thoughtField, 'Я что-то подумал');

    // Выбрать эмоцию — кликнуть первую доступную
    const anxietyChip = screen.getByRole('button', { name: 'Тревога' });
    await userEvent.click(anxietyChip);

    await userEvent.click(screen.getByRole('button', { name: 'Сохранить' }));

    expect(onSave).not.toHaveBeenCalled();
    expect(screen.getByText('Укажите ситуацию/триггер')).toBeInTheDocument();
  });
});

/* ------------------------------------------------------------------ */
/*  CT-008  Валидация — пустая мысль блокирует сохранение              */
/* ------------------------------------------------------------------ */

describe('EntryForm — валидация мысли', () => {
  it('не позволяет сохранить при пустой «Автоматической мысли»', async () => {
    const onSave = makeSaveCallback();
    render(<EntryForm onSave={onSave} onCancel={vi.fn()} />);

    const triggerField = screen.getByLabelText(/ситуация|триггер/i);
    await userEvent.type(triggerField, 'Разговор с коллегой');

    const anxietyChip = screen.getByRole('button', { name: 'Тревога' });
    await userEvent.click(anxietyChip);

    await userEvent.click(screen.getByRole('button', { name: 'Сохранить' }));

    expect(onSave).not.toHaveBeenCalled();
    expect(screen.getByText('Запишите автоматическую мысль')).toBeInTheDocument();
  });
});

/* ------------------------------------------------------------------ */
/*  CT-009  Валидация — отсутствие эмоции блокирует сохранение         */
/* ------------------------------------------------------------------ */

describe('EntryForm — валидация эмоции', () => {
  it('не позволяет сохранить без выбранной эмоции', async () => {
    const onSave = makeSaveCallback();
    render(<EntryForm onSave={onSave} onCancel={vi.fn()} />);

    const triggerField = screen.getByLabelText(/ситуация|триггер/i);
    await userEvent.type(triggerField, 'Разговор с коллегой');

    const thoughtField = screen.getByLabelText(/автоматическая мысль/i);
    await userEvent.type(thoughtField, 'Он меня игнорирует');

    await userEvent.click(screen.getByRole('button', { name: 'Сохранить' }));

    expect(onSave).not.toHaveBeenCalled();
    expect(screen.getByText('Выберите эмоцию')).toBeInTheDocument();
  });
});

/* ------------------------------------------------------------------ */
/*  CT-010  Необязательное поле «Поведение»                            */
/* ------------------------------------------------------------------ */

describe('EntryForm — поле «Поведение»', () => {
  it('сохраняет запись без заполненного поля «Поведение»', async () => {
    const onSave = makeSaveCallback();
    render(<EntryForm onSave={onSave} onCancel={vi.fn()} />);

    await userEvent.type(
      screen.getByLabelText(/ситуация|триггер/i),
      'Тренировка'
    );
    await userEvent.type(
      screen.getByLabelText(/автоматическая мысль/i),
      'Не справлюсь'
    );
    await userEvent.click(screen.getByRole('button', { name: 'Злость' }));

    // Не заполняем поле «Поведение».

    await userEvent.click(screen.getByRole('button', { name: 'Сохранить' }));

    expect(onSave).toHaveBeenCalledOnce();
    const entry = onSave.mock.calls[0][0] as ThoughtEntry;
    expect(entry.behavior).toBe('');
  });
});

/* ------------------------------------------------------------------ */
/*  CT-014  trim() — удаление пробелов в текстовых полях               */
/* ------------------------------------------------------------------ */

describe('EntryForm — trim текстовых полей', () => {
  it('удаляет ведущие и завершающие пробелы при сохранении', async () => {
    const onSave = makeSaveCallback();
    render(<EntryForm onSave={onSave} onCancel={vi.fn()} />);

    // Вводим текст с пробелами по краям.
    await userEvent.type(
      screen.getByLabelText(/ситуация|триггер/i),
      '   тестовый триггер   '
    );
    await userEvent.type(
      screen.getByLabelText(/автоматическая мысль/i),
      '   первая мысль   '
    );
    await userEvent.click(screen.getByRole('button', { name: 'Грусть' }));

    // Заполним необязательное поведение тоже с пробелами.
    const behaviorField = screen.getByLabelText(/поведение/i);
    await userEvent.type(behaviorField, '   реакция   ');

    await userEvent.click(screen.getByRole('button', { name: 'Сохранить' }));

    expect(onSave).toHaveBeenCalledOnce();
    const entry = onSave.mock.calls[0][0] as ThoughtEntry;
    expect(entry.trigger).toBe('тестовый триггер');
    expect(entry.thought).toBe('первая мысль');
    expect(entry.behavior).toBe('реакция');
  });
});

/* ------------------------------------------------------------------ */
/*  CT-011 доп.  Пробелы вместо текста не проходят валидацию           */
/* ------------------------------------------------------------------ */

describe('EntryForm — пробельные поля', () => {
  it('не сохраняет запись, когда обязательные текстовые поля содержат только пробелы', async () => {
    const onSave = makeSaveCallback();
    render(<EntryForm onSave={onSave} onCancel={vi.fn()} />);

    // Заполняем поля только пробелами.
    await userEvent.type(
      screen.getByLabelText(/ситуация|триггер/i),
      '       '
    );
    await userEvent.type(
      screen.getByLabelText(/автоматическая мысль/i),
      '       '
    );
    await userEvent.click(screen.getByRole('button', { name: 'Радость' }));

    await userEvent.click(screen.getByRole('button', { name: 'Сохранить' }));

    expect(onSave).not.toHaveBeenCalled();
    expect(screen.getByText('Укажите ситуацию/триггер')).toBeInTheDocument();
    expect(screen.getByText('Запишите автоматическую мысль')).toBeInTheDocument();
  });
});

/* ------------------------------------------------------------------ */
/*  CT-006  Успешное создание записи через заполнение формы            */
/* ------------------------------------------------------------------ */

describe('EntryForm — успешное создание', () => {
  it('сохраняет запись с корректными данными при заполнении всех полей', async () => {
    const onSave = makeSaveCallback();
    render(<EntryForm onSave={onSave} onCancel={vi.fn()} />);

    // Заполняем обязательные поля.
    await userEvent.type(
      screen.getByLabelText(/ситуация|триггер/i),
      'Разговор с коллегой'
    );
    await userEvent.type(
      screen.getByLabelText(/автоматическая мысль/i),
      'Он меня игнорирует'
    );
    await userEvent.click(screen.getByRole('button', { name: 'Тревога' }));

    // Заполняем необязательное поле «Поведение».
    const behaviorField = screen.getByLabelText(/поведение/i);
    await userEvent.type(behaviorField, 'Молчал и ушёл');

    await userEvent.click(screen.getByRole('button', { name: 'Сохранить' }));

    expect(onSave).toHaveBeenCalledOnce();
    const entry = onSave.mock.calls[0][0] as ThoughtEntry;

    // Проверяем все поля записи.
    expect(entry.trigger).toBe('Разговор с коллегой');
    expect(entry.thought).toBe('Он меня игнорирует');
    expect(entry.emotion).toBe('Тревога');
    expect(entry.intensity).toBe(5); // по умолчанию
    expect(entry.behavior).toBe('Молчал и ушёл');

    // ID и даты должны быть сгенерированы.
    expect(entry.id).toMatch(/^\d+-[a-z0-9]{7}$/);
    expect(entry.createdAt).toMatch(/^\d{4}-\d{2}-\d{2}T/);
    expect(entry.updatedAt).toMatch(/^\d{4}-\d{2}-\d{2}T/);

    // emotionEmoji должен соответствовать выбранной эмоции.
    expect(entry.emotionEmoji).toBe('😰');
  });

  it('сохраняет запись без поля «Поведение»', async () => {
    const onSave = makeSaveCallback();
    render(<EntryForm onSave={onSave} onCancel={vi.fn()} />);

    await userEvent.type(
      screen.getByLabelText(/ситуация|триггер/i),
      'Публикация в соцсетях'
    );
    await userEvent.type(
      screen.getByLabelText(/автоматическая мысль/i),
      'Никто не лайкает'
    );
    await userEvent.click(screen.getByRole('button', { name: 'Грусть' }));
    // Поле «Поведение» не заполняем.

    await userEvent.click(screen.getByRole('button', { name: 'Сохранить' }));

    expect(onSave).toHaveBeenCalledOnce();
    const entry = onSave.mock.calls[0][0] as ThoughtEntry;
    expect(entry.trigger).toBe('Публикация в соцсетях');
    expect(entry.thought).toBe('Никто не лайкает');
    expect(entry.emotion).toBe('Грусть');
    expect(entry.behavior).toBe('');
    expect(entry.id).toBeTruthy();
  });
});
