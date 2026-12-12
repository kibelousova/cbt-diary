export interface ThoughtEntry {
  id: string;
  trigger: string;
  thought: string;
  emotion: string;
  emotionEmoji: string;
  intensity: number;
  behavior: string;
  createdAt: string;
  updatedAt: string;
}

export type ViewMode = 'list' | 'create' | 'view' | 'edit';

export interface EmotionPreset {
  label: string;
  emoji: string;
}

/**
 * Emotion presets — emoji kept for backward-compat with localStorage,
 * but visually all 12 emotions are rendered via SVG EmotionIcon.
 */
export const EMOTION_PRESETS: EmotionPreset[] = [
  { label: 'Тревога', emoji: '😰' },
  { label: 'Страх', emoji: '😨' },
  { label: 'Грусть', emoji: '😢' },
  { label: 'Злость', emoji: '😠' },
  { label: 'Стыд', emoji: '😞' },
  { label: 'Вина', emoji: '😔' },
  { label: 'Разочарование', emoji: '😒' },
  { label: 'Беспокойство', emoji: '😟' },
  { label: 'Усталость', emoji: '😫' },
  { label: 'Спокойствие', emoji: '😌' },
  { label: 'Радость', emoji: '😊' },
  { label: 'Удивление', emoji: '😲' },
];

export function getIntensityLevel(intensity: number): 'low' | 'medium' | 'high' {
  if (intensity <= 4) return 'low';
  if (intensity <= 7) return 'medium';
  return 'high';
}

export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}
