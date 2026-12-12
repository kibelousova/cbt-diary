import type { EmotionPreset } from '@/types';

interface EmotionIconProps {
  preset: EmotionPreset;
  size?: number;
}

/** Тревога — Мандариновый зубчатый многоугольник, волнистый рот, точки-глаза */
function AnxietyIcon({ size }: { size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <polygon points="12,2 15,7 21,6 18,12 21,18 15,17 12,22 9,17 3,18 6,12 3,6 9,7" fill="#FF922B" stroke="#181A1F" strokeWidth="1.5" />
      <path d="M8 15 Q10 13 12 15 Q14 17 16 15" stroke="#181A1F" strokeWidth="1.75" strokeLinecap="round" fill="none" />
      <circle cx="9" cy="10" r="1.5" fill="#181A1F" />
      <circle cx="15" cy="10" r="1.5" fill="#181A1F" />
    </svg>
  );
}

/** Злость — Мандариново-красная звезда-клякса, сдвинутые брови, нахмуренный рот */
function AngerIcon({ size }: { size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <polygon points="12,1 16,6 22,4 19,10 22,17 16,15 12,22 8,15 2,17 5,10 2,4 8,6" fill="#FF6B6B" stroke="#181A1F" strokeWidth="1.5" />
      <line x1="7" y1="9" x2="10" y2="11" stroke="#181A1F" strokeWidth="1.75" strokeLinecap="round" />
      <line x1="17" y1="9" x2="14" y2="11" stroke="#181A1F" strokeWidth="1.75" strokeLinecap="round" />
      <path d="M8 15 Q12 13 16 15" stroke="#181A1F" strokeWidth="1.75" strokeLinecap="round" fill="none" />
      <circle cx="9.5" cy="13" r="1.5" fill="#181A1F" />
      <circle cx="14.5" cy="13" r="1.5" fill="#181A1F" />
    </svg>
  );
}

/**
 * ✅ Страх (уникальный): испуганное лицо с широко раскрытыми глазами-кружками
 * с точками-зрачками внутри, поднятыми вверх бровями и волнистым дрожащим
 * ртом на оранжевой подложке-круге.
 */
function FearIcon({ size }: { size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      {/* Orange circle background */}
      <circle cx="12" cy="12" r="10" fill="#FF922B" stroke="#181A1F" strokeWidth="1.5" />
      {/* Raised eyebrows */}
      <path d="M6 7 Q8 5 10 7" stroke="#181A1F" strokeWidth="1.75" strokeLinecap="round" fill="none" />
      <path d="M14 7 Q16 5 18 7" stroke="#181A1F" strokeWidth="1.75" strokeLinecap="round" fill="none" />
      {/* Wide circle eyes with pupils */}
      <circle cx="9" cy="11" r="3" stroke="#181A1F" strokeWidth="1.5" fill="none" />
      <circle cx="15" cy="11" r="3" stroke="#181A1F" strokeWidth="1.5" fill="none" />
      <circle cx="9" cy="11" r="1" fill="#181A1F" />
      <circle cx="15" cy="11" r="1" fill="#181A1F" />
      {/* Wavy jittery mouth */}
      <path d="M8 16 Q9.5 15 11 16.5 Q12.5 18 14 16.5 Q15.5 15 17 16" stroke="#181A1F" strokeWidth="1.75" strokeLinecap="round" fill="none" />
    </svg>
  );
}

/** Грусть — Зелёный скруглённый квадрат, опущенные уголки рта, грустные брови */
function SadnessIcon({ size }: { size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="4" y="4" width="16" height="16" rx="4" fill="#69DB7C" stroke="#181A1F" strokeWidth="1.5" />
      <line x1="7" y1="10" x2="10" y2="9" stroke="#181A1F" strokeWidth="1.75" strokeLinecap="round" />
      <line x1="17" y1="10" x2="14" y2="9" stroke="#181A1F" strokeWidth="1.75" strokeLinecap="round" />
      <circle cx="9.5" cy="13" r="1.5" fill="#181A1F" />
      <circle cx="14.5" cy="13" r="1.5" fill="#181A1F" />
      <path d="M8 16 Q12 14 16 16" stroke="#181A1F" strokeWidth="1.75" strokeLinecap="round" fill="none" />
    </svg>
  );
}

/** Усталость — Зелёный прямоугольник, закрытые полудуги глаз, прямой рот */
function TiredIcon({ size }: { size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="3" y="5" width="18" height="14" rx="5" fill="#69DB7C" stroke="#181A1F" strokeWidth="1.5" />
      <path d="M7 12 Q9 11 11 12" stroke="#181A1F" strokeWidth="1.75" strokeLinecap="round" fill="none" />
      <path d="M13 12 Q15 11 17 12" stroke="#181A1F" strokeWidth="1.75" strokeLinecap="round" fill="none" />
      <line x1="9" y1="15.5" x2="15" y2="15.5" stroke="#181A1F" strokeWidth="1.75" strokeLinecap="round" />
    </svg>
  );
}

