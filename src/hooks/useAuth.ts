import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/lib/supabase';
import type { User } from '@supabase/supabase-js';

function authRedirectUrl() {
  return new URL(import.meta.env.BASE_URL, window.location.origin).href;
}

function authCallback(url: URL) {
  const fragment = new URLSearchParams(url.hash.slice(1));
  const read = (key: string) => url.searchParams.get(key) ?? fragment.get(key);
  const providerError = read('error');
  const errorCode = read('error_code');
  const description = read('error_description');
  const hasError = Boolean(providerError || errorCode || description);
  if (!hasError && !read('code') && !read('access_token') && !read('refresh_token')) return null;

  let message = 'Не удалось завершить вход по ссылке. Попробуйте ещё раз.';
  if (providerError === 'access_denied') {
    message = 'Вход отменён. Попробуйте ещё раз.';
  } else if (errorCode === 'unexpected_failure' && /unable to exchange external code/i.test(description ?? '')) {
    message = 'Не удалось войти через Google: Supabase не смог обменять код авторизации. Обратитесь к администратору.';
  }

  return {
    hasError,
    recovery: read('type') === 'recovery',
    message,
    cleanFailure() {
      const current = new URL(window.location.href);
      if (current.origin !== url.origin || current.pathname !== url.pathname) return;
      const currentFragment = new URLSearchParams(current.hash.slice(1));
      for (const key of [
        'code', 'sb', 'sb_flow_id', 'state', 'type', 'error', 'error_code', 'error_description',
        'access_token', 'refresh_token', 'provider_token', 'provider_refresh_token',
        'expires_in', 'expires_at', 'token_type',
      ]) {
        current.searchParams.delete(key);
        currentFragment.delete(key);
      }
      if (current.hash) current.hash = currentFragment.toString();
      if (current.href !== window.location.href) window.history.replaceState(window.history.state, '', current);
    },
  };
}

export function useAuth() {
  const [userId, setUserId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [isRecoveringPassword, setIsRecoveringPassword] = useState(false);
  const [callbackError, setCallbackError] = useState<string | null>(null);

  useEffect(() => {
    const callback = authCallback(new URL(window.location.href));
    let active = true;
    let receivedAuthChange = false;

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (!active || event === 'INITIAL_SESSION') return;
      receivedAuthChange = true;
      setUserId(session?.user.id ?? null);
      if (session) setCallbackError(null);
      if (event === 'PASSWORD_RECOVERY') setIsRecoveringPassword(true);
      if (event === 'SIGNED_OUT') setIsRecoveringPassword(false);
    });

    async function restoreSession() {
      let callbackFailed = callback?.hasError ?? false;
      try {
        // The SDK handles and validates the callback before returning its stored session.
        const { error: initializationError } = await supabase.auth.initialize();
        const { data: { session }, error: sessionError } = await supabase.auth.getSession();
        if (!active) return;
        callbackFailed ||= Boolean(callback && (initializationError || !session));

        if (!receivedAuthChange) {
          setUserId(session?.user.id ?? null);
          if (callback?.recovery && session && !initializationError && !sessionError && !callback.hasError) {
            setIsRecoveringPassword(true);
          }
          if (!session && (callback || initializationError || sessionError)) {
            setCallbackError(callback?.message ?? 'Не удалось восстановить сессию. Попробуйте войти ещё раз.');
          }
        }
      } catch {
        callbackFailed ||= Boolean(callback);
        if (active) setCallbackError('Не удалось восстановить сессию. Попробуйте войти ещё раз.');
      } finally {
        if (active) {
          // Successful callbacks and token removal are owned by Supabase SDK.
          if (callbackFailed) callback?.cleanFailure();
          setLoading(false);
        }
      }
    }

    void restoreSession();
    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    if (error) throw error;
    return data;
  }, []);

  const loginWithGoogle = useCallback(async () => {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: authRedirectUrl() },
    });
    if (error) throw error;
  }, []);

  const signUp = useCallback(async (email: string, password: string) => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: authRedirectUrl(),
      },
    });
    if (error) throw error;
    return data;
  }, []);

  const logout = useCallback(async () => {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
  }, []);

  const resetPassword = useCallback(async (email: string) => {
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: authRedirectUrl(),
    });
    if (error) throw error;
  }, []);

  const updatePassword = useCallback(async (password: string) => {
    const { error } = await supabase.auth.updateUser({
      password,
    });
    if (error) throw error;
    setIsRecoveringPassword(false);
  }, []);

  const getCurrentUser = useCallback(async (): Promise<User | null> => {
    const { data: { user } } = await supabase.auth.getUser();
    return user;
  }, []);

  return {
    userId,
    isLoggedIn: userId !== null,
    isRecoveringPassword,
    callbackError,
    loading,
    login,
    loginWithGoogle,
    signUp,
    logout,
    resetPassword,
    updatePassword,
    getCurrentUser,
  };
}
