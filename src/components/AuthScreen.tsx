import { useState } from 'react';
import type { FormEvent } from 'react';

type AuthMode = 'login' | 'signup' | 'forgot' | 'recovery' | 'signup_sent' | 'forgot_sent';

interface AuthScreenProps {
  initialError?: string | null;
  onLogin: (email: string, password: string) => Promise<void>;
  onGoogleLogin: () => Promise<void>;
  onSignUp: (email: string, password: string) => Promise<void>;
  onResetPassword: (email: string) => Promise<void>;
  onUpdatePassword?: (password: string) => Promise<void>;
}

export default function AuthScreen({
  initialError,
  onLogin,
  onGoogleLogin,
  onSignUp,
  onResetPassword,
  onUpdatePassword,
}: AuthScreenProps) {
  const [mode, setMode] = useState<AuthMode>(onUpdatePassword ? 'recovery' : 'login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errors, setErrors] = useState<{ email?: string; password?: string; general?: string }>(
    () => initialError ? { general: initialError } : {},
  );
  const [pending, setPending] = useState<'form' | 'google' | null>(null);
  const loading = pending !== null;

  const needsEmail = mode !== 'recovery';
  const needsPassword = mode !== 'forgot';
  const needsConfirmation = mode === 'signup' || mode === 'recovery';

  const validate = (form: HTMLFormElement): boolean => {
    const newErrors: { email?: string; password?: string; general?: string } = {};
    const emailInput = form.querySelector<HTMLInputElement>('input[type=email]');
    if (needsEmail && (!email || emailInput?.validity.typeMismatch)) {
      newErrors.email = 'Введите корректный email';
    }
    if (needsPassword && password.length < 6) {
      newErrors.password = 'Пароль должен содержать минимум 6 символов';
    }
    if (needsConfirmation && !newErrors.password && password !== confirmPassword) {
      newErrors.password = 'Пароли не совпадают';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (loading || !validate(e.currentTarget)) return;
    setPending('form');
    setErrors({});

    try {
      if (mode === 'login') {
        await onLogin(email, password);
      } else if (mode === 'signup') {
        await onSignUp(email, password);
        setMode('signup_sent');
      } else if (mode === 'forgot') {
        await onResetPassword(email);
        setMode('forgot_sent');
      } else if (onUpdatePassword) {
        await onUpdatePassword(password);
      }
    } catch (error) {
      setErrors({
        general: error instanceof Error ? error.message : 'Произошла ошибка. Попробуйте ещё раз.',
      });
    } finally {
      setPending(null);
    }
  };

  const handleGoogleLogin = async () => {
    if (loading) return;
    setErrors({});
    setPending('google');

    try {
      await onGoogleLogin();
    } catch {
      setErrors({ general: 'Не удалось войти через Google. Попробуйте ещё раз.' });
    } finally {
      setPending(null);
    }
  };

  const resetForm = () => {
    setEmail('');
    setPassword('');
    setConfirmPassword('');
    setErrors({});
    setPending(null);
  };

  const setLoginMode = () => {
    setMode('login');
    resetForm();
  };

  const setSignupMode = () => {
    setMode('signup');
    resetForm();
  };

  const setForgotMode = () => {
    setMode('forgot');
    resetForm();
  };

  // ─── Confirmation / Reset sent screens ──────────────────────

  if (mode === 'signup_sent') {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <div
          className="w-full max-w-[400px] rounded-[22px] p-6 md:p-8 text-center"
          style={{ backgroundColor: '#FFFFFF', border: '1px solid #181A1F' }}
        >
          <div className="flex justify-center mb-4">
            <svg width="80" height="56" viewBox="0 0 90 64" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path
                d="M12 50 L72 50 A14 14 0 0 0 72 22 A14 14 0 0 0 52 14 A14 14 0 0 0 38 22 A14 14 0 0 0 18 28 A14 14 0 0 0 12 50 Z"
                fill="rgba(255,255,255,0.92)"
                stroke="#181A1F"
                strokeWidth="1.5"
              />
              <line x1="30" y1="32" x2="36" y2="32" stroke="#181A1F" strokeWidth="1.75" strokeLinecap="round" />
              <line x1="54" y1="32" x2="60" y2="32" stroke="#181A1F" strokeWidth="1.75" strokeLinecap="round" />
              <path d="M39 40 Q45 44 51 40" stroke="#181A1F" strokeWidth="1.5" strokeLinecap="round" fill="none" />
            </svg>
          </div>
          <h2
            className="text-center text-xl font-bold mb-2"
            style={{ color: '#181A1F', fontSize: '28px', fontWeight: 700 }}
          >
            Проверьте почту
          </h2>
          <p className="text-sm mb-4" style={{ color: '#5C6470' }}>
            Мы отправили письмо с подтверждением на <strong>{email}</strong>.
            Перейдите по ссылке из письма, чтобы завершить регистрацию.
          </p>
          <button
            onClick={setLoginMode}
            className="btn-outline"
            style={{ padding: '10px 24px' }}
          >
            Вернуться ко входу
          </button>
        </div>
      </div>
    );
  }

  if (mode === 'forgot_sent') {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <div
          className="w-full max-w-[400px] rounded-[22px] p-6 md:p-8 text-center"
          style={{ backgroundColor: '#FFFFFF', border: '1px solid #181A1F' }}
        >
          <div className="flex justify-center mb-4">
            <svg width="80" height="56" viewBox="0 0 90 64" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path
                d="M12 50 L72 50 A14 14 0 0 0 72 22 A14 14 0 0 0 52 14 A14 14 0 0 0 38 22 A14 14 0 0 0 18 28 A14 14 0 0 0 12 50 Z"
                fill="rgba(255,255,255,0.92)"
                stroke="#181A1F"
                strokeWidth="1.5"
              />
              <line x1="30" y1="32" x2="36" y2="32" stroke="#181A1F" strokeWidth="1.75" strokeLinecap="round" />
              <line x1="54" y1="32" x2="60" y2="32" stroke="#181A1F" strokeWidth="1.75" strokeLinecap="round" />
              <path d="M39 40 Q45 44 51 40" stroke="#181A1F" strokeWidth="1.5" strokeLinecap="round" fill="none" />
            </svg>
          </div>
          <h2
            className="text-center text-xl font-bold mb-2"
            style={{ color: '#181A1F', fontSize: '28px', fontWeight: 700 }}
          >
            Письмо отправлено
          </h2>
          <p className="text-sm mb-4" style={{ color: '#5C6470' }}>
            Если аккаунт с адресом <strong>{email}</strong> существует, мы отправили ссылку для сброса пароля.
            Проверьте почту и перейдите по ссылке для создания нового пароля.
          </p>
          <button
            onClick={setLoginMode}
            className="btn-outline"
            style={{ padding: '10px 24px' }}
          >
            Вернуться ко входу
          </button>
        </div>
      </div>
    );
  }

  // ─── Main auth form ────────────────────────────────────────

  const title = mode === 'login'
    ? 'Дневник автоматических мыслей'
    : mode === 'signup'
      ? 'Создайте аккаунт'
      : mode === 'recovery' ? 'Новый пароль' : 'Восстановление пароля';

  const subtitle = mode === 'login'
    ? 'Войдите, чтобы открыть личные записи о мыслях и эмоциях'
    : mode === 'signup'
      ? 'Зарегистрируйтесь для доступа к дневнику'
      : mode === 'recovery' ? 'Введите и подтвердите новый пароль' : 'Введите email для сброса пароля';

  const submitText = mode === 'login'
    ? 'Войти'
    : mode === 'signup'
      ? 'Зарегистрироваться'
      : mode === 'recovery' ? 'Сохранить пароль' : 'Отправить';

  const switchText = mode === 'login'
    ? 'Нет аккаунта? Зарегистрироваться'
    : 'Уже есть аккаунт? Войти';

  const switchAction = mode === 'login' ? setSignupMode : setLoginMode;

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div
        className="w-full max-w-[400px] rounded-[22px] p-6 md:p-8"
        style={{ backgroundColor: '#FFFFFF', border: '1px solid #181A1F' }}
      >
        {/* Cloud SVG */}
        <div className="flex justify-center mb-4">
          <svg width="80" height="56" viewBox="0 0 90 64" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path
              d="M12 50 L72 50 A14 14 0 0 0 72 22 A14 14 0 0 0 52 14 A14 14 0 0 0 38 22 A14 14 0 0 0 18 28 A14 14 0 0 0 12 50 Z"
              fill="rgba(255,255,255,0.92)"
              stroke="#181A1F"
              strokeWidth="1.5"
            />
            <line x1="30" y1="32" x2="36" y2="32" stroke="#181A1F" strokeWidth="1.75" strokeLinecap="round" />
            <line x1="54" y1="32" x2="60" y2="32" stroke="#181A1F" strokeWidth="1.75" strokeLinecap="round" />
            <path d="M39 40 Q45 44 51 40" stroke="#181A1F" strokeWidth="1.5" strokeLinecap="round" fill="none" />
          </svg>
        </div>

        {/* Heading */}
        <h2
          className="text-center text-xl font-bold mb-1"
          style={{ color: '#181A1F', fontSize: '28px', fontWeight: 700 }}
        >
          {title}
        </h2>
        <p
          className="text-center text-sm mb-6"
          style={{ color: '#5C6470' }}
        >
          {subtitle}
        </p>

        {/* General error */}
        {errors.general && (
          <p className="text-xs mb-3 text-center" role="alert" style={{ color: '#FF6B6B' }}>
            {errors.general}
          </p>
        )}

        {/* Form */}
        <form noValidate onSubmit={handleSubmit} className="space-y-4">
          {/* Email */}
          {needsEmail && (
            <div>
              <label
                htmlFor="auth-email"
                className="block text-sm font-medium mb-1"
                style={{ color: '#181A1F' }}
              >
                Email
              </label>
              <input
                id="auth-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="input-field w-full"
                style={{ backgroundColor: '#FFFFFF' }}
                placeholder="your@email.com"
                autoComplete="email"
                required
              />
              {errors.email && (
                <p className="text-xs mt-1" style={{ color: '#FF6B6B' }}>
                  {errors.email}
                </p>
              )}
            </div>
          )}

          {needsPassword && (
            <div>
              <label
                htmlFor="auth-password"
                className="block text-sm font-medium mb-1"
                style={{ color: '#181A1F' }}
              >
                {mode === 'recovery' ? 'Новый пароль' : 'Пароль'}
              </label>
              <input
                id="auth-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="input-field w-full"
                style={{ backgroundColor: '#FFFFFF' }}
                placeholder="••••••••"
                autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                required
              />
              {errors.password && (
                <p className="text-xs mt-1" style={{ color: '#FF6B6B' }}>
                  {errors.password}
                </p>
              )}
            </div>
          )}

          {needsConfirmation && (
            <div>
              <label
                htmlFor="auth-confirm-password"
                className="block text-sm font-medium mb-1"
                style={{ color: '#181A1F' }}
              >
                Подтвердите пароль
              </label>
              <input
                id="auth-confirm-password"
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="input-field w-full"
                style={{ backgroundColor: '#FFFFFF' }}
                placeholder="••••••••"
                autoComplete="new-password"
                required
              />
            </div>
          )}

          {/* Submit */}
          <button
            type="submit"
            className="btn-primary w-full"
            style={{ backgroundColor: '#181A1F', color: '#FFFFFF' }}
            disabled={loading}
          >
            {pending === 'form'
              ? mode === 'login'
                ? 'Входим...'
                : mode === 'signup'
                  ? 'Регистрация...'
                  : mode === 'recovery' ? 'Сохраняем...' : 'Отправляем...'
              : submitText}
          </button>
        </form>

        {mode === 'login' && (
          <button
            type="button"
            onClick={handleGoogleLogin}
            disabled={loading}
            className="mt-3 flex min-h-10 w-full items-center justify-center gap-2.5 rounded-full border border-[#747775] bg-white px-3 text-sm font-medium text-[#1F1F1F] hover:bg-[#F7F8F8] disabled:opacity-60"
          >
            <img src={`${import.meta.env.BASE_URL}google-g.png`} width="18" height="18" alt="" className="object-contain" />
            {pending === 'google' ? 'Переходим в Google…' : 'Войти через Google'}
          </button>
        )}

        {mode !== 'recovery' && (
          <div className="mt-4 text-center">
            {mode === 'login' ? (
              <>
                <button
                  type="button"
                  disabled={loading}
                  onClick={setForgotMode}
                  className="text-xs underline mr-3"
                  style={{ color: '#5C6470' }}
                >
                  Забыли пароль?
                </button>
                <button
                  type="button"
                  disabled={loading}
                  onClick={switchAction}
                  className="text-xs underline"
                  style={{ color: '#5C6470' }}
                >
                  {switchText}
                </button>
              </>
            ) : mode === 'signup' ? (
              <button
                type="button"
                  disabled={loading}
                onClick={switchAction}
                className="text-xs underline"
                style={{ color: '#5C6470' }}
              >
                {switchText}
              </button>
            ) : (
              <button
                type="button"
                  disabled={loading}
                onClick={switchAction}
                className="text-xs underline"
                style={{ color: '#5C6470' }}
              >
                Вернуться ко входу
              </button>
            )}
          </div>
        )}
        <div className="mt-3 text-center">
          <a
            href={`${import.meta.env.BASE_URL}privacy.html`}
            className="text-xs underline"
            style={{ color: '#5C6470' }}
          >
            Политика конфиденциальности
          </a>
        </div>
      </div>
    </div>
  );
}