/**
 * ✅ Разочарование (уникальный): зелёный овал с опущенными уголками рта и
 * прикрытыми уставшими веками. Отличается от Беспокойства формой (овал)
 * и отсутствием верхних вертикальных чёрточек.
 */
function DisappointmentIcon({ size }: { size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <ellipse cx="12" cy="12" rx="9" ry="9" fill="#69DB7C" stroke="#181A1F" strokeWidth="1.5" />
      {/* Tired closed eyelids — half arches down */}
      <path d="M6.5 11 Q8 10 9.5 11" stroke="#181A1F" strokeWidth="1.5" strokeLinecap="round" fill="none" />
      <path d="M14.5 11 Q16 10 17.5 11" stroke="#181A1F" strokeWidth="1.5" strokeLinecap="round" fill="none" />
      {/* Small dots below eyelids */}
      <circle cx="8" cy="12" r="0.8" fill="#181A1F" />
      <circle cx="16" cy="12" r="0.8" fill="#181A1F" />
      {/* Dropped mouth corners */}
      <path d="M8.5 16 Q9 17 10 16.5" stroke="#181A1F" strokeWidth="1.75" strokeLinecap="round" fill="none" />
      <path d="M15.5 16 Q16 17 15 16.5" stroke="#181A1F" strokeWidth="1.75" strokeLinecap="round" fill="none" />
      <line x1="10" y1="16.5" x2="15" y2="16.5" stroke="#181A1F" strokeWidth="1.75" strokeLinecap="round" />
    </svg>
  );
}

/**
 * ✅ Беспокойство (уникальный): волнистое облачко/круг светло-бирюзового цвета
 * с бегающими в разные стороны глазами и сжатым волнистым ртом.
 * Отличается от Разочарования формой (облачко), цветом и мимикой.
 */
function WorryIcon({ size }: { size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      {/* Wavy cloud shape */}
      <path d="M6 16 Q4 16 4 13 Q4 10 7 10 Q7 7 11 7 Q15 7 15 10 Q19 10 19 13 Q19 16 17 16 Z"
        fill="#5CD6DB" stroke="#181A1F" strokeWidth="1.5" />
      {/* Running eyes — one looking left, one looking right */}
      <ellipse cx="9" cy="12" rx="2" ry="1.5" fill="#181A1F" />
      <ellipse cx="10" cy="12" rx="1" ry="0.8" fill="#FFFFFF" />
      <ellipse cx="15" cy="12" rx="2" ry="1.5" fill="#181A1F" />
      <ellipse cx="14" cy="12" rx="1" ry="0.8" fill="#FFFFFF" />
      {/* Tight wavy mouth */}
      <path d="M9 14.5 Q10 14 11 15 Q12 16 13 15 Q14 14 15 14.5" stroke="#181A1F" strokeWidth="1.75" strokeLinecap="round" fill="none" />
    </svg>
  );
}

/**
 * ✅ Стыд (уникальный): розовое скруглённое сердечко со смущённым взглядом
 * вниз (дуги глаз вниз), румянцем-чёрточками на щеках и маленьким зажатым ртом.
 */
