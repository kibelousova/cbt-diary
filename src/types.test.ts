import { describe, it, expect } from 'vitest';
import {
  getIntensityLevel,
  generateId,
  EMOTION_PRESETS,
  type EmotionPreset,
} from '@/types';

/* ------------------------------------------------------------------ */
/*  UT-001  getIntensityLevel() — граничные значения                   */
/* ------------------------------------------------------------------ */

describe('getIntensityLevel', () => {
  it('возвращает "low" для интенсивности 1', () => {
    expect(getIntensityLevel(1)).toBe('low');
  });

  it('возвращает "low" для верхней границы низкой зоны (4)', () => {
    expect(getIntensityLevel(4)).toBe('low');
  });

  it('возвращает "medium" для нижней границы средней зоны (5)', () => {
    expect(getIntensityLevel(5)).toBe('medium');
  });

  it('возвращает "medium" для верхней границы средней зоны (7)', () => {
    expect(getIntensityLevel(7)).toBe('medium');
  });

  it('возвращает "high" для нижней границы высокой зоны (8)', () => {
    expect(getIntensityLevel(8)).toBe('high');
  });

  it('возвращает "high" для максимальной интенсивности (10)', () => {
    expect(getIntensityLevel(10)).toBe('high');
  });
});

/* ------------------------------------------------------------------ */
/*  UT-004  EMOTION_PRESETS — полнота и уникальность                   */
/* ------------------------------------------------------------------ */

describe('EMOTION_PRESETS', () => {
  const presetLabels = EMOTION_PRESETS.map((p) => p.label);

  it('содержит ровно 12 пресетов эмоций', () => {
    expect(EMOTION_PRESETS).toHaveLength(12);
  });

  it('все label уникальны', () => {
    const unique = new Set(presetLabels);
    expect(unique.size).toBe(12);
  });

  it('каждый пресет содержит непустой emoji', () => {
    EMOTION_PRESETS.forEach((preset: EmotionPreset) => {
      expect(preset.emoji).toBeTruthy();
      expect(preset.emoji.length).toBeGreaterThan(0);
    });
  });
});

/* ------------------------------------------------------------------ */
/*  UT-003  generateId() — уникальность идентификаторов                */
/* ------------------------------------------------------------------ */

describe('generateId', () => {
  it('генерирует уникальные ID при последовательном вызове', () => {
    const ids = new Set<string>();
    for (let i = 0; i < 50; i++) {
      ids.add(generateId());
    }
    expect(ids.size).toBe(50);
  });

  it('ID содержит минимум 10 символов', () => {
    const id = generateId();
    expect(id.length).toBeGreaterThanOrEqual(10);
  });
});
