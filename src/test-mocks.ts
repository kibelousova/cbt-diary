import { http } from 'msw';
import { setupServer } from 'msw/node';

// Advice Slip API mock
const adviceSlipResponse = {
  slip: {
    id: 1,
    advice: 'Stay positive and keep going.',
  },
};

// Handlers for external APIs
const handlers = [
  // Advice Slip API
  http.get('https://api.adviceslip.com/advice', () => {
    return new Response(JSON.stringify(adviceSlipResponse), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  }),

  // MyMemory Translate API
  http.get('https://api.mymemory.translated.net/get', ({ request }) => {
    const url = new URL(request.url);
    const q = url.searchParams.get('q');
    const langpair = url.searchParams.get('langpair');

    if (!q || !langpair) {
      return new Response(JSON.stringify({ error: 'Missing parameters' }), {
        status: 400,
      });
    }

    // Return translated text based on the query
    const translationMap: Record<string, string> = {
      'Stay positive and keep going.': 'Оставайтесь позитивными и продолжайте.',
      'You are stronger than you think.': 'Вы сильнее, чем думаете.',
    };

    const translatedText = translationMap[q] || `Translated: ${q}`;

    return new Response(
      JSON.stringify({
        responseData: { translatedText },
      }),
      {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      }
    );
  }),
];

export const server = setupServer(...handlers);
