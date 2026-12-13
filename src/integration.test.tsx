import { describe, it, expect, beforeAll, afterAll, afterEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { setupServer } from 'msw/node';
import { http } from 'msw';
import App from '@/App';

/* ------------------------------------------------------------------ */
/*  MSW Setup — перехват API SupportTipCard                           */
/* ------------------------------------------------------------------ */

const server = setupServer(
  http.get('https://api.adviceslip.com/advice', () => {
    return new Response(
      JSON.stringify({ slip: { id: 1, advice: 'You are resilient.' } }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  }),
  http.get('https://api.mymemory.translated.net/get', () => {
    return new Response(
      JSON.stringify({ responseData: { translatedText: 'Вы стойкие.' } }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  })
);

beforeAll(() => server.listen());
afterEach(() => {
  server.resetHandlers();
  localStorage.clear();
});
afterAll(() => server.close());

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */

const ENTRIES_KEY = 'cbt-diary-entries';
const AUTH_KEY = 'cbt-diary-auth';

/**
 * Render App, login with the given email, and wait for the list screen.
 * Uses userEvent.type() which properly fires React onChange handlers.
 * Handles both empty list (EmptyState) and populated list cases.
 */
async function login(email: string, hasEntries = false) {
  const user = userEvent.setup();
  render(<App />);

  await waitFor(() => expect(screen.getByLabelText(/email/i)).toBeInTheDocument());

  const emailInput = screen.getByLabelText(/email/i) as HTMLInputElement;
  const passwordInput = screen.getByLabelText(/пароль/i) as HTMLInputElement;

  await user.type(emailInput, email);
  await user.type(passwordInput, 'pass1234');
  await user.click(screen.getByRole('button', { name: /войти/i }));

  // Wait for the list screen — either EmptyState (no entries) or any entry text
  if (!hasEntries) {
    await waitFor(
      () => expect(screen.queryByText('Записей пока нет')).toBeInTheDocument(),
      { timeout: 5000 }
    );
  } else {
    // Wait for at least one entry card to appear
    await waitFor(
      () => {
        // Any entry trigger text should appear
        expect(screen.queryAllByText(/.+/).length).toBeGreaterThan(0);
      },
      { timeout: 5000 }
    );
  }

  return user;
}

/**
 * Create a sorted test entry with a controlled timestamp.
 */
function makeSortedEntry(trigger: string, thought: string, timeOffset: number) {
  const ts = new Date(Date.now() - timeOffset).toISOString();
  return {
    id: `sort-${timeOffset}`,
    trigger,
    thought,
    emotion: 'Грусть',
    emotionEmoji: '',
    intensity: 5,
    behavior: '',
    createdAt: ts,
    updatedAt: ts,
  };
}

/* ------------------------------------------------------------------ */
/*  IT-001  Полный пользовательский сценарий                           */
/* ------------------------------------------------------------------ */

describe('IT-001 — Полный пользовательский сценарий', () => {
  it('login → create → view → delete', async () => {
    const user = userEvent.setup();
    render(<App />);

    await waitFor(() => expect(screen.getByLabelText(/email/i)).toBeInTheDocument());

    const emailInput = screen.getByLabelText(/email/i) as HTMLInputElement;
    const passwordInput = screen.getByLabelText(/пароль/i) as HTMLInputElement;

    await user.type(emailInput, 'full@example.com');
    await user.type(passwordInput, 'pass1234');
    await user.click(screen.getByRole('button', { name: /войти/i }));

    // Wait for list screen
    await waitFor(
      () => expect(screen.queryByText('Записей пока нет')).toBeInTheDocument(),
      { timeout: 5000 }
    );

    await user.click(screen.getByRole('button', { name: '+ Новая запись' }));
    await user.type(screen.getByLabelText(/ситуация|триггер/i), 'Работа с клиентом');
    await user.type(screen.getByLabelText(/автоматическая мысль/i), 'Я не справлюсь');
    await user.click(screen.getByRole('button', { name: 'Тревога' }));
    await user.click(screen.getByRole('button', { name: 'Сохранить' }));

    await waitFor(() => {
      expect(screen.getByText('Работа с клиентом')).toBeInTheDocument();
    });

    await user.click(screen.getByText('Работа с клиентом'));

    await waitFor(() => {
      expect(screen.getByText('Запись')).toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'Удалить' })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'Редактировать' })).toBeInTheDocument();
      expect(screen.getByText('Я не справлюсь')).toBeInTheDocument();
    });

    await user.click(screen.getByRole('button', { name: 'Удалить' }));
    await waitFor(() => expect(screen.getByText('Удалить запись?')).toBeInTheDocument());
    await user.click(screen.getByRole('button', { name: 'Удалить' }));

    await waitFor(() => {
      expect(screen.getByText('Записей пока нет')).toBeInTheDocument();
    });
  });
});