function ShameIcon({ size }: { size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      {/* Rounded heart shape */}
      <path d="M12 21 C12 21 5 15.5 5 10 C5 6.5 7.5 4 10 5 C11 5.5 12 7 12 7 C12 7 13 5.5 14 5 C16.5 4 19 6.5 19 10 C19 15.5 12 21 12 21Z"
        fill="#F783AC" stroke="#181A1F" strokeWidth="1.5" />
      {/* Blush dashes on cheeks */}
      <line x1="6.5" y1="10" x2="7.5" y2="10" stroke="#181A1F" strokeWidth="1.2" strokeLinecap="round" />
      <line x1="6.5" y1="11" x2="7.5" y2="11" stroke="#181A1F" strokeWidth="1.2" strokeLinecap="round" />
      <line x1="16.5" y1="10" x2="17.5" y2="10" stroke="#181A1F" strokeWidth="1.2" strokeLinecap="round" />
      <line x1="16.5" y1="11" x2="17.5" y2="11" stroke="#181A1F" strokeWidth="1.2" strokeLinecap="round" />
      {/* Embarrassed downcast eyes — arcs down */}
      <path d="M8 9 Q9.5 8 11 9" stroke="#181A1F" strokeWidth="1.5" strokeLinecap="round" fill="none" />
      <path d="M13 9 Q14.5 8 16 9" stroke="#181A1F" strokeWidth="1.5" strokeLinecap="round" fill="none" />
      {/* Tiny tight mouth */}
      <line x1="10.5" y1="13" x2="13.5" y2="13" stroke="#181A1F" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

/**
 * ✅ Вина (уникальный): сиреневый/розовый многоугольник с грустно сдвинутыми
 * к центру бровями, глазами-точками и опущенной вниз дугой рта.
 * Отличается от Стыда формой (многоугольник), цветом (сиреневый) и бровями.
 */
function GuiltIcon({ size }: { size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      {/* Purple-ish polygon */}
      <polygon points="12,2 17,6 22,10 19,17 15,21 9,21 5,17 2,10 7,6"
        fill="#C084FC" stroke="#181A1F" strokeWidth="1.5" />
      {/* Sad brows drawn to center */}
      <line x1="7" y1="9" x2="10" y2="11" stroke="#181A1F" strokeWidth="1.75" strokeLinecap="round" />
      <line x1="17" y1="9" x2="14" y2="11" stroke="#181A1F" strokeWidth="1.75" strokeLinecap="round" />
      {/* Dot eyes */}
      <circle cx="9.5" cy="13" r="1.5" fill="#181A1F" />
      <circle cx="14.5" cy="13" r="1.5" fill="#181A1F" />
      {/* Drooping mouth arc */}
      <path d="M8 16 Q12 13 16 16" stroke="#181A1F" strokeWidth="1.75" strokeLinecap="round" fill="none" />
    </svg>
  );
}

/** Радость — Жёлтый круг, широкая улыбка, счастливые закрытые дуги глаз */
function JoyIcon({ size }: { size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="12" cy="12" r="9" fill="#FFD43B" stroke="#181A1F" strokeWidth="1.5" />
      <path d="M7 10 Q9 8 11 10" stroke="#181A1F" strokeWidth="1.75" strokeLinecap="round" fill="none" />
      <path d="M13 10 Q15 8 17 10" stroke="#181A1F" strokeWidth="1.75" strokeLinecap="round" fill="none" />
      <path d="M7 13 Q12 18 17 13" stroke="#181A1F" strokeWidth="1.75" strokeLinecap="round" fill="none" />
    </svg>
  );
}

/** Спокойствие — Жёлтый круг, мягкая улыбка, ровные глазки-штрихи */
function CalmIcon({ size }: { size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="12" cy="12" r="9" fill="#FFD43B" stroke="#181A1F" strokeWidth="1.5" />
      <line x1="8" y1="10" x2="10" y2="10" stroke="#181A1F" strokeWidth="1.75" strokeLinecap="round" />
      <line x1="14" y1="10" x2="16" y2="10" stroke="#181A1F" strokeWidth="1.75" strokeLinecap="round" />
      <path d="M9 14 Q12 16 15 14" stroke="#181A1F" strokeWidth="1.75" strokeLinecap="round" fill="none" />
    </svg>
  );
}

/** Удивление — Жёлтый круг, круглый рот, приподнятые брови */
function SurpriseIcon({ size }: { size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="12" cy="12" r="9" fill="#FFD43B" stroke="#181A1F" strokeWidth="1.5" />
      <path d="M7 8 Q9 6 11 8" stroke="#181A1F" strokeWidth="1.75" strokeLinecap="round" fill="none" />
      <path d="M13 8 Q15 6 17 8" stroke="#181A1F" strokeWidth="1.75" strokeLinecap="round" fill="none" />
      <circle cx="12" cy="15" r="2.5" stroke="#181A1F" strokeWidth="1.75" fill="none" />
    </svg>
  );
}

export default function EmotionIcon({ preset, size = 24 }: EmotionIconProps) {
  const { label } = preset;
  const s = size;

  switch (label) {
    case 'Тревога': return <span className="inline-flex align-middle" style={{ flexShrink: 0 }}><AnxietyIcon size={s} /></span>;
    case 'Страх': return <span className="inline-flex align-middle" style={{ flexShrink: 0 }}><FearIcon size={s} /></span>;
    case 'Грусть': return <span className="inline-flex align-middle" style={{ flexShrink: 0 }}><SadnessIcon size={s} /></span>;
    case 'Злость': return <span className="inline-flex align-middle" style={{ flexShrink: 0 }}><AngerIcon size={s} /></span>;
    case 'Стыд': return <span className="inline-flex align-middle" style={{ flexShrink: 0 }}><ShameIcon size={s} /></span>;
    case 'Вина': return <span className="inline-flex align-middle" style={{ flexShrink: 0 }}><GuiltIcon size={s} /></span>;
    case 'Разочарование': return <span className="inline-flex align-middle" style={{ flexShrink: 0 }}><DisappointmentIcon size={s} /></span>;
    case 'Беспокойство': return <span className="inline-flex align-middle" style={{ flexShrink: 0 }}><WorryIcon size={s} /></span>;
    case 'Усталость': return <span className="inline-flex align-middle" style={{ flexShrink: 0 }}><TiredIcon size={s} /></span>;
    case 'Спокойствие': return <span className="inline-flex align-middle" style={{ flexShrink: 0 }}><CalmIcon size={s} /></span>;
    case 'Радость': return <span className="inline-flex align-middle" style={{ flexShrink: 0 }}><JoyIcon size={s} /></span>;
    case 'Удивление': return <span className="inline-flex align-middle" style={{ flexShrink: 0 }}><SurpriseIcon size={s} /></span>;
    default: return <span className="inline-flex align-middle" style={{ flexShrink: 0 }}><AnxietyIcon size={s} /></span>;
  }
}
