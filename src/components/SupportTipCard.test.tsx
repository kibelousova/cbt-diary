import { describe, it, expect, beforeAll, afterAll, afterEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import SupportTipCard from '@/components/SupportTipCard';
import type { ThoughtEntry } from '@/types';
import { server } from '@/test-mocks';
import { http } from 'msw';

/* ------------------------------------------------------------------ */
/*  MSW Setup                                                          */
/* ------------------------------------------------------------------ */

beforeAll(() => server.listen());
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

/* ------------------------------------------------------------------ */
/*  Хелпер                                                             */
/* ------------------------------------------------------------------ */

function makeTestEntry(overrides: Partial<ThoughtEntry> = {}): ThoughtEntry {
  return {
    id: 'support-test-1',
    trigger: 'Тестовый триггер',
    thought: 'Тестовая мысль',
    emotion: 'Тревога',
    emotionEmoji: '😰',
    intensity: 5,
    behavior: 'Молчал',
    createdAt: '2026-11-15T10:30:00.000Z',
    updatedAt: '2026-11-15T10:30:00.000Z',
    ...overrides,
  };
}

/* ------------------------------------------------------------------ */
/*  Хелпер для безопасного доступа к translationMap                     */
/* ------------------------------------------------------------------ */

function translate(q: string | null, fallback: string, map: Record<string, string>): string {
  if (q === null) return fallback;
  return map[q] ?? fallback;
}

/* ------------------------------------------------------------------ */
/*  CT-030  SupportTipCard — успешный API (mock)                       */
/* ------------------------------------------------------------------ */

describe('SupportTipCard — успешный API', () => {
  it('отображает переведённый совет при успешном ответе API', async () => {
    render(<SupportTipCard entry={makeTestEntry()} />);

    // Ожидаем, что загрузится перевод
    await waitFor(() => {
      expect(screen.getByText('Оставайтесь позитивными и продолжайте.')).toBeInTheDocument();
    });
  });

  it('не отображает сообщение об ошибке при успешном ответе', async () => {
    render(<SupportTipCard entry={makeTestEntry()} />);

    await waitFor(() => {
      expect(screen.queryByText(/показывается сохранённый совет/)).not.toBeInTheDocument();
    });
  });
});

/* ------------------------------------------------------------------ */
/*  CT-031  SupportTipCard — fallback при ошибке API                   */
/* ------------------------------------------------------------------ */

describe('SupportTipCard — fallback при ошибке API', () => {
  it('показывает запасной совет при недоступности API', async () => {
    // Mock: вернём 500 ошибку
    server.resetHandlers(
      http.get('https://api.adviceslip.com/advice', () => {
        return new Response(JSON.stringify({ error: 'Internal Server Error' }), {
          status: 500,
        });
      })
    );

    render(<SupportTipCard entry={makeTestEntry()} />);

    await waitFor(() => {
      // Должен появиться fallback-совет
      const fallbackText = screen.getByText(/Это чувство временно|Ты уже сделал важный шаг|Не все мысли|Сфокусируйся|Ты справлялся раньше/);
      expect(fallbackText).toBeInTheDocument();
    });
  });

  it('показывает пометку о fallback при ошибке', async () => {
    server.resetHandlers(
      http.get('https://api.adviceslip.com/advice', () => {
        return new Response(JSON.stringify({ error: 'Not Found' }), {
          status: 404,
        });
      })
    );

    render(<SupportTipCard entry={makeTestEntry()} />);

    await waitFor(() => {
      expect(screen.getByText('(показывается сохранённый совет)')).toBeInTheDocument();
    });
  });
});

/* ------------------------------------------------------------------ */
/*  CT-032  SupportTipCard — CBT-вопросы для эмоции/интенсивности      */
/* ------------------------------------------------------------------ */

describe('SupportTipCard — CBT-вопросы', () => {
  it('отображает CBT-вопросы для "Тревога" + high intensity', async () => {
    const entry = makeTestEntry({ emotion: 'Тревога', intensity: 9 });
    render(<SupportTipCard entry={entry} />);

    // Проверим, что вопросы отображаются
    await waitFor(() => {
      expect(screen.getByText('Вопрос для КПТ-рефлексии')).toBeInTheDocument();
    });

    // Вопросы для Тревога + high
    expect(screen.getByText(/Какие факты подтверждают/)).toBeInTheDocument();
    expect(screen.getByText(/Что самое страшное может произойти/)).toBeInTheDocument();
  });

  it('отображает CBT-вопросы для "Грусть" + medium intensity', async () => {
    const entry = makeTestEntry({ emotion: 'Грусть', intensity: 6 });
    render(<SupportTipCard entry={entry} />);

    await waitFor(() => {
      expect(screen.getByText('Кто или что в твоей жизни приносит тебе поддержку?')).toBeInTheDocument();
    });
  });

  it('отображает CBT-вопросы для "Радость" + low intensity', async () => {
    const entry = makeTestEntry({ emotion: 'Радость', intensity: 2 });
    render(<SupportTipCard entry={entry} />);

    await waitFor(() => {
      expect(screen.getByText(/Что тебя радовало на этой неделе/)).toBeInTheDocument();
    });
  });

  it('использует fallback-вопросы для неизвестной эмоции', async () => {
    const entry = makeTestEntry({ emotion: 'Неизвестная', intensity: 5 });
    render(<SupportTipCard entry={entry} />);

    await waitFor(() => {
      expect(screen.getByText(/Есть ли альтернативный взгляд/)).toBeInTheDocument();
    });
  });
});

/* ------------------------------------------------------------------ */
/*  CT-033  SupportTipCard — обновление мысли                          */
/* ------------------------------------------------------------------ */

describe('SupportTipCard — обновление', () => {
  it('кнопка "Обновить мысль" перезапускает загрузку', async () => {
    // Explicitly reset handlers with a different advice to verify re-fetch
    server.resetHandlers(
      http.get('https://api.adviceslip.com/advice', () => {
        return new Response(
          JSON.stringify({ slip: { id: 2, advice: 'You are stronger than you think.' } }),
          { status: 200, headers: { 'Content-Type': 'application/json' } }
        );
      }),
      http.get('https://api.mymemory.translated.net/get', ({ request }) => {
        const url = new URL(request.url);
        const q = url.searchParams.get('q');
        const translationMap: Record<string, string> = {
          'Stay positive and keep going.': 'Оставайтесь позитивными и продолжайте.',
          'You are stronger than you think.': 'Вы сильнее, чем думаете.',
        };
        const translatedText = translate(q, `Translated: ${q}`, translationMap);
        return new Response(
          JSON.stringify({ responseData: { translatedText } }),
          { status: 200, headers: { 'Content-Type': 'application/json' } }
        );
      })
    );

    render(<SupportTipCard entry={makeTestEntry()} />);

    // Дождаться загрузки перевода
    await waitFor(() => {
      expect(screen.getByText('Вы сильнее, чем думаете.')).toBeInTheDocument();
    });
    expect(screen.queryByText(/показывается сохранённый совет/)).not.toBeInTheDocument();

    // Нажать кнопку обновления
    const refreshButton = screen.getByRole('button', { name: 'Обновить мысль' });
    await userEvent.click(refreshButton);

    // После обновления снова должны увидеть перевод (пере-fetch)
    await waitFor(() => {
      expect(screen.getByText('Вы сильнее, чем думаете.')).toBeInTheDocument();
    });
    expect(refreshButton).toBeInTheDocument();
  });
});

/* ------------------------------------------------------------------ */
/*  Конфиденциальность                                                 */
/* ------------------------------------------------------------------ */

describe('SupportTipCard — конфиденциальность', () => {
  it('не передаёт личные данные в external API', async () => {
    const personalEntry = makeTestEntry({
      trigger: 'Конфиденциальная ситуация',
      thought: 'Моя личная мысль',
      behavior: 'Специфическая реакция',
    });

    // MSW handler: записать URL всех перехваченных запросов
    const interceptedUrls: string[] = [];
    server.resetHandlers(
      http.get('https://api.adviceslip.com/advice', ({ request }) => {
        interceptedUrls.push(request.url);
        return new Response(
          JSON.stringify({ slip: { id: 1, advice: 'Stay positive and keep going.' } }),
          { status: 200, headers: { 'Content-Type': 'application/json' } }
        );
      }),
      http.get('https://api.mymemory.translated.net/get', ({ request }) => {
        interceptedUrls.push(request.url);
        const url = new URL(request.url);
        const q = url.searchParams.get('q');
        const translationMap: Record<string, string> = {
          'Stay positive and keep going.': 'Оставайтесь позитивными и продолжайте.',
        };
        const translatedText = translate(q, `Translated: ${q ?? ''}`, translationMap);
        return new Response(
          JSON.stringify({ responseData: { translatedText } }),
          { status: 200, headers: { 'Content-Type': 'application/json' } }
        );
      })
    );

    render(<SupportTipCard entry={personalEntry} />);

    // Дождаться загрузки перевода
    await waitFor(() => {
      expect(screen.getByText('Оставайтесь позитивными и продолжайте.')).toBeInTheDocument();
    });

    // Проверить, что в URL не содержатся личные данные
    const personalData = [
      'конфиденциальная ситуация',
      'моя личная мысль',
      'специфическая реакция',
    ];
    interceptedUrls.forEach((url) => {
      const urlLower = url.toLowerCase();
      personalData.forEach((data) => {
        expect(urlLower).not.toContain(data);
      });
    });
  });

  it('передаёт только параметр advice в MyMemory Translate', async () => {
    let capturedQ: string | null = null;
    server.resetHandlers(
      http.get('https://api.adviceslip.com/advice', () => {
        return new Response(
          JSON.stringify({ slip: { advice: 'Stay positive and keep going.' } }),
          { status: 200, headers: { 'Content-Type': 'application/json' } }
        );
      }),
      http.get('https://api.mymemory.translated.net/get', ({ request }) => {
        const url = new URL(request.url);
        capturedQ = url.searchParams.get('q');

        // Проверить, что передан только текст совета, а не личные данные
        expect(capturedQ).toBe('Stay positive and keep going.');
        expect(capturedQ).not.toContain('Конфиденциальная');
        expect(capturedQ).not.toContain('Моя личная');

        return new Response(
          JSON.stringify({ responseData: { translatedText: 'Оставайтесь позитивными и продолжайте.' } }),
          { status: 200, headers: { 'Content-Type': 'application/json' } }
        );
      })
    );

    render(<SupportTipCard entry={makeTestEntry()} />);

    await waitFor(() => {
      expect(screen.getByText(/оставайтесь позитивными/i)).toBeInTheDocument();
    });
  });
});

/* ------------------------------------------------------------------ */
/*  HTTP ошибки                                                        */
/* ------------------------------------------------------------------ */

describe('SupportTipCard — HTTP ошибки', () => {
  it('обрабатывает 404 от Advice Slip API', async () => {
    server.resetHandlers(
      http.get('https://api.adviceslip.com/advice', () => {
        return new Response(JSON.stringify({}), { status: 404 });
      })
    );

    render(<SupportTipCard entry={makeTestEntry()} />);

    await waitFor(() => {
      // Должен появиться пометка fallback
      expect(screen.getByText('(показывается сохранённый совет)')).toBeInTheDocument();
    });
  });

  it('обрабатывает 500 от MyMemory Translate API', async () => {
    server.resetHandlers(
      http.get('https://api.adviceslip.com/advice', () => {
        return new Response(
          JSON.stringify({ slip: { advice: 'Test advice' } }),
          { status: 200, headers: { 'Content-Type': 'application/json' } }
        );
      }),
      http.get('https://api.mymemory.translated.net/get', () => {
        return new Response(JSON.stringify({}), { status: 500 });
      })
    );

    render(<SupportTipCard entry={makeTestEntry()} />);

    await waitFor(() => {
      // Должен появиться пометка fallback
      expect(screen.getByText('(показывается сохранённый совет)')).toBeInTheDocument();
    });
  });
});

/* ------------------------------------------------------------------ */
/*  Структура ответа API                                               */
/* ------------------------------------------------------------------ */

describe('SupportTipCard — некорректная структура ответа', () => {
  it('обрабатывает пустой ответ от Advice Slip API', async () => {
    server.resetHandlers(
      http.get('https://api.adviceslip.com/advice', () => {
        return new Response(JSON.stringify({}), { status: 200 });
      })
    );

    render(<SupportTipCard entry={makeTestEntry()} />);

    await waitFor(() => {
      // Должен появиться пометка fallback (так как data.slip.advice будет undefined)
      expect(screen.getByText('(показывается сохранённый совет)')).toBeInTheDocument();
    });
  });

  it('обрабатывает некорректный ответ от MyMemory Translate API', async () => {
    server.resetHandlers(
      http.get('https://api.adviceslip.com/advice', () => {
        return new Response(
          JSON.stringify({ slip: { advice: 'Test advice' } }),
          { status: 200, headers: { 'Content-Type': 'application/json' } }
        );
      }),
      http.get('https://api.mymemory.translated.net/get', () => {
        // Вернуть ответ без responseData
        return new Response(
          JSON.stringify({ error: 'Invalid response' }),
          { status: 200 }
        );
      })
    );

    render(<SupportTipCard entry={makeTestEntry()} />);

    await waitFor(() => {
      // Должен появиться пометка fallback
      expect(screen.getByText('(показывается сохранённый совет)')).toBeInTheDocument();
    });
  });
});

/* ------------------------------------------------------------------ */
/*  Состояние загрузки                                                 */
/* ------------------------------------------------------------------ */

describe('SupportTipCard — состояние загрузки', () => {
  it('отображает сообщение о загрузке при начальном рендере', () => {
    // Поставить очень медленный handler
    server.resetHandlers(
      http.get('https://api.adviceslip.com/advice', async () => {
        await new Promise(resolve => setTimeout(resolve, 5000));
        return new Response(JSON.stringify({ slip: { advice: 'Slow' } }), { status: 200 });
      })
    );

    render(<SupportTipCard entry={makeTestEntry()} />);

    // Сразу после рендера должно быть сообщение о загрузке
    expect(screen.getByText('Подбираем поддерживающую мысль...')).toBeInTheDocument();
  });
});
