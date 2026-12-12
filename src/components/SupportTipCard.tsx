import { useState, useEffect } from 'react';
import type { ThoughtEntry } from '@/types';

/** Default fallback tips in Russian — shown when either API fails */
const FALLBACK_TIPS = [
  'Это чувство временно. Оно придёт и уйдёт, как облака на небе.',
  'Ты уже сделал важный шаг — заметил и записал свою мысль. Это и есть КПТ.',
  'Не все мысли, которые у нас возникают, являются правдой.',
  'Сфокусируйся на том, что ты можешь контролировать прямо сейчас.',
  'Ты справлялся раньше — справишься и сейчас. Одна записью за другой.',
];

function getRandomFallbackTip(): string {
  return FALLBACK_TIPS[Math.floor(Math.random() * FALLBACK_TIPS.length)];
}

/** CBT reflective questions — tailored to each emotion and intensity band */
const CBT_QUESTIONS: Record<string, Record<string, string[]>> = {
  // === High anxiety / fear — facts & de-catastrophising ===
  Тревога: {
    high: [
      'Какие факты подтверждают, что эта мысль правда? А какие факты — против?',
      'Что самое страшное может произойти? И как бы ты с этим справился?',
    ],
    medium: [
      'Есть ли альтернативное объяснение этой ситуации?',
      'Представь, что с другом случилось то же самое — что бы ты ему сказал?',
    ],
    low: [
      'Что хорошего уже происходит в этой ситуации?',
      'Что ты можешь сделать прямо сейчас, чтобы себе помочь?',
    ],
  },
  Страх: {
    high: [
      'Насколько велика реальная опасность — 0–100%?',
      'Вспомни момент, когда ты боялся, но всё оказалось не так уж страшно.',
    ],
    medium: [
      'Что говорит тебе логика? Что говорит эмоция?',
      'Что ты можешь контролировать, а что — нет?',
    ],
    low: [
      'Что тебя поддерживает в этот момент?',
      'Вспомни свой успех в похожей ситуации.',
    ],
  },
  // === Guilt / shame — self-compassion ===
  Вина: {
    high: [
      'Если бы друг допустил такую же ошибку — стал бы ты его осуждать так же?',
      'Что бы ты сказал себе, если бы любил себя так же сильно, как любишь близких?',
    ],
    medium: [
      'Ты сделал всё, что мог, в тот момент — помнишь?',
      'Что бы ты хотел услышать от того, кого любишь?',
    ],
    low: [
      'Что ты узнал об этом опыте?',
      'Как ты можешь сделать шаг навстречу себе?',
    ],
  },
  Стыд: {
    high: [
      'Твоё чувство — это факт о тебе или реакция на ситуацию?',
      'Если бы все увидели только то, что ты записал сейчас — они бы тебя осудили?',
    ],
    medium: [
      'Что общего у тебя с людьми, которым ты завидуешь?',
      'Почему ты заслуживаешь поддержку — даже сейчас?',
    ],
    low: [
      'Что в тебе сильное, даже если сейчас это не видно?',
      'Кто в твоей жизни видит в тебе хорошего человека?',
    ],
  },
  // === Anger / disappointment — expectations & boundaries ===
  Злость: {
    high: [
      'Какие твои границы были нарушены? Что из этого — твоя ответственность?',
      'Что эта злость хочет тебе сказать — о чём ты молчишь?',
    ],
    medium: [
      'Что из этого подконтрольно тебе? А что — нет?',
      'Как бы ты поступил, если бы злость чуть утихла?',
    ],
    low: [
      'Что тебя поддерживает, когда злость стихает?',
      'Что бы ты сделал, если бы чувствовал себя спокойно?',
    ],
  },
  Разочарование: {
    high: [
      'Какие ожидания были у тебя? Насколько они были реалистичны?',
      'Что из того, что тебя расстроило — реально изменилось, а что в голове?',
    ],
    medium: [
      'Чего ты заслуживаешь — даже если результат не идеален?',
      'Что хорошего всё-таки получилось в этой ситуации?',
    ],
    low: [
      'Что ты можешь сделать для себя прямо сейчас?',
      'На что ты можешь опереться — в чём твоя сила?',
    ],
  },
  // === Sadness / fatigue — gentle support & resources ===
  Грусть: {
    high: [
      'Что ты можешь сделать для себя — маленький шаг прямо сейчас?',
      'Вспомни момент, когда тебе было хорошо. Что тебя тогда поддерживало?',
    ],
    medium: [
      'Кто или что в твоей жизни приносит тебе поддержку?',
      'Что бы ты хотел, чтобы кто-то сказал тебе сейчас?',
    ],
    low: [
      'Что тебе нравится делать, когда всё хорошо?',
      'Вспомни что-то, что вызвало у тебя лёгкость на этой неделе.',
    ],
  },
  Усталость: {
    high: [
      'Ты имеешь право на отдых — это не слабость. Что нужно твоему телу сейчас?',
      'Что ты можешь отложить, чтобы дать себе передышку?',
    ],
    medium: [
      'Вспомни момент, когда ты чувствовал себя хорошо. Что тебе тогда помогало?',
      'Что ты можешь сделать для себя — хотя бы 5 минут?',
    ],
    low: [
      'Что тебя наполняет энергией, даже понемногу?',
      'Вспомни, когда ты чувствовал себя хорошо — что ты тогда делал?',
    ],
  },
  // === Joy / calm — anchoring positive experience ===
  Радость: {
    high: [
      'Что позволило тебе почувствовать радость — даже на мгновение?',
      'Как ты можешь вернуть это ощущение завтра?',
    ],
    medium: [
      'Что в этой ситуации было лучшим?',
      'Запомни это чувство — оно — часть тебя.',
    ],
    low: [
      'Что тебя радовало на этой неделе?',
      'Вспомни момент, когда ты почувствовал себя хорошо.',
    ],
  },
  Спокойствие: {
    high: [
      'Что помогает тебе быть в этом состоянии? Что ты ценишь в себе?',
      'Как ты можешь удержать это спокойствие, когда придут трудности?',
    ],
    medium: [
      'Что в этой ситуации дало тебе ощущение мира?',
      'Почему ты гордишься собой — даже сейчас?',
    ],
    low: [
      'Что делает тебя счастливым каждый день?',
      'Вспомни, когда ты чувствовал себя в безопасности.',
    ],
  },
};

