// @vitest-environment-options {"url":"http://localhost:5173/cbt-diary/"}
import { describe, it, expect, vi, beforeEach, afterEach, beforeAll, afterAll } from 'vitest';
import { render, screen, waitFor, cleanup, within, act } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { setupServer } from 'msw/node';
import { http } from 'msw';
import App from '@/App';
import { beforeInsert, changeSession, createUser, createThought, mockSupabase, mockThoughts, resetSupabaseState } from '@/test-mocks-supabase';

vi.mock('@/lib/supabase', async () => {
  const { mockSupabase } = await import('@/test-mocks-supabase');
  return { supabase: mockSupabase };
});

beforeEach(() => {
  resetSupabaseState();
  vi.stubEnv('BASE_URL', '/cbt-diary/');
});
afterEach(() => { vi.unstubAllEnvs(); });

/* ------------------------------------------------------------------ */
/*  MSW — перехват SupportTipCard API                                  */
/* ------------------------------------------------------------------ */

const server = setupServer(
  http.get('https://api.adviceslip.com/advice', () => {
    return new Response(
      JSON.stringify({ slip: { id: 1, advice: 'Stay positive.' } }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  }),
  http.get('https://api.mymemory.translated.net/get', () => {
    return new Response(
      JSON.stringify({ responseData: { translatedText: 'Оставайтесь позитивными.' } }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  })
);

beforeAll(() => server.listen({ onUnhandledRequest: 'error' }));
afterEach(() => {
  server.resetHandlers();
  cleanup();
});
afterAll(() => server.close());

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */

async function login(email: string, pwd = 'pass1234') {
  // Register the user first
  createUser('user-login', email, pwd);

  const user = userEvent.setup();
  render(<App />);

  await waitFor(() => expect(screen.getByLabelText(/email/i)).toBeInTheDocument());
  const emailInput = screen.getByLabelText(/email/i) as HTMLInputElement;
  const passwordInput = screen.getByLabelText(/пароль/i) as HTMLInputElement;

  await user.type(emailInput, email);
  await user.type(passwordInput, pwd);
  await user.click(screen.getByRole('button', { name: 'Войти' }));

  // Wait for list screen
  await waitFor(
    () => expect(screen.queryByText('Записей пока нет')).toBeInTheDocument(),
    { timeout: 5000 }
  );

  return user;
}

/* ------------------------------------------------------------------ */
/*  IT-001  Полный пользовательский сценарий                           */
/* ------------------------------------------------------------------ */

describe('IT-001 — Полный пользовательский сценарий', () => {
  it('login → create → view → delete', async () => {
    const user = await login('full@example.com');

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
      expect(screen.getByText('Я не справлюсь')).toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'Удалить' })).toBeInTheDocument();
    });

    await user.click(screen.getByRole('button', { name: 'Удалить' }));
    await waitFor(() => expect(screen.getByText('Удалить запись?')).toBeInTheDocument());
    await user.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Удалить' }));

    await waitFor(() => {
      expect(screen.getByText('Записей пока нет')).toBeInTheDocument();
    });
    expect(mockThoughts).toHaveLength(0);
  });
});

/* ------------------------------------------------------------------ */
/*  IT-002  Сохранение и восстановление                               */
/* ------------------------------------------------------------------ */

describe('IT-002 — Сохранение и восстановление', () => {
  it('записи сохраняются и восстанавливаются при повторном монтировании App', async () => {
    await login('persist@example.com');

    const user = userEvent.setup();
    await user.click(screen.getByRole('button', { name: '+ Новая запись' }));
    await user.type(screen.getByLabelText(/ситуация|триггер/i), 'Потеря телефона');
    await user.type(screen.getByLabelText(/автоматическая мысль/i), 'Всё пропало');
    await user.click(screen.getByRole('button', { name: 'Страх' }));
    await user.click(screen.getByRole('button', { name: 'Сохранить' }));

    await waitFor(() => {
      expect(screen.getByText('Потеря телефона')).toBeInTheDocument();
    });

    // Remount App with a separate container to simulate page reload
    const remountContainer = document.createElement('div');
    document.body.appendChild(remountContainer);
    render(<App />, { container: remountContainer });

    await waitFor(() => {
      expect(remountContainer.textContent).toContain('Потеря телефона');
    });
  });
});

