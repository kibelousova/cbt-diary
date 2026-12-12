import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import EmptyState from '@/components/EmptyState';

/* ------------------------------------------------------------------ */
/*  CT-029  EmptyState                                                 */
/* ------------------------------------------------------------------ */

describe('EmptyState', () => {
  it('отображает текст "Записей пока нет"', () => {
    render(<EmptyState onNewEntry={vi.fn()} />);
    expect(screen.getByText('Записей пока нет')).toBeInTheDocument();
  });

  it('отображает CTA-кнопку "+ Новая запись"', () => {
    render(<EmptyState onNewEntry={vi.fn()} />);
    expect(screen.getByRole('button', { name: '+ Новая запись' })).toBeInTheDocument();
  });

  it('вызывает onNewEntry при клике на CTA-кнопку', async () => {
    const onNewEntry = vi.fn();
    render(<EmptyState onNewEntry={onNewEntry} />);

    await userEvent.click(screen.getByRole('button', { name: '+ Новая запись' }));
    expect(onNewEntry).toHaveBeenCalledOnce();
  });
});
