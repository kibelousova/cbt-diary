import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import EntryCard from '@/components/EntryCard';
import type { ThoughtEntry } from '@/types';

/* ------------------------------------------------------------------ */
/*  Хелпер                                                             */
/* ------------------------------------------------------------------ */

function makeTestEntry(overrides: Partial<ThoughtEntry> = {}): ThoughtEntry {
  return {
    id: 'card-test-1',
    trigger: 'Тестовый триггер',
    thought: 'Тестовая мысль',
    emotion: 'Тревога',
    emotionEmoji: '😰',
    intensity: 5,
    behavior: 'Молчал',
    createdAt: '2026-11-15T10:30:00.000Z',
    updatedAt: '2026-11-15T10:30:00.000Z',
    ...overrides,
  };
}

/* ------------------------------------------------------------------ */
/*  CT-017  EntryCard — низкая интенсивность                           */
/* ------------------------------------------------------------------ */

describe('EntryCard — низкая интенсивность', () => {
  it('окрашивает карточку в #96F2D7 при intensity 4', () => {
    const onClick = vi.fn();
    const { container } = render(
      <EntryCard entry={makeTestEntry({ intensity: 4 })} onClick={onClick} />
    );

    const card = container.firstChild as HTMLElement;
    // jsdom конвертирует hex в rgb — проверяем через toHaveStyle
    expect(card).toHaveStyle({ backgroundColor: '#96F2D7' });
    // Текст интенсивности — в span внутри карточки
    const intensityText = screen.getByText('4');
    expect(intensityText).toHaveStyle({ color: '#0B4F3E' });
  });

  it('окрашивает карточку в #96F2D7 при intensity 1', () => {
    const onClick = vi.fn();
    const { container } = render(
      <EntryCard entry={makeTestEntry({ intensity: 1 })} onClick={onClick} />
    );

    const card = container.firstChild as HTMLElement;
    expect(card).toHaveStyle({ backgroundColor: '#96F2D7' });
  });
});

/* ------------------------------------------------------------------ */
/*  CT-018  EntryCard — средняя интенсивность                          */
/* ------------------------------------------------------------------ */

describe('EntryCard — средняя интенсивность', () => {
  it('окрашивает карточку в #FFE066 при intensity 5', () => {
    const onClick = vi.fn();
    const { container } = render(
      <EntryCard entry={makeTestEntry({ intensity: 5 })} onClick={onClick} />
    );

    const card = container.firstChild as HTMLElement;
    expect(card).toHaveStyle({ backgroundColor: '#FFE066' });
    const intensityText = screen.getByText('5');
    expect(intensityText).toHaveStyle({ color: '#5C4200' });
  });

  it('окрашивает карточку в #FFE066 при intensity 7', () => {
    const onClick = vi.fn();
    const { container } = render(
      <EntryCard entry={makeTestEntry({ intensity: 7 })} onClick={onClick} />
    );

    const card = container.firstChild as HTMLElement;
    expect(card).toHaveStyle({ backgroundColor: '#FFE066' });
  });
});

/* ------------------------------------------------------------------ */
/*  CT-019  EntryCard — высокая интенсивность                          */
/* ------------------------------------------------------------------ */

describe('EntryCard — высокая интенсивность', () => {
  it('окрашивает карточку в #FFA8A8 при intensity 8', () => {
    const onClick = vi.fn();
    const { container } = render(
      <EntryCard entry={makeTestEntry({ intensity: 8 })} onClick={onClick} />
    );

    const card = container.firstChild as HTMLElement;
    expect(card).toHaveStyle({ backgroundColor: '#FFA8A8' });
    const intensityText = screen.getByText('8');
    expect(intensityText).toHaveStyle({ color: '#661414' });
  });

  it('окрашивает карточку в #FFA8A8 при intensity 10', () => {
    const onClick = vi.fn();
    const { container } = render(
      <EntryCard entry={makeTestEntry({ intensity: 10 })} onClick={onClick} />
    );

    const card = container.firstChild as HTMLElement;
    expect(card).toHaveStyle({ backgroundColor: '#FFA8A8' });
  });
});

/* ------------------------------------------------------------------ */
/*  CT-020  EntryCard — клик вызывает onClick                          */
/* ------------------------------------------------------------------ */

describe('EntryCard — клик', () => {
  it('вызывает onClick с правильной записью', () => {
    const onClick = vi.fn();
    const entry = makeTestEntry({ id: 'click-test-1' });

    const { container } = render(
      <EntryCard entry={entry} onClick={onClick} />
    );

    // EntryCard — это <div>, не <button>. Кликаем по корневому элементу.
    const card = container.firstChild as HTMLElement;
    card.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    expect(onClick).toHaveBeenCalledWith(entry);
  });

  it('отображает эмоцию и название', () => {
    const onClick = vi.fn();
    render(<EntryCard entry={makeTestEntry({ emotion: 'Злость' })} onClick={onClick} />);

    expect(screen.getByText('Злость')).toBeInTheDocument();
    // В pill отображается SVG-иконка + текст эмоции
  });
});

/* ------------------------------------------------------------------ */
/*  CT-021  EntryCard — превью длинных текстов                          */
/* ------------------------------------------------------------------ */

describe('EntryCard — превью текста', () => {
  it('обрежает trigger до 100 символов', () => {
    const onClick = vi.fn();
    const longTrigger = 'A'.repeat(150);
    render(<EntryCard entry={makeTestEntry({ trigger: longTrigger })} onClick={onClick} />);

    // В DOM отобразится обрезанный текст + …
    const card = screen.getByText(/A{100}\u2026/);
    expect(card).toBeInTheDocument();
  });
});