/* ------------------------------------------------------------------ */
/*  IT-003  Хронологическая сортировка                                */
/* ------------------------------------------------------------------ */

describe('IT-003 — Хронологическая сортировка', () => {
  it('отображает записи в порядке newest first', async () => {
    const email = 'sort@example.com';
    createUser('user-sort', email, 'pass1234');

    const now = Date.now();
    createThought('t1', 'user-sort', 'Запись A (новая)', 'A thought', 'Грусть', 5);
    mockThoughts[0].created_at = new Date(now).toISOString();
    createThought('t2', 'user-sort', 'Запись B (средняя)', 'B thought', 'Грусть', 5);
    mockThoughts[1].created_at = new Date(now - 60000).toISOString();
    createThought('t3', 'user-sort', 'Запись C (старая)', 'C thought', 'Грусть', 5);
    mockThoughts[2].created_at = new Date(now - 120000).toISOString();

    const user = userEvent.setup();
    render(<App />);

    await waitFor(() => expect(screen.getByLabelText(/email/i)).toBeInTheDocument());
    await user.type(screen.getByLabelText(/email/i), email);
    await user.type(screen.getByLabelText(/пароль/i), 'pass1234');
    await user.click(screen.getByRole('button', { name: 'Войти' }));

    await waitFor(() => expect(screen.getByText('Запись A (новая)')).toBeInTheDocument(), { timeout: 5000 });

    const allEntryTexts = screen.getAllByText(/^Запись [ABC]/);
    expect(allEntryTexts.length).toBe(3);
    expect(allEntryTexts[0].textContent).toBe('Запись A (новая)');
    expect(allEntryTexts[1].textContent).toBe('Запись B (средняя)');
    expect(allEntryTexts[2].textContent).toBe('Запись C (старая)');
  });
});

/* ------------------------------------------------------------------ */
/*  IT-004 — Редактирование                                            */
/* ------------------------------------------------------------------ */

describe('IT-004 — Редактирование', () => {
  it('изменяет триггер и сохраняет обновлённые данные', async () => {
    const user = await login('edit@example.com');

    await user.click(screen.getByRole('button', { name: '+ Новая запись' }));
    await user.type(screen.getByLabelText(/ситуация|триггер/i), 'Старый триггер');
    await user.type(screen.getByLabelText(/автоматическая мысль/i), 'Старая мысль');
    await user.click(screen.getByRole('button', { name: 'Грусть' }));
    await user.click(screen.getByRole('button', { name: 'Сохранить' }));

    await waitFor(() => expect(screen.getByText('Старый триггер')).toBeInTheDocument());

    await user.click(screen.getByText('Старый триггер'));
    await waitFor(() => expect(screen.getByRole('button', { name: 'Редактировать' })).toBeInTheDocument());

    await user.click(screen.getByRole('button', { name: 'Редактировать' }));

    const triggerField = screen.getByLabelText(/ситуация|триггер/i) as HTMLTextAreaElement;
    await user.clear(triggerField);
    await user.type(triggerField, 'Новый триггер');

    await user.click(screen.getByRole('button', { name: 'Сохранить' }));

    await waitFor(() => {
      expect(screen.getByText('Новый триггер')).toBeInTheDocument();
    });
  });
});

/* ------------------------------------------------------------------ */
/*  IT-005 — Выход из аккаунта                                         */
/* ------------------------------------------------------------------ */

describe('IT-005 — Выход из аккаунта', () => {
  it('logout возвращает на AuthScreen', async () => {
    await login('logout@example.com');

    const user = userEvent.setup();
    await user.click(screen.getByRole('button', { name: '+ Новая запись' }));
    await user.type(screen.getByLabelText(/ситуация|триггер/i), 'Запись после выхода');
    await user.type(screen.getByLabelText(/автоматическая мысль/i), 'Не исчезнет');
    await user.click(screen.getByRole('button', { name: 'Грусть' }));
    await user.click(screen.getByRole('button', { name: 'Сохранить' }));

    await waitFor(() => expect(screen.getByText('Запись после выхода')).toBeInTheDocument());

    await user.click(screen.getByRole('button', { name: /выйти/i }));

    await waitFor(() => {
      expect(screen.getByLabelText(/email/i)).toBeInTheDocument();
    });
  });
});

/* ------------------------------------------------------------------ */
/*  IT-006 — EmptyState → создание → список                            */
/* ------------------------------------------------------------------ */

