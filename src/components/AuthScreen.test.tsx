import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, waitFor, cleanup, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import AuthScreen from '@/components/AuthScreen';

afterEach(() => {
  cleanup();
});

function makeOnLogin() {
  return vi.fn<(email: string) => void>();
}

/* ------------------------------------------------------------------ */
/*  AUTH-001  AuthScreen — успешный вход                               */
/* ------------------------------------------------------------------ */

describe('AuthScreen — успешный вход', () => {
  it('вызывает onLogin с правильным email при валидных данных', async () => {
    const onLogin = makeOnLogin();
    const user = userEvent.setup();

    render(<AuthScreen onLogin={onLogin} />);

    await user.type(screen.getByLabelText(/email/i), 'user@example.com');
    await user.type(screen.getByLabelText(/пароль/i), 'pass1234');
    await user.click(screen.getByRole('button', { name: 'Войти' }));

    await new Promise((resolve) => setTimeout(resolve, 550));

    expect(onLogin).toHaveBeenCalledWith('user@example.com');
  });

  it('показывает "Входим..." и disable кнопки на 500ms', async () => {
    const user = userEvent.setup();
    render(<AuthScreen onLogin={makeOnLogin()} />);

    const submitBtn = screen.getByRole('button', { name: 'Войти' });
    expect(submitBtn).not.toBeDisabled();

    await user.type(screen.getByLabelText(/email/i), 'a@b.com');
    await user.type(screen.getByLabelText(/пароль/i), '1234');
    await user.click(submitBtn);

    expect(submitBtn).toBeDisabled();
    expect(submitBtn).toHaveTextContent('Входим...');
  });
});

/* ------------------------------------------------------------------ */
/*  AUTH-007  AuthScreen — валидация полей                              */
/* ------------------------------------------------------------------ */

describe('AuthScreen — валидация email', () => {
  it('показывает ошибку при email без @', async () => {
    const user = userEvent.setup();
    const { container } = render(<AuthScreen onLogin={makeOnLogin()} />);

    // Type invalid email and valid password
    await user.type(screen.getByLabelText(/email/i), 'bademail');
    await user.type(screen.getByLabelText(/пароль/i), 'pass1234');

    // Submit form using fireEvent — more reliable in jsdom than user click
    const form = container.querySelector('form');
    expect(form).toBeTruthy();
    fireEvent.submit(form!);

    // Wait for error message
    await waitFor(() => {
      const paragraphs = container.querySelectorAll('p');
      const errorMsg = Array.from(paragraphs).find((p) =>
        p.textContent?.includes('Введите корректный email')
      );
      expect(errorMsg).toBeTruthy();
    }, { timeout: 3000 });
  });

  it('показывает ошибку при пустом email', async () => {
    const user = userEvent.setup();
    render(<AuthScreen onLogin={makeOnLogin()} />);

    await user.type(screen.getByLabelText(/пароль/i), 'pass1234');
    await user.click(screen.getByRole('button', { name: 'Войти' }));

    await waitFor(() => {
      expect(screen.getByText(/Введите корректный email/)).toBeInTheDocument();
    });
  });
});

describe('AuthScreen — валидация пароля', () => {
  it('показывает ошибку при пароле < 4 символов', async () => {
    const user = userEvent.setup();
    render(<AuthScreen onLogin={makeOnLogin()} />);

    await user.type(screen.getByLabelText(/email/i), 'a@b.com');
    await user.type(screen.getByLabelText(/пароль/i), 'abc');
    await user.click(screen.getByRole('button', { name: 'Войти' }));

    await waitFor(() => {
      expect(screen.getByText(/Пароль должен содержать минимум 4 символа/)).toBeInTheDocument();
    });
  });

  it('не показывает ошибку при валидном пароле', async () => {
    const onLogin = makeOnLogin();
    const user = userEvent.setup();
    render(<AuthScreen onLogin={onLogin} />);

    await user.type(screen.getByLabelText(/email/i), 'a@b.com');
    await user.type(screen.getByLabelText(/пароль/i), 'abcd');
    await user.click(screen.getByRole('button', { name: 'Войти' }));

    await new Promise((resolve) => setTimeout(resolve, 550));
    expect(onLogin).toHaveBeenCalledWith('a@b.com');
  });
});

/* ------------------------------------------------------------------ */
/*  AUTH-008  AuthScreen — loading-состояние                            */
/* ------------------------------------------------------------------ */

describe('AuthScreen — loading-состояние', () => {
  it('изначально кнопка не disabled и показывает "Войти"', () => {
    render(<AuthScreen onLogin={makeOnLogin()} />);
    const btn = screen.getByRole('button', { name: 'Войти' });
    expect(btn).not.toBeDisabled();
    expect(btn).toHaveTextContent('Войти');
  });
});
