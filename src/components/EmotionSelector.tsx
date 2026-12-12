import { EMOTION_PRESETS } from '@/types';
import EmotionIcon from '@/components/EmotionIcon';

interface EmotionSelectorProps {
  selected: string;
  onChange: (label: string) => void;
}

export default function EmotionSelector({ selected, onChange }: EmotionSelectorProps) {
  return (
    <div className="flex flex-wrap gap-2">
      {EMOTION_PRESETS.map((emotion) => (
        <button
          key={emotion.label}
          type="button"
          onClick={() => onChange(emotion.label)}
          className={`emotion-chip ${selected === emotion.label ? 'active' : ''}`}
        >
          <EmotionIcon preset={emotion} size={22} />
          <span className="ml-1.5 text-sm">{emotion.label}</span>
        </button>
      ))}
    </div>
  );
}
