import { useState } from 'react';
import type { FormEvent } from 'react';

interface AuthScreenProps {
  onLogin: (email: string) => void;
}

export default function AuthScreen({ onLogin }: AuthScreenProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  const [loading, setLoading] = useState(false);

  const validate = (): boolean => {
    const newErrors: { email?: string; password?: string } = {};
    if (!email.includes('@')) {
      newErrors.email = 'Введите корректный email';
    }
    if (password.length < 4) {
      newErrors.password = 'Пароль должен содержать минимум 4 символа';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    setTimeout(() => {
      onLogin(email);
    }, 500);
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div
        className="w-full max-w-[400px] rounded-[22px] p-6 md:p-8"
        style={{
          backgroundColor: '#FFFFFF',
          border: '1px solid #181A1F',
        }}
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
          Дневник автоматических мыслей
        </h2>
        <p
          className="text-center text-sm mb-6"
          style={{ color: '#5C6470' }}
        >
          Войдите, чтобы открыть личные записи
        </p>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Email */}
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
            />
            {errors.email && (
              <p className="text-xs mt-1" style={{ color: '#FF6B6B' }}>
                {errors.email}
              </p>
            )}
          </div>

          {/* Password */}
          <div>
            <label
              htmlFor="auth-password"
              className="block text-sm font-medium mb-1"
              style={{ color: '#181A1F' }}
            >
              Пароль
            </label>
            <input
              id="auth-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="input-field w-full"
              style={{ backgroundColor: '#FFFFFF' }}
              placeholder="••••••••"
              autoComplete="current-password"
            />
            {errors.password && (
              <p className="text-xs mt-1" style={{ color: '#FF6B6B' }}>
                {errors.password}
              </p>
            )}
          </div>

          {/* Submit */}
          <button
            type="submit"
            className="btn-primary w-full"
            style={{ backgroundColor: '#181A1F', color: '#FFFFFF' }}
            disabled={loading}
          >
            {loading ? 'Входим...' : 'Войти'}
          </button>
        </form>
      </div>
    </div>
  );
}
