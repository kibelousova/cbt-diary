import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import EntryDetail from '@/components/EntryDetail';
import type { ThoughtEntry } from '@/types';

/* ------------------------------------------------------------------ */
/*  Хелпер                                                             */
/* ------------------------------------------------------------------ */

function makeTestEntry(overrides: Partial<ThoughtEntry> = {}): ThoughtEntry {
  return {
    id: 'detail-test-1',
    trigger: 'Тестовый триггер',
    thought: 'Тестовая автоматическая мысль',
    emotion: 'Грусть',
    emotionEmoji: '😢',
    intensity: 6,
    behavior: 'Ушёл домой',
    createdAt: '2026-11-15T10:30:00.000Z',
    updatedAt: '2026-11-15T10:30:00.000Z',
    ...overrides,
  };
}

/* ------------------------------------------------------------------ */
/*  CT-022  EntryDetail — режим view                                   */
/* ------------------------------------------------------------------ */

describe('EntryDetail — режим просмотра', () => {
  it('отображает все поля записи', () => {
    const entry = makeTestEntry();
    render(
      <EntryDetail
        entry={entry}
        mode="view"
        onEdit={vi.fn()}
        onDelete={vi.fn()}
        onCancelEdit={vi.fn()}
        onBack={vi.fn()}
        onSave={vi.fn()}
      />
    );

    expect(screen.getByText('Тестовый триггер')).toBeInTheDocument();
    expect(screen.getByText('Тестовая автоматическая мысль')).toBeInTheDocument();
    expect(screen.getByText('Грусть')).toBeInTheDocument();
    expect(screen.getByText('Ушёл домой')).toBeInTheDocument();
    // Интенсивность отображается как "6 / 10"
    expect(screen.getByText(/6 \/ 10/)).toBeInTheDocument();
  });

  it('отображает кнопки "Удалить" и "Редактировать"', () => {
    const entry = makeTestEntry();
    render(
      <EntryDetail
        entry={entry}
        mode="view"
        onEdit={vi.fn()}
        onDelete={vi.fn()}
        onCancelEdit={vi.fn()}
        onBack={vi.fn()}
        onSave={vi.fn()}
      />
    );

    expect(screen.getByRole('button', { name: 'Удалить' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Редактировать' })).toBeInTheDocument();
  });

  it('отображает название эмоции', () => {
    const entry = makeTestEntry({ emotion: 'Тревога', emotionEmoji: '😰' });
    render(
      <EntryDetail
        entry={entry}
        mode="view"
        onEdit={vi.fn()}
        onDelete={vi.fn()}
        onCancelEdit={vi.fn()}
        onBack={vi.fn()}
        onSave={vi.fn()}
      />
    );

    expect(screen.getByText('Тревога')).toBeInTheDocument();
  });

  it('не отображает секцию "Поведение", если она пуста', () => {
    const entry = makeTestEntry({ behavior: '' });
    render(
      <EntryDetail
        entry={entry}
        mode="view"
        onEdit={vi.fn()}
        onDelete={vi.fn()}
        onCancelEdit={vi.fn()}
        onBack={vi.fn()}
        onSave={vi.fn()}
      />
    );

    // Заголовок секции "Поведение" должен отсутствовать
    expect(screen.queryByText('Поведение')).not.toBeInTheDocument();
  });
});

/* ------------------------------------------------------------------ */
/*  CT-023  EntryDetail — режим edit                                   */
/* ------------------------------------------------------------------ */

describe('EntryDetail — режим редактирования', () => {
  it('отображает кнопку "Отмена" и не показывает "Удалить"/"Редактировать"', () => {
    const entry = makeTestEntry();
    render(
      <EntryDetail
        entry={entry}
        mode="edit"
        onEdit={vi.fn()}
        onDelete={vi.fn()}
        onCancelEdit={vi.fn()}
        onBack={vi.fn()}
        onSave={vi.fn()}
      />
    );

    expect(screen.getByRole('button', { name: 'Отмена' })).toBeInTheDocument();
    // В режиме edit EntryDetail рендерит EntryForm, а не кнопки view
    expect(screen.queryByRole('button', { name: 'Удалить' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Редактировать' })).not.toBeInTheDocument();
  });
});

/* ------------------------------------------------------------------ */
/*  CT-024  EntryDetail — кнопка "К списку"                            */
/* ------------------------------------------------------------------ */

describe('EntryDetail — навигация', () => {
  it('кнопка "К списку" вызывает onBack', async () => {
    // Нужно импортировать userEvent
    const { default: userEvent } = await import('@testing-library/user-event');
    const entry = makeTestEntry();
    const onBack = vi.fn();
    render(
      <EntryDetail
        entry={entry}
        mode="view"
        onEdit={vi.fn()}
        onDelete={vi.fn()}
        onCancelEdit={vi.fn()}
        onBack={onBack}
        onSave={vi.fn()}
      />
    );

    await userEvent.click(screen.getByRole('button', { name: /к списку/i }));
    expect(onBack).toHaveBeenCalledOnce();
  });
});