/** Fallback questions for emotions without specific CBT mapping */
const FALLBACK_QUESTIONS: Record<string, string[]> = {
  high: [
    'Что ты можешь сделать прямо сейчас — маленький шаг навстречу себе?',
    'Что этот опыт пытается тебе сказать?',
  ],
  medium: [
    'Есть ли альтернативный взгляд на эту ситуацию?',
    'Что бы ты сказал другу в такой же ситуации?',
  ],
  low: [
    'Что хорошего уже происходит?',
    'На что ты можешь опереться — в чём твоя сила?',
  ],
};

/** Emotion to intensity-level key mapping (low / medium / high) */
function getIntensityLabel(intensity: number): 'low' | 'medium' | 'high' {
  if (intensity <= 4) return 'low';
  if (intensity <= 7) return 'medium';
  return 'high';
}

/** Get CBT questions for the given emotion + intensity */
function getCBTQuestions(emotion: string, intensity: number): string[] {
  const intensityLabel = getIntensityLabel(intensity);
  return (
    CBT_QUESTIONS[emotion]?.[intensityLabel] ?? FALLBACK_QUESTIONS[intensityLabel]
  );
}

interface SupportTipCardProps {
  entry: ThoughtEntry;
}

export default function SupportTipCard({ entry }: SupportTipCardProps) {
  const [tip, setTip] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const cbtQuestions = getCBTQuestions(entry.emotion, entry.intensity);

  const fetchTip = () => {
    setLoading(true);
    setError(false);
    fetch(`https://api.adviceslip.com/advice?t=${Date.now()}`)
      .then((res) => {
        if (!res.ok) throw new Error('Advice API error');
        return res.json();
      })
      .then((data: { slip: { advice: string } }) => {
        const englishText = data.slip.advice;
        // Step 2: translate via MyMemory
        return fetch(
          `https://api.mymemory.translated.net/get?q=${encodeURIComponent(englishText)}&langpair=en|ru`
        ).then((res2) => {
          if (!res2.ok) throw new Error('Translation API error');
          return res2.json();
        });
      })
      .then((data: { responseData: { translatedText: string } }) => {
        setTip(data.responseData.translatedText);
        setLoading(false);
      })
      .catch(() => {
        setTip(getRandomFallbackTip());
        setError(true);
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchTip();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [entry.id]);

  return (
    <div
      className="rounded-[22px] p-5 space-y-4"
      style={{
        backgroundColor: '#FFFFFF',
        border: '1px solid #181A1F',
      }}
    >
      {/* === CBT Reflection Question Block === */}
      <div>
        <h3
          className="text-sm font-bold leading-tight mb-2"
          style={{
            fontFamily: "'CAKRA', 'Plus Jakarta Sans', sans-serif",
            color: '#181A1F',
          }}
        >
          Вопрос для КПТ-рефлексии
        </h3>
        <ul className="space-y-1.5">
          {cbtQuestions.map((q, i) => (
            <li
              key={i}
              className="text-sm leading-relaxed flex gap-2"
              style={{ color: '#181A1F' }}
            >
              <span style={{ flexShrink: 0, color: '#9BB1FF' }}>▸</span>
              <span>{q}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* === Divider === */}
      <hr style={{ borderColor: 'rgba(24, 26, 31, 0.15)' }} />

      {/* === Thought of the Day Block === */}
      <div className="flex items-start justify-between gap-3">
        <h3
          className="text-sm font-bold leading-tight"
          style={{
            fontFamily: "'CAKRA', 'Plus Jakarta Sans', sans-serif",
            color: '#181A1F',
          }}
        >
          Мысль дня
        </h3>
        <button
          onClick={fetchTip}
          className="btn-outline text-xs"
          style={{
            padding: '6px 12px',
            whiteSpace: 'nowrap',
            flexShrink: 0,
          }}
          title="Обновить мысль"
        >
          Обновить мысль
        </button>
      </div>

      {/* Content */}
      {loading ? (
        <p className="text-xs" style={{ color: '#5C6470' }}>
          Подбираем поддерживающую мысль...
        </p>
      ) : (
        <p
          className="text-sm leading-relaxed"
          style={{ color: '#181A1F' }}
        >
          {tip}
          {error && (
            <span
              className="block text-[10px] mt-1"
              style={{ color: '#5C6470', fontStyle: 'italic' }}
            >
              (показывается сохранённый совет)
            </span>
          )}
        </p>
      )}
    </div>
  );
}