/* ------------------------------------------------------------------ */
/*  IT-002  Сохранение и восстановление из localStorage                 */
/* ------------------------------------------------------------------ */

describe('IT-002 — Сохранение и восстановление из localStorage', () => {
  it('восстанавливает запись и сессию после повторного монтирования App', async () => {
    const user = await login('persist@example.com');

    await user.click(screen.getByRole('button', { name: '+ Новая запись' }));
    await user.type(screen.getByLabelText(/ситуация|триггер/i), 'Потеря телефона');
    await user.type(screen.getByLabelText(/автоматическая мысль/i), 'Всё пропало');
    await user.click(screen.getByRole('button', { name: 'Страх' }));
    await user.click(screen.getByRole('button', { name: 'Сохранить' }));

    await waitFor(() => {
      expect(screen.getByText('Потеря телефона')).toBeInTheDocument();
    });

    const savedEntries = JSON.parse(localStorage.getItem(ENTRIES_KEY) ?? '[]');
    expect(savedEntries.length).toBe(1);
    const entryId = savedEntries[0].id;

    // Unmount and remount — simulate page reload
    // Set auth session before remount so App reads it from localStorage
    localStorage.setItem(AUTH_KEY, JSON.stringify({ email: 'persist@example.com' }));

    // Use a separate container to avoid duplicate DOM elements from old render
    const remountContainer = document.createElement('div');
    document.body.appendChild(remountContainer);
    render(<App />, { container: remountContainer });

    // After remount, entries exist — check via container textContent to avoid cross-contamination
    await waitFor(() => {
      expect(remountContainer.textContent).toContain('Потеря телефона');
    });

    const entriesAfterRemount = JSON.parse(localStorage.getItem(ENTRIES_KEY) ?? '[]');
    expect(entriesAfterRemount.length).toBe(1);
    expect(entriesAfterRemount[0].id).toBe(entryId);
    expect(entriesAfterRemount[0].trigger).toBe('Потеря телефона');
  });
});

/* ------------------------------------------------------------------ */
/*  IT-003  Хронологическая сортировка записей                          */
/* ------------------------------------------------------------------ */

describe('IT-003 — Хронологическая сортировка', () => {
  it('отображает записи в порядке newest first', async () => {
    // Pre-populate localStorage with 3 entries sorted by createdAt
    const entryA = makeSortedEntry('Запись A (новая)', 'A thought', 0);
    const entryB = makeSortedEntry('Запись B (средняя)', 'B thought', 60000);
    const entryC = makeSortedEntry('Запись C (старая)', 'C thought', 120000);

    localStorage.setItem(ENTRIES_KEY, JSON.stringify([entryA, entryB, entryC]));

    // Log in manually — we can't use login() because it waits for EmptyState
    // but we pre-populated entries, so the list screen shows entries, not EmptyState
    const user = userEvent.setup();
    render(<App />);

    await waitFor(() => expect(screen.getByLabelText(/email/i)).toBeInTheDocument());

    const emailInput = screen.getByLabelText(/email/i) as HTMLInputElement;
    const passwordInput = screen.getByLabelText(/пароль/i) as HTMLInputElement;
    await user.type(emailInput, 'sort@example.com');
    await user.type(passwordInput, 'pass1234');
    await user.click(screen.getByRole('button', { name: /войти/i }));

    // Wait for entries to appear (no EmptyState since we pre-populated)
    await waitFor(
      () => expect(screen.getByText('Запись A (новая)')).toBeInTheDocument(),
      { timeout: 5000 }
    );

    // newest first: A, B, C
    const allEntryTexts = screen.getAllByText(/^Запись [ABC]/);
    expect(allEntryTexts.length).toBe(3);
    expect(allEntryTexts[0].textContent).toBe('Запись A (новая)');
    expect(allEntryTexts[1].textContent).toBe('Запись B (средняя)');
    expect(allEntryTexts[2].textContent).toBe('Запись C (старая)');
  });
});

/* ------------------------------------------------------------------ */
/*  IT-004  Редактирование                                             */
/* ------------------------------------------------------------------ */

