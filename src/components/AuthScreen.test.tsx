import { describe, it, expect, vi, afterEach } from 'vitest';
import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import AuthScreen from '@/components/AuthScreen';

afterEach(() => {
  vi.restoreAllMocks();
});

function makeOnLogin() {
  return vi.fn<(email: string, password: string) => Promise<void>>();
}

function makeOnSignUp() {
  return vi.fn<(email: string, password: string) => Promise<void>>();
}

function makeOnResetPassword() {
  return vi.fn<(email: string) => Promise<void>>();
}

/* ------------------------------------------------------------------ */
/*  AUTH-001  AuthScreen — успешный вход                               */
/* ------------------------------------------------------------------ */

describe('AuthScreen — успешный вход', () => {
  it('вызывает onLogin с правильными email и паролем при валидных данных', async () => {
    const onLogin = makeOnLogin();
    const onSignUp = makeOnSignUp();
    const onReset = makeOnResetPassword();
    const user = userEvent.setup();

    render(<AuthScreen onLogin={onLogin} onGoogleLogin={vi.fn()} onSignUp={onSignUp} onResetPassword={onReset} />);

    await user.type(screen.getByLabelText(/email/i), 'user@example.com');
    await user.type(screen.getByLabelText('Пароль'), 'pass1234');
    await user.click(screen.getByRole('button', { name: 'Войти' }));

    await waitFor(() => {
      expect(onLogin).toHaveBeenCalledWith('user@example.com', 'pass1234');
    }, { timeout: 3000 });
  });

  it('показывает "Входим..." и блокирует кнопку до завершения входа', async () => {
    let finishLogin!: () => void;
    const onLogin = makeOnLogin().mockImplementation(
      () => new Promise<void>((resolve) => { finishLogin = resolve; })
    );
    const onSignUp = makeOnSignUp();
    const onReset = makeOnResetPassword();
    const user = userEvent.setup();
    render(<AuthScreen onLogin={onLogin} onGoogleLogin={vi.fn()} onSignUp={onSignUp} onResetPassword={onReset} />);

    const submitBtn = screen.getByRole('button', { name: 'Войти' });
    expect(submitBtn).not.toBeDisabled();

    await user.type(screen.getByLabelText(/email/i), 'a@b.com');
    await user.type(screen.getByLabelText('Пароль'), '123456');
    await user.click(submitBtn);

    expect(submitBtn).toBeDisabled();
    expect(submitBtn).toHaveTextContent('Входим...');
    await act(async () => { finishLogin(); });
    expect(submitBtn).toBeEnabled();
    expect(submitBtn).toHaveTextContent('Войти');
  });
});

/* ------------------------------------------------------------------ */
/*  AUTH-007  AuthScreen — валидация полей                              */
/* ------------------------------------------------------------------ */

describe('AuthScreen — валидация email', () => {
  it('показывает ошибку при email без @', async () => {
    const onLogin = makeOnLogin();
    const onSignUp = makeOnSignUp();
    const onReset = makeOnResetPassword();
    const user = userEvent.setup();
    render(<AuthScreen onLogin={onLogin} onGoogleLogin={vi.fn()} onSignUp={onSignUp} onResetPassword={onReset} />);

    await user.type(screen.getByLabelText(/email/i), 'bademail');
    await user.type(screen.getByLabelText('Пароль'), 'pass1234');

    await user.click(screen.getByRole('button', { name: 'Войти' }));

    await waitFor(() => {
      expect(screen.getByText(/Введите корректный email/)).toBeInTheDocument();
    });
  });

  it('показывает ошибку при пустом email', async () => {
    const onLogin = makeOnLogin();
    const onSignUp = makeOnSignUp();
    const onReset = makeOnResetPassword();
    const user = userEvent.setup();
    render(<AuthScreen onLogin={onLogin} onGoogleLogin={vi.fn()} onSignUp={onSignUp} onResetPassword={onReset} />);

    await user.type(screen.getByLabelText('Пароль'), 'pass1234');
    await user.click(screen.getByRole('button', { name: 'Войти' }));

    await waitFor(() => {
      expect(screen.getByText(/Введите корректный email/)).toBeInTheDocument();
    });
  });
});

describe('AuthScreen — валидация пароля', () => {
  it('показывает ошибку при пароле < 6 символов', async () => {
    const onLogin = makeOnLogin();
    const onSignUp = makeOnSignUp();
    const onReset = makeOnResetPassword();
    const user = userEvent.setup();
    render(<AuthScreen onLogin={onLogin} onGoogleLogin={vi.fn()} onSignUp={onSignUp} onResetPassword={onReset} />);

    await user.type(screen.getByLabelText(/email/i), 'a@b.com');
    await user.type(screen.getByLabelText('Пароль'), 'abc');
    await user.click(screen.getByRole('button', { name: 'Войти' }));

    await waitFor(() => {
      expect(screen.getByText(/Пароль должен содержать минимум 6 символов/)).toBeInTheDocument();
    });
  });

  it('вызывает onLogin при валидном пароле', async () => {
    const onLogin = makeOnLogin();
    const onSignUp = makeOnSignUp();
    const onReset = makeOnResetPassword();
    const user = userEvent.setup();
    render(<AuthScreen onLogin={onLogin} onGoogleLogin={vi.fn()} onSignUp={onSignUp} onResetPassword={onReset} />);

    await user.type(screen.getByLabelText(/email/i), 'a@b.com');
    await user.type(screen.getByLabelText('Пароль'), 'abcd12');
    await user.click(screen.getByRole('button', { name: 'Войти' }));

    await waitFor(() => {
      expect(onLogin).toHaveBeenCalledWith('a@b.com', 'abcd12');
    }, { timeout: 3000 });
  });
});

