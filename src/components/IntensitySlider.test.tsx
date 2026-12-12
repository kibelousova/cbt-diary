import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import IntensitySlider from '@/components/IntensitySlider';

/* ------------------------------------------------------------------ */
/*  Компонентный тест: IntensitySlider отображает значения             */
/* ------------------------------------------------------------------ */

describe('IntensitySlider', () => {
  it('отображает текущее значение', () => {
    const onChange = vi.fn();
    render(<IntensitySlider value={7} onChange={onChange} />);

    // Центральная цифра показывает текущее значение
    expect(screen.getByText('7')).toBeInTheDocument();
    expect(screen.getByText('1 — слабо')).toBeInTheDocument();
    expect(screen.getByText('10 — максимально')).toBeInTheDocument();
  });

  it('отображает разные значения', () => {
    const onChange = vi.fn();
    const { rerender } = render(<IntensitySlider value={1} onChange={onChange} />);

    expect(screen.getByText('1')).toBeInTheDocument();

    rerender(<IntensitySlider value={10} onChange={onChange} />);
    expect(screen.getByText('10')).toBeInTheDocument();

    rerender(<IntensitySlider value={5} onChange={onChange} />);
    expect(screen.getByText('5')).toBeInTheDocument();
  });
});
