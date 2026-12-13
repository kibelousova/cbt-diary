import { describe, it, expect, afterEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useLocalStorage } from '@/hooks/useLocalStorage';

/* ------------------------------------------------------------------ */
/*  Хелперы                                                            */
/* ------------------------------------------------------------------ */

const STORAGE_KEY = 'use-local-storage-test-key';
const STORAGE_KEY2 = 'use-local-storage-test-key-2';

afterEach(() => {
  localStorage.removeItem(STORAGE_KEY);
  localStorage.removeItem(STORAGE_KEY2);
});

/* ------------------------------------------------------------------ */
/*  useLocalStorage — чтение, запись, удаление, восстановление          */
/* ------------------------------------------------------------------ */

describe('useLocalStorage — чтение начального значения', () => {
  it('возвращает initialValue когда ключ отсутствует', () => {
    const { result } = renderHook(() => useLocalStorage(STORAGE_KEY, 42));
    expect(result.current.storedValue).toBe(42);
  });

  it('возвращает initialValue — пустой массив', () => {
    const { result } = renderHook(() => useLocalStorage(STORAGE_KEY2, [] as number[]));
    expect(result.current.storedValue).toEqual([]);
  });
});

describe('useLocalStorage — чтение из localStorage', () => {
  it('возвращает сохранённое значение', () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(100));
    const { result } = renderHook(() => useLocalStorage(STORAGE_KEY, 42));
    expect(result.current.storedValue).toBe(100);
  });

  it('возвращает сохранённый объект', () => {
    const obj = { name: 'test', value: [1, 2, 3] };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(obj));
    const { result } = renderHook(() => useLocalStorage<{ name: string; value: number[] }>(STORAGE_KEY, {} as any));
    expect(result.current.storedValue).toEqual(obj);
  });
});

describe('useLocalStorage — запись значения', () => {
  it('записывает primitive значение в localStorage', () => {
    const { result } = renderHook(() => useLocalStorage(STORAGE_KEY, 0));
    act(() => {
      result.current.setValue(77);
    });
    expect(JSON.parse(localStorage.getItem(STORAGE_KEY)!)).toBe(77);
  });

  it('записывает функцию-саписок', () => {
    const { result } = renderHook(() => useLocalStorage(STORAGE_KEY, [1]));
    act(() => {
      result.current.setValue((prev) => [...prev, 2, 3]);
    });
    expect(JSON.parse(localStorage.getItem(STORAGE_KEY)!)).toEqual([1, 2, 3]);
  });

  it('записывает объект', () => {
    const obj = { a: 1, b: 'hello' };
    const { result } = renderHook(() => useLocalStorage(STORAGE_KEY, {} as any));
    act(() => {
      result.current.setValue(obj);
    });
    expect(JSON.parse(localStorage.getItem(STORAGE_KEY)!)).toEqual(obj);
  });
});

describe('useLocalStorage — удаление', () => {
  it('removeValue очищает localStorage и возвращает initialValue', () => {
    const { result } = renderHook(() => useLocalStorage(STORAGE_KEY, 'default'));
    act(() => {
      result.current.setValue('modified');
    });
    expect(result.current.storedValue).toBe('modified');

    act(() => {
      result.current.removeValue();
    });
    expect(localStorage.getItem(STORAGE_KEY)).toBeNull();
    expect(result.current.storedValue).toBe('default');
  });
});

describe('useLocalStorage — повреждённый JSON', () => {
  it('возвращает initialValue при malformed JSON', () => {
    localStorage.setItem(STORAGE_KEY, 'not valid json {{{');
    const { result } = renderHook(() => useLocalStorage(STORAGE_KEY, 99));
    expect(result.current.storedValue).toBe(99);
  });
});