describe('IT-004 — Редактирование', () => {
  it('изменяет триггер и сохраняет обновлённые данные в списке', async () => {
    const user = await login('edit@example.com');

    await user.click(screen.getByRole('button', { name: '+ Новая запись' }));
    await user.type(screen.getByLabelText(/ситуация|триггер/i), 'Старый триггер');
    await user.type(screen.getByLabelText(/автоматическая мысль/i), 'Старая мысль');
    await user.click(screen.getByRole('button', { name: 'Грусть' }));
    await user.click(screen.getByRole('button', { name: 'Сохранить' }));

    await waitFor(() => {
      expect(screen.getByText('Старый триггер')).toBeInTheDocument();
    });

    await user.click(screen.getByText('Старый триггер'));
    await waitFor(() => {
      expect(screen.getByRole('button', { name: 'Редактировать' })).toBeInTheDocument();
    });

    await user.click(screen.getByRole('button', { name: 'Редактировать' }));

    const triggerField = screen.getByLabelText(/ситуация|триггер/i) as HTMLTextAreaElement;
    const thoughtField = screen.getByLabelText(/автоматическая мысль/i) as HTMLTextAreaElement;

    await user.clear(triggerField);
    await user.clear(thoughtField);

    await user.type(triggerField, 'Новый триггер');
    await user.type(thoughtField, 'Новая мысль');

    await user.click(screen.getByRole('button', { name: 'Сохранить' }));

    await waitFor(() => {
      expect(screen.getByText('Новый триггер')).toBeInTheDocument();
      expect(screen.getByText('Новая мысль')).toBeInTheDocument();
    });
  });
});

/* ------------------------------------------------------------------ */
/*  IT-005  Выход из аккаунта                                           */
/* ------------------------------------------------------------------ */

describe('IT-005 — Выход из аккаунта', () => {
  it('logout возвращает на AuthScreen, данные дневника сохраняются', async () => {
    const user = await login('logout@example.com');

    await user.click(screen.getByRole('button', { name: '+ Новая запись' }));
    await user.type(screen.getByLabelText(/ситуация|триггер/i), 'Запись после выхода');
    await user.type(screen.getByLabelText(/автоматическая мысль/i), 'Не исчезнет');
    await user.click(screen.getByRole('button', { name: 'Грусть' }));
    await user.click(screen.getByRole('button', { name: 'Сохранить' }));

    await waitFor(() => {
      expect(screen.getByText('Запись после выхода')).toBeInTheDocument();
    });

    const savedEntries = JSON.parse(localStorage.getItem(ENTRIES_KEY) ?? '[]');
    const entryId = savedEntries[0].id;

    await user.click(screen.getByRole('button', { name: /выйти/i }));

    await waitFor(() => {
      expect(screen.getByLabelText(/email/i)).toBeInTheDocument();
    });

    const entriesAfterLogout = JSON.parse(localStorage.getItem(ENTRIES_KEY) ?? '[]');
    expect(entriesAfterLogout.length).toBe(1);
    expect(entriesAfterLogout[0].id).toBe(entryId);
  });
});

/* ------------------------------------------------------------------ */
/*  IT-006  EmptyState → создание → список                              */
/* ------------------------------------------------------------------ */

describe('IT-006 — EmptyState → создание → список', () => {
  it('переход из пустого состояния к созданию и возврат в список', async () => {
    const user = await login('empty@example.com');

    await waitFor(() => {
      expect(screen.getByText('Записей пока нет')).toBeInTheDocument();
      expect(screen.getByRole('button', { name: '+ Новая запись' })).toBeInTheDocument();
    });

    await user.click(screen.getByRole('button', { name: '+ Новая запись' }));
    await user.type(screen.getByLabelText(/ситуация|триггер/i), 'Из пустого');
    await user.type(screen.getByLabelText(/автоматическая мысль/i), 'Создано из empty');
    await user.click(screen.getByRole('button', { name: 'Радость' }));
    await user.click(screen.getByRole('button', { name: 'Сохранить' }));

    await waitFor(() => {
      expect(screen.getByText('Из пустого')).toBeInTheDocument();
    });
  });
});

/* ------------------------------------------------------------------ */
/*  IT-007  Видимость кнопки «+ Новая запись»                           */
/* ------------------------------------------------------------------ */

