import { useLocalStorage } from './useLocalStorage';

interface AuthSession {
  email: string;
}

const AUTH_KEY = 'cbt-diary-auth';

export function useAuth() {
  const { storedValue: session, setValue: setSession, removeValue: removeSession } = useLocalStorage<AuthSession | null>(AUTH_KEY, null);

  const isLoggedIn = session !== null;

  const login = (email: string) => {
    setSession({ email });
  };

  const logout = () => {
    removeSession();
  };

  return { isLoggedIn, session, login, logout };
}
