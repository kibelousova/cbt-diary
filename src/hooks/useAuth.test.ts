import { describe, it, expect, afterEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useAuth } from '@/hooks/useAuth';

/* ------------------------------------------------------------------ */
/*  Хелпер                                                             */
/* ------------------------------------------------------------------ */

const AUTH_KEY = 'cbt-diary-auth';

afterEach(() => {
  localStorage.removeItem(AUTH_KEY);
});

/* ------------------------------------------------------------------ */
/*  useAuth — login / logout / сессия                                  */
/* ------------------------------------------------------------------ */

describe('useAuth — начальное состояние', () => {
  it('isLoggedIn = false когда сессия отсутствует', () => {
    const { result } = renderHook(() => useAuth());
    expect(result.current.isLoggedIn).toBe(false);
  });

  it('session = null когда сессия отсутствует', () => {
    const { result } = renderHook(() => useAuth());
    expect(result.current.session).toBeNull();
  });
});

describe('useAuth — login', () => {
  it('login сохраняет email в localStorage и устанавливает isLoggedIn', () => {
    const { result } = renderHook(() => useAuth());
    expect(result.current.isLoggedIn).toBe(false);

    act(() => {
      result.current.login('user@example.com');
    });

    expect(result.current.isLoggedIn).toBe(true);
    expect(result.current.session).toEqual({ email: 'user@example.com' });
    expect(JSON.parse(localStorage.getItem(AUTH_KEY)!)).toEqual({ email: 'user@example.com' });
  });

  it('login с пустым email', () => {
    const { result } = renderHook(() => useAuth());
    act(() => {
      result.current.login('');
    });
    expect(result.current.isLoggedIn).toBe(true);
    expect(result.current.session).toEqual({ email: '' });
  });
});

describe('useAuth — logout', () => {
  it('logout удаляет сессию из localStorage', () => {
    const { result } = renderHook(() => useAuth());
    act(() => {
      result.current.login('test@example.com');
    });
    expect(result.current.isLoggedIn).toBe(true);

    act(() => {
      result.current.logout();
    });

    expect(result.current.isLoggedIn).toBe(false);
    expect(result.current.session).toBeNull();
    expect(localStorage.getItem(AUTH_KEY)).toBeNull();
  });
});

describe('useAuth — восстановление из localStorage', () => {
  it('восстанавливает сессию при монтировании', () => {
    localStorage.setItem(AUTH_KEY, JSON.stringify({ email: 'recovered@example.com' }));
    const { result } = renderHook(() => useAuth());
    expect(result.current.isLoggedIn).toBe(true);
    expect(result.current.session).toEqual({ email: 'recovered@example.com' });
  });
});

describe('useAuth — повторный login после logout', () => {
  it('после logout можно снова войти', () => {
    const { result } = renderHook(() => useAuth());

    // Вход
    act(() => {
      result.current.login('first@example.com');
    });
    expect(result.current.isLoggedIn).toBe(true);

    // Выход
    act(() => {
      result.current.logout();
    });
    expect(result.current.isLoggedIn).toBe(false);

    // Новый вход
    act(() => {
      result.current.login('second@example.com');
    });
    expect(result.current.isLoggedIn).toBe(true);
    expect(result.current.session).toEqual({ email: 'second@example.com' });
  });
});
