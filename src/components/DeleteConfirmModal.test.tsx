import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import DeleteConfirmModal from '@/components/DeleteConfirmModal';
import type { ThoughtEntry } from '@/types';

/* ------------------------------------------------------------------ */
/*  Хелпер                                                             */
/* ------------------------------------------------------------------ */

function makeTestEntry(overrides: Partial<ThoughtEntry> = {}): ThoughtEntry {
  return {
    id: 'delete-test-1',
    trigger: 'Триггер',
    thought: 'Тестовая мысль для удаления',
    emotion: 'Грусть',
    emotionEmoji: '😢',
    intensity: 5,
    behavior: '',
    createdAt: '2026-11-15T10:30:00.000Z',
    updatedAt: '2026-11-15T10:30:00.000Z',
    ...overrides,
  };
}

/* ------------------------------------------------------------------ */
/*  CT-025  DeleteConfirmModal — подтверждение                         */
/* ------------------------------------------------------------------ */

describe('DeleteConfirmModal — подтверждение', () => {
  it('отображает заголовок "Удалить запись?"', () => {
    render(
      <DeleteConfirmModal
        entry={makeTestEntry()}
        onConfirm={vi.fn()}
        onCancel={vi.fn()}
      />
    );
    expect(screen.getByText('Удалить запись?')).toBeInTheDocument();
  });

  it('отображает превью мысли (до 80 символов)', () => {
    render(
      <DeleteConfirmModal
        entry={makeTestEntry({ thought: 'Короткая мысль' })}
        onConfirm={vi.fn()}
        onCancel={vi.fn()}
      />
    );
    expect(screen.getByText('«Короткая мысль»')).toBeInTheDocument();
  });

  it('показывает предупреждение "Это действие нельзя отменить"', () => {
    render(
      <DeleteConfirmModal
        entry={makeTestEntry()}
        onConfirm={vi.fn()}
        onCancel={vi.fn()}
      />
    );
    expect(screen.getByText('Это действие нельзя отменить.')).toBeInTheDocument();
  });

  it('кнопка "Удалить" вызывает onConfirm', async () => {
    const onConfirm = vi.fn();
    render(
      <DeleteConfirmModal
        entry={makeTestEntry()}
        onConfirm={onConfirm}
        onCancel={vi.fn()}
      />
    );

    await userEvent.click(screen.getByRole('button', { name: 'Удалить' }));
    expect(onConfirm).toHaveBeenCalledOnce();
  });
});

/* ------------------------------------------------------------------ */
/*  CT-026  DeleteConfirmModal — отмена                                */
/* ------------------------------------------------------------------ */

describe('DeleteConfirmModal — отмена', () => {
  it('кнопка "Отмена" вызывает onCancel', async () => {
    const onCancel = vi.fn();
    render(
      <DeleteConfirmModal
        entry={makeTestEntry()}
        onConfirm={vi.fn()}
        onCancel={onCancel}
      />
    );

    await userEvent.click(screen.getByRole('button', { name: 'Отмена' }));
    expect(onCancel).toHaveBeenCalledOnce();
  });
});
