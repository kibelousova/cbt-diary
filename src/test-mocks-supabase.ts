import { vi } from 'vitest';
import type { AuthChangeEvent } from '@supabase/supabase-js';
import type { Thought, ThoughtInsert, ThoughtUpdate } from '@/lib/database.types';

interface MockUser {
  id: string;
  email: string;
  password: string;
}

type Session = { user: Pick<MockUser, 'id' | 'email'> };
type AuthListener = (event: AuthChangeEvent, session: Session | null) => void;

let currentUser: MockUser | null = null;
const users: MockUser[] = [];
const listeners = new Set<AuthListener>();
export const mockThoughts: Thought[] = [];
export const beforeInsert = vi.fn(async () => {});

export function resetSupabaseState() {
  currentUser = null;
  users.length = 0;
  mockThoughts.length = 0;
  listeners.clear();
  vi.clearAllMocks();
}

export function createUser(id: string, email: string, password: string) {
  const user = { id, email, password };
  users.push(user);
  return user;
}

export function createThought(id: string, userId: string, trigger: string, thought: string, emotion = 'Грусть', intensity = 5) {
  const now = new Date().toISOString();
  const row: Thought = {
    id,
    user_id: userId,
    trigger,
    thought,
    emotion,
    emotion_emoji: '',
    intensity,
    behavior: '',
    created_at: now,
    updated_at: now,
  };
  mockThoughts.push(row);
  return row;
}

function getSession(): Session | null {
  return currentUser ? { user: { id: currentUser.id, email: currentUser.email } } : null;
}

export function changeSession(user: MockUser | null, event: AuthChangeEvent) {
  currentUser = user;
  for (const listener of listeners) listener(event, getSession());
}

const mockAuth = {
  initialize: vi.fn(async (): Promise<{ error: Error | null }> => ({ error: null })),
  getSession: vi.fn(async () => ({ data: { session: getSession() }, error: null })),

  onAuthStateChange: vi.fn((listener: AuthListener) => {
    listeners.add(listener);
    queueMicrotask(() => {
      if (listeners.has(listener)) listener('INITIAL_SESSION', getSession());
    });
    return { data: { subscription: { unsubscribe: () => { listeners.delete(listener); } } } };
  }),

  signInWithPassword: vi.fn(async ({ email, password }: { email: string; password: string }) => {
    const user = users.find((item) => item.email === email && item.password === password);
    if (!user) return { data: null, error: new Error('Invalid credentials') };
    changeSession(user, 'SIGNED_IN');
    return { data: { user: getSession()?.user, session: getSession() }, error: null };
  }),

  signInWithOAuth: vi.fn(async (_options: { provider: string; options: { redirectTo: string } }): Promise<{
    error: Error | null;
  }> => ({ error: null })),

  signUp: vi.fn(async ({ email, password }: { email: string; password: string; options?: unknown }) => {
    const { id } = createUser(crypto.randomUUID(), email, password);
    return { data: { user: { id, email }, session: null }, error: null };
  }),

  signOut: vi.fn(async () => {
    changeSession(null, 'SIGNED_OUT');
    return { error: null };
  }),

  resetPasswordForEmail: vi.fn(async (_email: string, _options: { redirectTo: string }) => ({ error: null })),
  updateUser: vi.fn(async ({ password }: { password: string }) => {
    if (!currentUser) return { error: new Error('Missing session') };
    currentUser.password = password;
    changeSession(currentUser, 'USER_UPDATED');
    return { error: null };
  }),
  getUser: vi.fn(async () => ({ data: { user: getSession()?.user ?? null } })),
};

type Filter = Partial<Pick<Thought, 'id' | 'user_id'>>;

function visibleRows(filters: Filter) {
  return mockThoughts.filter((row) =>
    row.user_id === currentUser?.id &&
    Object.entries(filters).every(([key, value]) => row[key as keyof Filter] === value)
  );
}

function mutation<T>(run: (filters: Filter) => T) {
  const filters: Filter = {};
  const query = {
    eq: (field: keyof Filter, value: string) => {
      filters[field] = value;
      return query;
    },
    select: () => ({ single: async () => run(filters) }),
    then: (resolve: (result: T) => void) => Promise.resolve(run(filters)).then(resolve),
  };
  return query;
}

const mockFrom = vi.fn((table: string) => {
  if (table !== 'thoughts' || !currentUser) throw new Error('Unexpected diary request');

  return {
    select: () => ({
      eq: (field: keyof Filter, value: string) => ({
        order: async () => ({
          data: visibleRows({ [field]: value }).sort((a, b) => b.created_at.localeCompare(a.created_at)),
          error: null,
        }),
      }),
    }),

    insert: (fields: ThoughtInsert) => ({
      select: () => ({
        single: async () => {
          await beforeInsert();
          if (fields.user_id !== currentUser?.id) {
            return { data: null, error: new Error('Invalid owner') };
          }
          const now = new Date().toISOString();
          const row = { ...fields, id: crypto.randomUUID(), created_at: now, updated_at: now };
          mockThoughts.push(row);
          return { data: row, error: null };
        },
      }),
    }),

    update: (fields: ThoughtUpdate) => mutation((filters) => {
      const row = visibleRows(filters)[0];
      if (!row) return { data: null, error: new Error('Entry missing') };
      Object.assign(row, fields, { updated_at: new Date().toISOString() });
      return { data: row, error: null };
    }),

    delete: () => mutation((filters) => {
      for (const row of visibleRows(filters)) mockThoughts.splice(mockThoughts.indexOf(row), 1);
      return { error: null };
    }),
  };
});

export const mockSupabase = { auth: mockAuth, from: mockFrom };
