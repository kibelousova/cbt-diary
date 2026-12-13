interface IntensitySliderProps {
  value: number;
  onChange: (value: number) => void;
}

export default function IntensitySlider({ value, onChange }: IntensitySliderProps) {
  const thumbPct = ((value - 1) / 9) * 100;

  return (
    <div className="space-y-4">
      {/* Slider track */}
      <div className="relative h-6">
        {/* Background gradient track with correct segment boundaries */}
        <div
          className="absolute inset-0 rounded-full"
          style={{
            background: `linear-gradient(to right,
              #96F2D7 0%, #96F2D7 33.33%,
              #FFE066 33.33%, #FFE066 66.66%,
              #FFA8A8 66.66%, #FFA8A8 100%)`,
            border: '1px solid #181A1F',
            height: '10px',
            top: '50%',
            transform: 'translateY(-50%)',
          }}
        />

        {/* Thumb */}
        <div
          data-testid="intensity-thumb"
          className="absolute top-1/2 cursor-grab active:cursor-grabbing"
          style={{
            left: `calc(${thumbPct}% - 11px)`,
            width: '22px',
            height: '22px',
            backgroundColor: '#FFFFFF',
            border: '2px solid #181A1F',
            borderRadius: '9999px',
            zIndex: 10,
            boxShadow: '0 1px 3px rgba(0,0,0,0.15)',
            transform: 'translateY(-50%)',
          }}
          onMouseDown={(e) => {
            const container = e.currentTarget.parentElement!;
            const rect = container.getBoundingClientRect();

            const handleMove = (moveEvent: MouseEvent) => {
              const x = Math.max(0, Math.min(moveEvent.clientX - rect.left, rect.width));
              const pct = x / rect.width;
              const newValue = Math.max(1, Math.min(10, Math.round(pct * 9) + 1));
              onChange(newValue);
            };

            const handleUp = () => {
              document.removeEventListener('mousemove', handleMove);
              document.removeEventListener('mouseup', handleUp);
            };

            document.addEventListener('mousemove', handleMove);
            document.addEventListener('mouseup', handleUp);
          }}
          onClick={(e) => {
            const container = e.currentTarget.parentElement!;
            const rect = container.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const pct = x / rect.width;
            const newValue = Math.max(1, Math.min(10, Math.round(pct * 9) + 1));
            onChange(newValue);
          }}
        />
      </div>

      {/* Value display: 1 — слабо  |  {value}  |  10 — максимально */}
      <div className="flex items-center justify-between px-1">
        <span className="text-xs font-medium" style={{ color: '#5C6470' }}>
          1 — слабо
        </span>
        <span
          className="text-2xl font-bold"
          style={{ color: '#181A1F' }}
        >
          {value}
        </span>
        <span className="text-xs font-medium" style={{ color: '#5C6470' }}>
          10 — максимально
        </span>
      </div>
    </div>
  );
}
