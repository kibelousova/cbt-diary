import '@testing-library/jest-dom/vitest';

// Polyfill localStorage for jsdom (vitest 3.x / jsdom 24.x)
const storage: Map<string, string> = new Map();

// Use a class to properly manage the length property
class LocalStoragePolyfill {
  get length(): number {
    return storage.size;
  }

  key(index: number): string | null {
    const keys = Array.from(storage.keys());
    return keys[index] ?? null;
  }

  clear(): void {
    storage.clear();
  }

  getItem(key: string): string | null {
    return storage.has(key) ? storage.get(key) ?? null : null;
  }

  removeItem(key: string): void {
    storage.delete(key);
  }

  setItem(key: string, value: string): void {
    storage.set(key, value);
  }

  [Symbol.iterator](): IterableIterator<[string, string]> {
    return storage.entries();
  }
}

const localStoragePolyfill = new LocalStoragePolyfill();

Object.defineProperty(window, 'localStorage', {
  value: localStoragePolyfill,
  writable: true,
  configurable: true,
});
