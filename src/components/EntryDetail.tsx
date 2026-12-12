import type { ThoughtEntry } from '@/types';
import { getIntensityLevel } from '@/types';
import { Button } from '@/components/ui/button';
import EmotionIcon from '@/components/EmotionIcon';
import SupportTipCard from '@/components/SupportTipCard';

interface EntryDetailProps {
  entry: ThoughtEntry;
  mode: 'view' | 'edit';
  onEdit: () => void;
  onDelete: () => void;
  onCancelEdit: () => void;
  onBack: () => void;
  onSave: (entry: ThoughtEntry) => void;
}

const colorMap = {
  low: {
    bg: '#96F2D7',
    text: '#0B4F3E',
  },
  medium: {
    bg: '#FFE066',
    text: '#5C4200',
  },
  high: {
    bg: '#FFA8A8',
    text: '#661414',
  },
};

export default function EntryDetail({
  entry,
  mode,
  onEdit,
  onDelete,
  onCancelEdit,
  onBack,
}: EntryDetailProps) {
  const level = getIntensityLevel(entry.intensity);
  const colors = colorMap[level];

  const preset = {
    label: entry.emotion,
    emoji: entry.emotionEmoji,
  };

  return (
    <div className="animate-fade-in space-y-5">
      {/* Back button */}
      <div className="flex items-center gap-3 mb-4">
        <button
          onClick={onBack}
          className="flex items-center gap-1 text-sm font-medium text-secondary hover:text-primary transition-colors"
          style={{ color: '#5C6470' }}
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
          </svg>
          К списку
        </button>
        <h2
          className="text-lg font-semibold"
          style={{ color: '#181A1F' }}
        >
          {mode === 'edit' ? 'Редактирование' : 'Запись'}
        </h2>
      </div>

      {/* Card */}
      <div
        className="rounded-lg"
        style={{
          backgroundColor: colors.bg,
          border: '1px solid #181A1F',
          borderRadius: '22px',
          padding: '20px',
        }}
      >
        <div className="space-y-4">
          {/* Header: date + emotion + intensity */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span
                className="text-xs font-medium"
                style={{ color: '#5C6470' }}
              >
                {new Date(entry.createdAt).toLocaleDateString('ru-RU', {
                  day: 'numeric',
                  month: 'long',
                  year: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </span>
              <div className="flex items-center gap-1.5">
                <EmotionIcon preset={preset} size={32} />
                <span
                  className="text-xs font-semibold uppercase tracking-wide"
                  style={{ color: colors.text }}
                >
                  {entry.emotion}
                </span>
              </div>
            </div>
            <div className="text-right">
              <h4
                className="text-xs uppercase tracking-wider font-medium mb-0.5"
                style={{ color: '#5C6470' }}
              >
                Интенсивность
              </h4>
              <span
                className="text-xl font-bold"
                style={{ color: colors.text }}
              >
                {entry.intensity} / 10
              </span>
            </div>
          </div>

          <hr style={{ borderColor: 'rgba(24, 26, 31, 0.15)' }} />

          {/* Trigger */}
          <div>
            <h4
              className="text-xs uppercase tracking-wider font-medium mb-1.5"
              style={{ color: '#5C6470' }}
            >
              Ситуация / Триггер
            </h4>
            <p className="text-sm leading-relaxed" style={{ color: '#181A1F' }}>
              {entry.trigger}
            </p>
          </div>

          <hr style={{ borderColor: 'rgba(24, 26, 31, 0.15)' }} />

          {/* Thought */}
          <div>
            <h4
              className="text-xs uppercase tracking-wider font-medium mb-1.5"
              style={{ color: '#5C6470' }}
            >
              Автоматическая мысль
            </h4>
            <p className="text-sm leading-relaxed" style={{ color: '#181A1F' }}>
              {entry.thought}
            </p>
          </div>

          {entry.behavior && (
            <>
              <hr style={{ borderColor: 'rgba(24, 26, 31, 0.15)' }} />
              <div>
                <h4
                  className="text-xs uppercase tracking-wider font-medium mb-1.5"
                  style={{ color: '#5C6470' }}
                >
                  Поведение
                </h4>
                <p className="text-sm leading-relaxed" style={{ color: '#181A1F' }}>
                  {entry.behavior}
                </p>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Support tip — external API, only shown in view mode */}
      {mode === 'view' && <SupportTipCard entry={entry} />}

      {/* ✅ Change 4: Delete left, Edit right (in view mode) */}
      <div className="flex gap-3 pt-2">
        {mode === 'view' ? (
          <>
            <Button
              onClick={onDelete}
              className="btn-destructive flex-1"
            >
              Удалить
            </Button>
            <Button
              onClick={onEdit}
              className="btn-primary flex-1"
              style={{ backgroundColor: '#181A1F' }}
            >
              Редактировать
            </Button>
          </>
        ) : (
          <Button
            onClick={onCancelEdit}
            className="btn-outline flex-1"
          >
            Отмена
          </Button>
        )}
      </div>
    </div>
  );
}