describe('IT-007 — Видимость кнопки «+ Новая запись»', () => {
  it('скрыта на AuthScreen', () => {
    render(<App />);
    expect(screen.queryByRole('button', { name: '+ Новая запись' })).not.toBeInTheDocument();
  });

  it('скрыта на пустом списке', async () => {
    // Thorough cleanup: clear DOM and all localStorage keys
    document.body.innerHTML = '';
    localStorage.clear();

    const user = userEvent.setup();

    // First render: just auth screen
    render(<App />);
    await waitFor(() => expect(screen.getByLabelText(/email/i)).toBeInTheDocument());

    // Fill and submit login
    const emailInput = screen.getByLabelText(/email/i) as HTMLInputElement;
    const passwordInput = screen.getByLabelText(/пароль/i) as HTMLInputElement;

    await user.type(emailInput, 'visible1@example.com');
    await user.type(passwordInput, 'pass1234');
    await user.click(screen.getByRole('button', { name: /войти/i }));

    // After login, the useEffect sets screen to 'list'
    // Wait for the screen to change — verify we're NOT on auth anymore
    await waitFor(() => {
      expect(screen.queryByLabelText(/email/i)).not.toBeInTheDocument();
    }, { timeout: 5000 });

    // Now we should be on the list screen. Check for EmptyState
    await waitFor(
      () => expect(screen.queryByText('Записей пока нет')).toBeInTheDocument(),
      { timeout: 5000 }
    );

    // The header should NOT have the "+ Новая запись" button on an empty list.
    // Note: EmptyState has its own CTA button — we only check the header button
    // which is controlled by `screen === 'list' && entries.length > 0` in App.tsx.
    const headers = document.querySelectorAll('header');
    let headerHasNewEntryBtn = false;
    headers.forEach((header) => {
      if (header.querySelector('button')?.textContent?.includes('+ Новая запись')) {
        headerHasNewEntryBtn = true;
      }
    });
    expect(headerHasNewEntryBtn).toBe(false);
  });

  it('видна на списке с записями', async () => {
    const user = await login('visible2@example.com');

    await user.click(screen.getByRole('button', { name: '+ Новая запись' }));
    await user.type(screen.getByLabelText(/ситуация|триггер/i), 'Видимая');
    await user.type(screen.getByLabelText(/автоматическая мысль/i), 'Кнопка видна');
    await user.click(screen.getByRole('button', { name: 'Грусть' }));
    await user.click(screen.getByRole('button', { name: 'Сохранить' }));

    await waitFor(() => {
      expect(screen.getByText('Видимая')).toBeInTheDocument();
      expect(screen.getByRole('button', { name: '+ Новая запись' })).toBeInTheDocument();
    });
  });
});

/* ------------------------------------------------------------------ */
/*  IT-008  Двойное нажатие «Сохранить» — без дубликатов                */
/* ------------------------------------------------------------------ */

describe('IT-008 — Двойное нажатие «Сохранить»', () => {
  it('не создаёт дубликатов при быстром двойном клике', async () => {
    const user = await login('double@example.com');

    await user.click(screen.getByRole('button', { name: '+ Новая запись' }));
    await user.type(screen.getByLabelText(/ситуация|триггер/i), 'Без дубликатов');
    await user.type(screen.getByLabelText(/автоматическая мысль/i), 'Только одна');
    await user.click(screen.getByRole('button', { name: 'Спокойствие' }));

    const saveBtn = screen.getByRole('button', { name: 'Сохранить' });
    await user.click(saveBtn);
    await user.click(saveBtn);

    await waitFor(() => {
      expect(screen.getByText('Без дубликатов')).toBeInTheDocument();
    });

    const entries = JSON.parse(localStorage.getItem(ENTRIES_KEY) ?? '[]');
    expect(entries.length).toBe(1);
  });
});

/* ------------------------------------------------------------------ */
/*  IT-009 — Создание записи сохраняется и отображается                   */
/* ------------------------------------------------------------------ */

describe('IT-009 — Создание записи сохраняется и отображается', () => {
  it('запись появляется в списке с корректными полями', async () => {
    const user = await login('create101@example.com');

    await user.click(screen.getByRole('button', { name: '+ Новая запись' }));
    await user.type(screen.getByLabelText(/ситуация|триггер/i), 'Тестовый триггер');
    await user.type(screen.getByLabelText(/автоматическая мысль/i), 'Тестовая мысль');
    await user.click(screen.getByRole('button', { name: 'Злость' }));
    await user.click(screen.getByRole('button', { name: 'Сохранить' }));

    await waitFor(() => {
      expect(screen.getByText('Тестовый триггер')).toBeInTheDocument();
      expect(screen.getByText('Тестовая мысль')).toBeInTheDocument();
      expect(screen.getByText('Злость')).toBeInTheDocument();
    });
  });
});

/* ------------------------------------------------------------------ */
/*  IT-010 — Редактирование обновляет данные в списке                   */
/* ------------------------------------------------------------------ */

