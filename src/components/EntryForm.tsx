import { useRef, useState } from 'react';
import type { ThoughtEntry } from '@/types';
import { EMOTION_PRESETS, generateId } from '@/types';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import EmotionSelector from '@/components/EmotionSelector';
import IntensitySlider from '@/components/IntensitySlider';

interface EntryFormProps {
  initialEntry?: ThoughtEntry;
  onSave: (entry: ThoughtEntry) => void | Promise<void>;
  onCancel: () => void;
}

export default function EntryForm({ initialEntry, onSave, onCancel }: EntryFormProps) {
  const [trigger, setTrigger] = useState(initialEntry?.trigger ?? '');
  const [thought, setThought] = useState(initialEntry?.thought ?? '');
  const [emotion, setEmotion] = useState(initialEntry?.emotion ?? '');
  const [emotionEmoji, setEmotionEmoji] = useState(initialEntry?.emotionEmoji ?? '');
  const [intensity, setIntensity] = useState(initialEntry?.intensity ?? 5);
  const [behavior, setBehavior] = useState(initialEntry?.behavior ?? '');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const [saving, setSaving] = useState(false);
  const savingRef = useRef(false);

  const handleEmotionSelect = (label: string) => {
    setEmotion(label);
    const preset = EMOTION_PRESETS.find((p) => p.label === label);
    if (preset) setEmotionEmoji(preset.emoji);
  };

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};
    if (!trigger.trim()) newErrors.trigger = 'Укажите ситуацию/триггер';
    if (!thought.trim()) newErrors.thought = 'Запишите автоматическую мысль';
    if (!emotion) newErrors.emotion = 'Выберите эмоцию';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (savingRef.current || !validate()) return;

    const now = new Date().toISOString();
    const entry: ThoughtEntry = {
      id: initialEntry?.id ?? generateId(),
      trigger: trigger.trim(),
      thought: thought.trim(),
      emotion,
      emotionEmoji,
      intensity,
      behavior: behavior.trim(),
      createdAt: initialEntry?.createdAt ?? now,
      updatedAt: now,
    };
    savingRef.current = true;
    try {
      const pending = onSave(entry);
      if (pending) {
        setSaving(true);
        await pending;
      }
    } finally {
      savingRef.current = false;
      setSaving(false);
    }
  };

  return (
    <div className="animate-fade-in">
      <div className="flex items-center gap-3 mb-4">
        <button
          onClick={onCancel}
          className="flex items-center gap-1 text-sm font-medium text-secondary hover:text-primary transition-colors"
          style={{ color: '#5C6470' }}
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
          </svg>
          К списку
        </button>
        <h2 className="text-lg font-semibold" style={{ color: '#181A1F' }}>
          {initialEntry ? 'Редактирование' : 'Новая запись'}
        </h2>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label htmlFor="trigger" className="block text-sm font-medium mb-1">
            Ситуация / Триггер *
          </label>
          <Textarea
            id="trigger"
            value={trigger}
            onChange={(e) => setTrigger(e.target.value)}
            rows={2}
            className={errors.trigger ? 'border-red-400 focus:ring-red-400' : 'input-field'}
            placeholder="Что произошло? Что вы заметили?"
            style={{ backgroundColor: '#FFFFFF' }}
          />
          {errors.trigger && <p className="text-red-500 text-xs mt-1">{errors.trigger}</p>}
        </div>

        <div>
          <label htmlFor="thought" className="block text-sm font-medium mb-1">
            Автоматическая мысль *
          </label>
          <Textarea
            id="thought"
            value={thought}
            onChange={(e) => setThought(e.target.value)}
            rows={3}
            className={errors.thought ? 'border-red-400 focus:ring-red-400' : 'input-field'}
            placeholder="Какая мысль была первой?"
            style={{ backgroundColor: '#FFFFFF' }}
          />
          {errors.thought && <p className="text-red-500 text-xs mt-1">{errors.thought}</p>}
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">Эмоция *</label>
          <EmotionSelector selected={emotion} onChange={handleEmotionSelect} />
          {errors.emotion && <p className="text-red-500 text-xs mt-1">{errors.emotion}</p>}
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">Интенсивность</label>
          <IntensitySlider value={intensity} onChange={setIntensity} />
        </div>

        <div>
          <label htmlFor="behavior" className="block text-sm font-medium mb-1">
            Поведение (необязательно)
          </label>
          <Textarea
            id="behavior"
            value={behavior}
            onChange={(e) => setBehavior(e.target.value)}
            rows={2}
            className="input-field"
            placeholder="Как вы отреагировали? Что сделали?"
            style={{ backgroundColor: '#FFFFFF' }}
          />
        </div>

        {/* ✅ Change 4: Cancel left, Save right */}
        <div className="flex gap-3 pt-2">
          <Button
            type="button"
            className="btn-outline flex-1"
            onClick={onCancel}
          >
            Отмена
          </Button>
          <Button
            type="submit"
            disabled={saving}
            className="btn-primary flex-1"
            style={{ backgroundColor: '#181A1F' }}
          >
            Сохранить
          </Button>
        </div>
      </form>
    </div>
  );
}
