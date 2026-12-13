// @vitest-environment-options {"url":"https://kibelousova.github.io/cbt-diary/"}
import { afterEach, beforeEach, describe, it, expect, vi } from 'vitest';
import { act, renderHook, waitFor } from '@testing-library/react';
import { useAuth } from '@/hooks/useAuth';
import { changeSession, createUser, mockSupabase, resetSupabaseState } from '@/test-mocks-supabase';

vi.mock('@/lib/supabase', async () => {
  const { mockSupabase } = await import('@/test-mocks-supabase');
  return { supabase: mockSupabase };
});

beforeEach(() => {
  resetSupabaseState();
  vi.stubEnv('BASE_URL', '/cbt-diary/');
});
afterEach(() => { vi.unstubAllEnvs(); });

describe('useAuth — начальный статус', () => {
  it('неавторизован по умолчанию', async () => {
    const { result } = renderHook(() => useAuth());

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });
    expect(result.current.isLoggedIn).toBe(false);
  });
});

describe('useAuth — вход', () => {
  it('login устанавливает isLoggedIn=true при успешном входе', async () => {
    const { result } = renderHook(() => useAuth());

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    createUser('user-1', 'test@example.com', 'password123');
    await act(async () => { await result.current.login('test@example.com', 'password123'); });

    expect(mockSupabase.auth.signInWithPassword).toHaveBeenCalledWith({
      email: 'test@example.com',
      password: 'password123',
    });
    expect(result.current.isLoggedIn).toBe(true);
  });

  it('login выбрасывает ошибку при неверных данных', async () => {
    const { result } = renderHook(() => useAuth());

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    await expect(
      result.current.login('wrong@example.com', 'wrong')
    ).rejects.toThrow('Invalid credentials');
  });
});

describe('useAuth — регистрация', () => {
  it('signUp возвращает пользователя и ждёт подтверждения email перед входом', async () => {
    const { result } = renderHook(() => useAuth());

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    const data = await result.current.signUp('new@example.com', 'password123');

    expect(mockSupabase.auth.signUp).toHaveBeenCalledWith({
      email: 'new@example.com',
      password: 'password123',
      options: { emailRedirectTo: `${window.location.origin}/cbt-diary/` },
    });
    expect(data.user?.email).toBe('new@example.com');
    expect(data.session).toBeNull();
    expect(result.current.isLoggedIn).toBe(false);
  });
});

describe('useAuth — Google OAuth', () => {
  it('передаёт в Supabase адрес приложения на GitHub Pages с base path', async () => {
    const { result } = renderHook(() => useAuth());
    await waitFor(() => expect(result.current.loading).toBe(false));

    await result.current.loginWithGoogle();

    expect(mockSupabase.auth.signInWithOAuth).toHaveBeenCalledOnce();
    expect(mockSupabase.auth.signInWithOAuth).toHaveBeenCalledWith({
      provider: 'google',
      options: { redirectTo: 'https://kibelousova.github.io/cbt-diary/' },
    });
    expect(result.current.isLoggedIn).toBe(false);
  });
});

describe('useAuth — выход', () => {
  it('logout устанавливает isLoggedIn=false', async () => {
    changeSession(createUser('user-1', 'user@example.com', 'password123'), 'SIGNED_IN');

    const { result } = renderHook(() => useAuth());

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });
    expect(result.current.isLoggedIn).toBe(true);

    await act(async () => { await result.current.logout(); });

    expect(mockSupabase.auth.signOut).toHaveBeenCalled();
    expect(result.current.isLoggedIn).toBe(false);
  });
});

describe('useAuth — восстановление пароля', () => {
  it('resetPassword вызывает Supabase API', async () => {
    const { result } = renderHook(() => useAuth());

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    await result.current.resetPassword('user@example.com');

    expect(mockSupabase.auth.resetPasswordForEmail).toHaveBeenCalledWith(
      'user@example.com',
      expect.objectContaining({ redirectTo: expect.stringContaining('/cbt-diary/') })
    );
  });
});

describe('useAuth — текущий пользователь', () => {
  it('getCurrentUser возвращает пользователя из сессии', async () => {
    changeSession(createUser('user-1', 'user@example.com', 'password123'), 'SIGNED_IN');

    const { result } = renderHook(() => useAuth());

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    const user = await result.current.getCurrentUser();
    expect(user?.email).toBe('user@example.com');
  });
});