describe('IT-010 — Редактирование обновляет данные в списке', () => {
  it('изменения применяются и видны на карточке после редактирования', async () => {
    const user = await login('edit102@example.com');

    await user.click(screen.getByRole('button', { name: '+ Новая запись' }));
    await user.type(screen.getByLabelText(/ситуация|триггер/i), 'Было');
    await user.type(screen.getByLabelText(/автоматическая мысль/i), 'Старая');
    await user.click(screen.getByRole('button', { name: 'Грусть' }));
    await user.click(screen.getByRole('button', { name: 'Сохранить' }));

    await waitFor(() => {
      expect(screen.getByText('Было')).toBeInTheDocument();
    });

    await user.click(screen.getByText('Было'));
    await waitFor(() => {
      expect(screen.getByRole('button', { name: 'Редактировать' })).toBeInTheDocument();
    });

    await user.click(screen.getByRole('button', { name: 'Редактировать' }));

    const triggerField = screen.getByLabelText(/ситуация|триггер/i) as HTMLTextAreaElement;
    await user.clear(triggerField);
    await user.type(triggerField, 'Стало обновлено');

    await user.click(screen.getByRole('button', { name: 'Сохранить' }));

    await waitFor(() => {
      expect(screen.getByText('Стало обновлено')).toBeInTheDocument();
      expect(screen.queryByText('Было')).not.toBeInTheDocument();
    });
  });
});

/* ------------------------------------------------------------------ */
/*  IT-011 — Отмена редактирования                                      */
/* ------------------------------------------------------------------ */

describe('IT-011 — Отмена редактирования', () => {
  it('отмена в режиме edit возвращает к view без изменений', async () => {
    const user = await login('cancel-edit@example.com');

    await user.click(screen.getByRole('button', { name: '+ Новая запись' }));
    await user.type(screen.getByLabelText(/ситуация|триггер/i), 'Не менять');
    await user.type(screen.getByLabelText(/автоматическая мысль/i), 'Не трогать');
    await user.click(screen.getByRole('button', { name: 'Грусть' }));
    await user.click(screen.getByRole('button', { name: 'Сохранить' }));

    await waitFor(() => {
      expect(screen.getByText('Не менять')).toBeInTheDocument();
    });

    await user.click(screen.getByText('Не менять'));
    await waitFor(() => {
      expect(screen.getByRole('button', { name: 'Редактировать' })).toBeInTheDocument();
    });

    await user.click(screen.getByRole('button', { name: 'Редактировать' }));

    const triggerField = screen.getByLabelText(/ситуация|триггер/i) as HTMLTextAreaElement;
    await user.clear(triggerField);
    await user.type(triggerField, 'Хочу изменить');

    await user.click(screen.getByRole('button', { name: 'Отмена' }));

    await waitFor(() => {
      expect(screen.getByText('Не менять')).toBeInTheDocument();
      expect(screen.queryByText('Хочу изменить')).not.toBeInTheDocument();
    });
  });
});

/* ------------------------------------------------------------------ */
/*  IT-012 — Отмена удаления                                             */
/* ------------------------------------------------------------------ */

describe('IT-012 — Отмена удаления', () => {
  it('отмена в модале не удаляет запись', async () => {
    const user = await login('cancel-del@example.com');

    await user.click(screen.getByRole('button', { name: '+ Новая запись' }));
    await user.type(screen.getByLabelText(/ситуация|триггер/i), 'Не удалять');
    await user.type(screen.getByLabelText(/автоматическая мысль/i), 'Останусь');
    await user.click(screen.getByRole('button', { name: 'Грусть' }));
    await user.click(screen.getByRole('button', { name: 'Сохранить' }));

    await waitFor(() => {
      expect(screen.getByText('Не удалять')).toBeInTheDocument();
    });

    await user.click(screen.getByText('Не удалять'));
    await waitFor(() => {
      expect(screen.getByRole('button', { name: 'Удалить' })).toBeInTheDocument();
    });

    await user.click(screen.getByRole('button', { name: 'Удалить' }));
    await waitFor(() => {
      expect(screen.getByText('Удалить запись?')).toBeInTheDocument();
    });

    await user.click(screen.getByRole('button', { name: 'Отмена' }));

    await waitFor(() => {
      expect(screen.getByText('Не удалять')).toBeInTheDocument();
    });

    const entries = JSON.parse(localStorage.getItem(ENTRIES_KEY) ?? '[]');
    expect(entries.length).toBe(1);
  });
});