/* ------------------------------------------------------------------ */
/*  AUTH-008  AuthScreen — loading-состояние                            */
/* ------------------------------------------------------------------ */

describe('AuthScreen — loading-состояние', () => {
  it('изначально кнопка не disabled и показывает "Войти"', () => {
    const onLogin = makeOnLogin();
    const onSignUp = makeOnSignUp();
    const onReset = makeOnResetPassword();
    render(<AuthScreen onLogin={onLogin} onGoogleLogin={vi.fn()} onSignUp={onSignUp} onResetPassword={onReset} />);
    const btn = screen.getByRole('button', { name: 'Войти' });
    expect(btn).not.toBeDisabled();
    expect(btn).toHaveTextContent('Войти');
  });
});

/* ------------------------------------------------------------------ */
/*  Регистрация (новые сценарии)                                        */
/* ------------------------------------------------------------------ */

describe('AuthScreen — регистрация', () => {
  it('показывает форму регистрации при переключении', async () => {
    const onLogin = makeOnLogin();
    const onSignUp = makeOnSignUp();
    const onReset = makeOnResetPassword();
    const user = userEvent.setup();
    render(<AuthScreen onLogin={onLogin} onGoogleLogin={vi.fn()} onSignUp={onSignUp} onResetPassword={onReset} />);

    // Find and click "Зарегистрироваться" link
    await user.click(screen.getByText(/Зарегистрироваться/i));

    expect(screen.getByText(/Создайте аккаунт/)).toBeInTheDocument();
    expect(screen.getByLabelText(/подтвердите пароль/i)).toBeInTheDocument();
  });

  it('вызывает onSignUp при валидных данных', async () => {
    const onLogin = makeOnLogin();
    const onSignUp = makeOnSignUp();
    const onReset = makeOnResetPassword();
    const user = userEvent.setup();
    render(<AuthScreen onLogin={onLogin} onGoogleLogin={vi.fn()} onSignUp={onSignUp} onResetPassword={onReset} />);

    await user.click(screen.getByText(/Зарегистрироваться/i));
    await user.type(screen.getByLabelText(/email/i), 'new@example.com');
    await user.type(screen.getByLabelText('Пароль'), 'password123');
    await user.type(screen.getByLabelText(/подтвердите пароль/i), 'password123');
    await user.click(screen.getByRole('button', { name: 'Зарегистрироваться' }));

    await waitFor(() => {
      expect(onSignUp).toHaveBeenCalledWith('new@example.com', 'password123');
    }, { timeout: 3000 });
  });

  it('показывает экран "Проверьте почту" после регистрации', async () => {
    const onLogin = makeOnLogin();
    const onSignUp = vi.fn().mockResolvedValue(undefined);
    const onReset = makeOnResetPassword();
    const user = userEvent.setup();
    render(<AuthScreen onLogin={onLogin} onGoogleLogin={vi.fn()} onSignUp={onSignUp} onResetPassword={onReset} />);

    await user.click(screen.getByText(/Зарегистрироваться/i));
    await user.type(screen.getByLabelText(/email/i), 'new@example.com');
    await user.type(screen.getByLabelText('Пароль'), 'password123');
    await user.type(screen.getByLabelText(/подтвердите пароль/i), 'password123');
    await user.click(screen.getByRole('button', { name: 'Зарегистрироваться' }));

    await waitFor(() => {
      expect(screen.getByText(/Проверьте почту/)).toBeInTheDocument();
    });
  });
});

/* ------------------------------------------------------------------ */
/*  Восстановление пароля                                               */
/* ------------------------------------------------------------------ */

describe('AuthScreen — восстановление пароля', () => {
  it('показывает форму восстановления пароля', async () => {
    const onLogin = makeOnLogin();
    const onSignUp = makeOnSignUp();
    const onReset = makeOnResetPassword();
    const user = userEvent.setup();
    render(<AuthScreen onLogin={onLogin} onGoogleLogin={vi.fn()} onSignUp={onSignUp} onResetPassword={onReset} />);

    await user.click(screen.getByText(/Забыли пароль/i));

    expect(screen.getByText(/Восстановление пароля/)).toBeInTheDocument();
  });

  it('вызывает onResetPassword и показывает экран подтверждения', async () => {
    const onLogin = makeOnLogin();
    const onSignUp = makeOnSignUp();
    const onReset = makeOnResetPassword();
    const user = userEvent.setup();
    render(<AuthScreen onLogin={onLogin} onGoogleLogin={vi.fn()} onSignUp={onSignUp} onResetPassword={onReset} />);

    await user.click(screen.getByText(/Забыли пароль/i));
    await user.type(screen.getByLabelText(/email/i), 'user@example.com');
    await user.click(screen.getByRole('button', { name: 'Отправить' }));

    await waitFor(() => {
      expect(onReset).toHaveBeenCalledWith('user@example.com');
    }, { timeout: 3000 });

    await waitFor(() => {
      expect(screen.getByText(/Письмо отправлено/)).toBeInTheDocument();
    });
  });
});
