import { Button } from '@/components/ui/button';

interface EmptyStateProps {
  onNewEntry: () => void;
}

export default function EmptyState({ onNewEntry }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-16 md:py-24 text-center">
      {/* --- Central stylised cloud, 90px --- */}
      <div className="relative mb-8">
        <svg width="90" height="64" viewBox="0 0 90 64" fill="none" xmlns="http://www.w3.org/2000/svg">
          {/* Smooth cloud — flat white body with four equal semicircle domes */}
          <path
            d="M12 50
               L72 50
               A14 14 0 0 0 72 22
               A14 14 0 0 0 52 14
               A14 14 0 0 0 38 22
               A14 14 0 0 0 18 28
               A14 14 0 0 0 12 50 Z"
            fill="rgba(255,255,255,0.92)"
            stroke="#181A1F"
            strokeWidth="1.5"
          />
          {/* Minimalist stroke eyes — calm horizontal dashes */}
          <line x1="30" y1="32" x2="36" y2="32" stroke="#181A1F" strokeWidth="1.75" strokeLinecap="round" />
          <line x1="54" y1="32" x2="60" y2="32" stroke="#181A1F" strokeWidth="1.75" strokeLinecap="round" />
          {/* Gentle subtle smile */}
          <path d="M39 40 Q45 44 51 40" stroke="#181A1F" strokeWidth="1.5" strokeLinecap="round" fill="none" />
        </svg>
      </div>

      {/* --- Text content --- */}
      <h2
        className="text-xl font-semibold mb-2"
        style={{ color: '#181A1F' }}
      >
        Записей пока нет
      </h2>
      <p
        className="text-sm mb-6 max-w-xs"
        style={{ color: '#5C6470' }}
      >
        Начните вести дневник автоматических мыслей — это поможет отследить паттерны и обсудить их с терапевтом
      </p>
      <Button
        onClick={onNewEntry}
        className="btn-primary"
        style={{ backgroundColor: '#181A1F' }}
      >
        + Новая запись
      </Button>
    </div>
  );
}