describe('IT-006 — EmptyState → создание', () => {
  it('переход из пустого состояния к созданию и возврат', async () => {
    await login('empty@example.com');

    await waitFor(() => {
      expect(screen.getByText('Записей пока нет')).toBeInTheDocument();
      expect(screen.getByRole('button', { name: '+ Новая запись' })).toBeInTheDocument();
    });

    const user = userEvent.setup();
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
/*  IT-007 — Видимость кнопки «+ Новая запись»                         */
/* ------------------------------------------------------------------ */

describe('IT-007 — Видимость кнопки «+ Новая запись»', () => {
  it('скрыта на AuthScreen', async () => {
    render(<App />);
    await screen.findByRole('button', { name: 'Войти' });
    expect(mockSupabase.from).not.toHaveBeenCalled();
    expect(screen.queryByRole('button', { name: '+ Новая запись' })).not.toBeInTheDocument();
  });

  it('скрыта на пустом списке', async () => {
    await login('visible1@example.com');

    await waitFor(() => {
      expect(screen.getByText('Записей пока нет')).toBeInTheDocument();
    });

    // Verify the header does NOT have the "+ Новая запись" button on an empty list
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
      expect(screen.getByRole('button', { name: '+ Новая запись' })).toBeInTheDocument();
    });
  });
});

/* ------------------------------------------------------------------ */
/*  IT-008 — Двойное нажатие «Сохранить»                               */
/* ------------------------------------------------------------------ */

describe('IT-008 — Двойное нажатие «Сохранить»', () => {
  it('не создаёт дубликатов при быстром клике', async () => {
    await login('double@example.com');

    const user = userEvent.setup();
    await user.click(screen.getByRole('button', { name: '+ Новая запись' }));
    await user.type(screen.getByLabelText(/ситуация|триггер/i), 'Без дубликатов');
    await user.type(screen.getByLabelText(/автоматическая мысль/i), 'Только одна');
    await user.click(screen.getByRole('button', { name: 'Спокойствие' }));

    let finishInsert!: () => void;
    beforeInsert.mockImplementationOnce(() => new Promise<void>((resolve) => { finishInsert = resolve; }));
    const saveBtn = screen.getByRole('button', { name: 'Сохранить' });
    await user.dblClick(saveBtn);
    expect(saveBtn).toBeDisabled();
    expect(beforeInsert).toHaveBeenCalledTimes(1);
    await act(async () => { finishInsert(); });

    await waitFor(() => {
      expect(screen.getByText('Без дубликатов')).toBeInTheDocument();
    });

    const userThoughts = mockThoughts.filter((t) => t.user_id === 'user-login');
    expect(userThoughts.length).toBe(1);
  });
});

/* ------------------------------------------------------------------ */
/*  IT-009 — Создание записи                                           */
/* ------------------------------------------------------------------ */

describe('IT-009 — Создание записи', () => {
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
/*  IT-010 — Редактирование обновляет данные в списке                  */
/* ------------------------------------------------------------------ */

describe('IT-010 — Обновление данных в списке', () => {
  it('изменения видны на карточке после сохранения', async () => {
    const user = await login('edit102@example.com');

    await user.click(screen.getByRole('button', { name: '+ Новая запись' }));
    await user.type(screen.getByLabelText(/ситуация|триггер/i), 'Было');
    await user.type(screen.getByLabelText(/автоматическая мысль/i), 'Старая');
    await user.click(screen.getByRole('button', { name: 'Грусть' }));
    await user.click(screen.getByRole('button', { name: 'Сохранить' }));

    await waitFor(() => expect(screen.getByText('Было')).toBeInTheDocument());

    await user.click(screen.getByText('Было'));
    await waitFor(() => expect(screen.getByRole('button', { name: 'Редактировать' })).toBeInTheDocument());

    await user.click(screen.getByRole('button', { name: 'Редактировать' }));

    const triggerField = screen.getByLabelText(/ситуация|триггер/i) as HTMLTextAreaElement;
    await user.clear(triggerField);
    await user.type(triggerField, 'Стало обновлено');

    await user.click(screen.getByRole('button', { name: 'Сохранить' }));

    await waitFor(() => {
      expect(screen.getByText('Стало обновлено')).toBeInTheDocument();
      expect(screen.queryByText('Было')).not.toBeInTheDocument();
    });
    expect(mockThoughts).toHaveLength(1);
    expect(mockThoughts[0].trigger).toBe('Стало обновлено');
  });
});

/* ------------------------------------------------------------------ */
/*  IT-011 — Отмена редактирования                                     */
/* ------------------------------------------------------------------ */

describe('IT-011 — Отмена редактирования', () => {
  it('отмена в режиме edit возвращает к view без изменений', async () => {
    const user = await login('cancel-edit@example.com');

    await user.click(screen.getByRole('button', { name: '+ Новая запись' }));
    await user.type(screen.getByLabelText(/ситуация|триггер/i), 'Не менять');
    await user.type(screen.getByLabelText(/автоматическая мысль/i), 'Не трогать');
    await user.click(screen.getByRole('button', { name: 'Грусть' }));
    await user.click(screen.getByRole('button', { name: 'Сохранить' }));

    await waitFor(() => expect(screen.getByText('Не менять')).toBeInTheDocument());

    await user.click(screen.getByText('Не менять'));
    await waitFor(() => expect(screen.getByRole('button', { name: 'Редактировать' })).toBeInTheDocument());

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
/*  IT-012 — Отмена удаления                                            */
/* ------------------------------------------------------------------ */

describe('IT-012 — Отмена удаления', () => {
  it('отмена в модале не удаляет запись', async () => {
    const user = await login('cancel-del@example.com');

    await user.click(screen.getByRole('button', { name: '+ Новая запись' }));
    await user.type(screen.getByLabelText(/ситуация|триггер/i), 'Не удалять');
    await user.type(screen.getByLabelText(/автоматическая мысль/i), 'Останусь');
    await user.click(screen.getByRole('button', { name: 'Грусть' }));
    await user.click(screen.getByRole('button', { name: 'Сохранить' }));

    await waitFor(() => expect(screen.getByText('Не удалять')).toBeInTheDocument());

    await user.click(screen.getByText('Не удалять'));
    await waitFor(() => expect(screen.getByRole('button', { name: 'Удалить' })).toBeInTheDocument());

    await user.click(screen.getByRole('button', { name: 'Удалить' }));
    await waitFor(() => expect(screen.getByText('Удалить запись?')).toBeInTheDocument());

    await user.click(screen.getByRole('button', { name: 'Отмена' }));

    await waitFor(() => {
      expect(screen.getByText('Не удалять')).toBeInTheDocument();
    });
  });
});


it('изолирует ленту и открытую запись при смене аккаунта', async () => {
  const firstUser = createUser('u1', 'one@example.com', 'password123');
  const secondUser = createUser('u2', 'two@example.com', 'password123');
  createThought('first', firstUser.id, 'Личная запись первого', 'Первая мысль');
  createThought('second', secondUser.id, 'Личная запись второго', 'Вторая мысль');
  changeSession(firstUser, 'SIGNED_IN');
  const user = userEvent.setup();
  render(<App />);

  await user.click(await screen.findByText('Личная запись первого'));
  expect(screen.getByText('Первая мысль')).toBeInTheDocument();
  act(() => { changeSession(secondUser, 'SIGNED_IN'); });
  expect(screen.queryByText('Первая мысль')).not.toBeInTheDocument();
  expect(await screen.findByText('Личная запись второго')).toBeInTheDocument();
  expect(screen.queryByText('Личная запись первого')).not.toBeInTheDocument();
});

it('показывает форму по событию восстановления и сохраняет новый пароль', async () => {
  const account = createUser('recover', 'recover@example.com', 'old-password');
  const user = userEvent.setup();
  render(<App />);
  await screen.findByRole('button', { name: 'Войти' });

  act(() => { changeSession(account, 'PASSWORD_RECOVERY'); });
  await user.type(screen.getByLabelText('Новый пароль'), 'new-password');
  await user.type(screen.getByLabelText('Подтвердите пароль'), 'new-password');
  await user.click(screen.getByRole('button', { name: 'Сохранить пароль' }));

  expect(await screen.findByText('Записей пока нет')).toBeInTheDocument();
  expect(mockSupabase.auth.updateUser).toHaveBeenCalledWith({ password: 'new-password' });
  expect(account.password).toBe('new-password');
});

describe('Google OAuth', () => {
  it('восстанавливает сессию из getSession после нового открытия callback без события входа', async () => {
    const account = createUser('callback-user', 'callback@example.com', 'unused-test-password');
    changeSession(account, 'SIGNED_IN');
    mockSupabase.auth.onAuthStateChange.mockReturnValueOnce({
      data: { subscription: { unsubscribe: vi.fn() } },
    });
    const previousUrl = window.location.href;
    window.history.replaceState(null, '', '#access_token=mock-token&refresh_token=mock-refresh');
    mockSupabase.auth.initialize.mockImplementationOnce(async () => {
      expect(window.location.hash).toContain('access_token=mock-token');
      window.history.replaceState(null, '', '/cbt-diary/');
      return { error: null };
    });

    try {
      render(<App />);

      expect(await screen.findByText('Записей пока нет')).toBeInTheDocument();
      expect(mockSupabase.auth.initialize).toHaveBeenCalledOnce();
      expect(mockSupabase.auth.getSession).toHaveBeenCalledOnce();
      expect(window.location.hash).toBe('');
    } finally {
      window.history.replaceState(null, '', previousUrl);
    }
  });

  it.each(['?', '#'])('показывает ошибку callback из %s без вывода деталей провайдера', async (separator) => {
    const previousUrl = window.location.href;
    window.history.replaceState(
      null, '', `/cbt-diary/${separator}error=server_error&error_code=unexpected_failure&error_description=private-provider-detail`,
    );
    mockSupabase.auth.initialize.mockResolvedValueOnce({ error: new Error('private-provider-detail') });

    try {
      render(<App />);

      expect(await screen.findByRole('alert')).toHaveTextContent('Не удалось завершить вход по ссылке');
      expect(screen.queryByText(/private-provider-detail/)).not.toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'Войти' })).toBeEnabled();
      expect(mockSupabase.from).not.toHaveBeenCalled();
      expect(window.location.href).toBe('http://localhost:5173/cbt-diary/');
    } finally {
      window.history.replaceState(null, '', previousUrl);
    }
  });

  it('показывает причину сбоя обмена кода Google и убирает метку Supabase из адреса', async () => {
    const previousUrl = window.location.href;
    window.history.replaceState(
      null, '',
      '/cbt-diary/?error=server_error&error_code=unexpected_failure&error_description=Unable+to+exchange+external+code%3A+private-test-code#sb=',
    );
    mockSupabase.auth.initialize.mockResolvedValueOnce({ error: new Error('test exchange failure') });

    try {
      render(<App />);

      expect(await screen.findByRole('alert')).toHaveTextContent('Supabase не смог обменять код авторизации');
      expect(screen.queryByText(/private-test-code/)).not.toBeInTheDocument();
      expect(window.location.href).toBe('http://localhost:5173/cbt-diary/');
    } finally {
      window.history.replaceState(null, '', previousUrl);
    }
  });

  it('запускает вход из формы, возвращается на localhost и открывает дневник после получения сессии', async () => {
    const account = createUser('google-user', 'google@example.com', 'unused-test-password');
    const user = userEvent.setup();
    render(<App />);

    const googleButton = await screen.findByRole('button', { name: 'Войти через Google' });
    expect(screen.getByRole('link', { name: 'Политика конфиденциальности' }))
      .toHaveAttribute('href', '/cbt-diary/privacy.html');
    await user.click(googleButton);

    expect(mockSupabase.auth.signInWithOAuth).toHaveBeenCalledWith({
      provider: 'google',
      options: { redirectTo: 'http://localhost:5173/cbt-diary/' },
    });
    expect(mockSupabase.auth.signInWithPassword).not.toHaveBeenCalled();
    expect(mockSupabase.from).not.toHaveBeenCalled();

    act(() => { changeSession(account, 'SIGNED_IN'); });
    expect(await screen.findByText('Записей пока нет')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Войти через Google' })).not.toBeInTheDocument();
  });

  it('показывает ошибку Supabase и оставляет доступными оба способа входа', async () => {
    mockSupabase.auth.signInWithOAuth.mockResolvedValueOnce({ error: new Error('Provider unavailable') });
    const user = userEvent.setup();
    render(<App />);

    await user.click(await screen.findByRole('button', { name: 'Войти через Google' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Не удалось войти через Google');
    expect(screen.getByRole('button', { name: 'Войти через Google' })).toBeEnabled();
    expect(screen.getByRole('button', { name: 'Войти' })).toBeEnabled();
  });
});
