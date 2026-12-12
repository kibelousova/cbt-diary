import type { ThoughtEntry } from '@/types';
import { getIntensityLevel } from '@/types';
import EmotionIcon from '@/components/EmotionIcon';

interface EntryCardProps {
  entry: ThoughtEntry;
  onClick: (entry: ThoughtEntry) => void;
}

const colorMap = {
  low: {
    bg: '#96F2D7',
    text: '#0B4F3E',
    pillBg: '#FFFFFF',
  },
  medium: {
    bg: '#FFE066',
    text: '#5C4200',
    pillBg: '#FFFFFF',
  },
  high: {
    bg: '#FFA8A8',
    text: '#661414',
    pillBg: '#FFFFFF',
  },
};

export default function EntryCard({ entry, onClick }: EntryCardProps) {
  const level = getIntensityLevel(entry.intensity);
  const colors = colorMap[level];

  const preview = (text: string, maxLen: number) =>
    text.length > maxLen ? text.slice(0, maxLen) + '…' : text;

  // Create a preset object for the emotion
  const preset = {
    label: entry.emotion,
    emoji: entry.emotionEmoji,
  };

  return (
    <div
      className="animate-fade-in rounded-lg cursor-pointer hover:shadow-md transition-shadow"
      style={{
        backgroundColor: colors.bg,
        border: '1px solid #181A1F',
        borderRadius: '22px',
        marginBottom: '16px',
        padding: '20px',
      }}
      onClick={() => onClick(entry)}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          {/* Date */}
          <span
            className="text-xs font-medium"
            style={{ color: '#5C6470' }}
          >
            {new Date(entry.createdAt).toLocaleDateString('ru-RU', {
              day: 'numeric',
              month: 'short',
              hour: '2-digit',
              minute: '2-digit',
            })}
          </span>
          {/* Trigger */}
          <p
            className="text-sm font-medium leading-snug mt-1.5 truncate"
            style={{ color: '#181A1F' }}
          >
            {preview(entry.trigger, 100)}
          </p>
          {/* Thought */}
          <p
            className="text-xs leading-relaxed truncate mt-1"
            style={{ color: '#5C6470' }}
          >
            {preview(entry.thought, 120)}
          </p>
        </div>
        <div className="flex flex-col items-center gap-1 shrink-0">
          {/* Intensity */}
          <span
            className="text-xs font-medium"
            style={{ color: '#5C6470' }}
          >
            Интенс.
          </span>
          <div
            className="w-10 h-2 rounded-full"
            style={{ backgroundColor: '#181A1F', border: '1px solid #181A1F' }}
          />
          <span
            className="text-sm font-bold"
            style={{ color: colors.text }}
          >
            {entry.intensity}
          </span>
        </div>
      </div>

      {/* Bottom: Emotion pill */}
      <div
        className="mt-4 flex items-center justify-center"
        style={{
          backgroundColor: colors.pillBg,
          borderRadius: '9999px',
          padding: '6px 14px 6px 6px',
          border: '1px solid rgba(24, 26, 31, 0.15)',
          display: 'inline-flex',
        }}
      >
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
          <EmotionIcon preset={preset} size={24} />
          <span
            className="text-xs font-semibold uppercase tracking-wide"
            style={{ color: colors.text }}
          >
            {entry.emotion}
          </span>
        </div>
      </div>
    </div>
  );
}
