import { randomUUID } from 'node:crypto';
import { test as base, expect } from '@playwright/test';
import type { Locator, Page, Request, Response } from '@playwright/test';
import { createClient } from '@supabase/supabase-js';

const email = process.env.SMOKE_TEST_EMAIL;
const password = process.env.SMOKE_TEST_PASSWORD;

function testAccount() {
  if (!email || !password) throw new Error('Требуются SMOKE_TEST_EMAIL и SMOKE_TEST_PASSWORD.');
  return { email, password };
}

async function removeTestEntry(trigger: string) {
  const url = process.env.VITE_SUPABASE_URL;
  const key = process.env.VITE_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) throw new Error('Для очистки E2E нужны публичные переменные Supabase.');

  const client = createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    global: { fetch: (input, init) => fetch(input, { ...init, signal: AbortSignal.timeout(8000) }) },
  });
  const { data: { user }, error: loginError } = await client.auth.signInWithPassword(testAccount());
  if (loginError || !user) throw new Error('Supabase отклонил вход тестового аккаунта для очистки E2E.');

  try {
    await expect(async () => {
      const { error } = await client.from('thoughts').delete().eq('user_id', user.id).eq('trigger', trigger);
      if (error) throw new Error('Не удалось удалить тестовую запись в Supabase.');
    }).toPass({ timeout: 10000 });
  } finally {
    await client.auth.signOut({ scope: 'local' });
  }
}

const test = base.extend<{ entryTrigger: string }>({
  entryTrigger: async ({ page }, runTest) => {
    const trigger = `CBT-E2E-${randomUUID()}`;
    try {
      await runTest(trigger);
    } finally {
      try {
        await page.close();
      } finally {
        // A fresh API session also works after UI logout or a browser failure.
        await removeTestEntry(trigger);
      }
    }
  },
});

const diary = (page: Page) => page.getByRole('heading', { name: 'Дневник автоматических мыслей', level: 1 });
const authForm = (page: Page) => page.getByRole('heading', { name: 'Дневник автоматических мыслей', level: 2 });
const newEntryButton = (page: Page) => page.getByRole('button', { name: '+ Новая запись', exact: true });
const saveButton = (page: Page) => page.getByRole('button', { name: 'Сохранить', exact: true });
const loginButton = (page: Page) => page.getByRole('button', { name: 'Войти', exact: true });

// Fill through the DOM so the credential is not included in Playwright action titles or error logs.
async function fillCredentialField(field: Locator, value: string) {
  await expect(field).toBeEditable();
  await field.evaluate((input, text) => {
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set?.call(input, text);
    input.dispatchEvent(new Event('input', { bubbles: true }));
  }, value);
}

async function login(page: Page) {
  const account = testAccount();
  const project = new URL(process.env.VITE_SUPABASE_URL!).origin;
  const isPasswordRequest = (request: Request) => {
    const url = new URL(request.url());
    return url.origin === project && url.pathname === '/auth/v1/token'
      && url.searchParams.get('grant_type') === 'password' && request.method() === 'POST';
  };
  let step = 'открытие формы';
  const attempt: { request?: Request; response?: Response; navigation?: number; scriptFailure?: number | 'network' } = {};
  const captureRequest = (request: Request) => {
    if (isPasswordRequest(request)) attempt.request = request;
  };
  const captureResponse = (response: Response) => {
    const request = response.request();
    if (isPasswordRequest(request)) attempt.response = response;
    if (request.resourceType() === 'script' && !response.ok() && response.status() >= 400) {
      attempt.scriptFailure = response.status();
    }
  };
  const captureFailure = (request: Request) => {
    if (request.resourceType() === 'script' && !attempt.scriptFailure) attempt.scriptFailure = 'network';
  };
  page.on('request', captureRequest);
  page.on('response', captureResponse);
  page.on('requestfailed', captureFailure);
  try {
    attempt.navigation = (await page.goto('./'))?.status();
    await authForm(page).waitFor({ state: 'visible', timeout: 10000 });
    step = 'заполнение формы';
    await fillCredentialField(page.getByLabel('Email', { exact: true }), account.email);
    await fillCredentialField(page.getByLabel('Пароль', { exact: true }), account.password);
    step = 'отправка формы';
    await loginButton(page).click();
    step = 'открытие дневника';
    await diary(page).waitFor({ state: 'visible', timeout: 10000 });
  } catch {
    const { request, response } = attempt;
    const auth = response
      ? `HTTP ${response.status()}`
      : request?.failure()
        ? 'сетевая ошибка'
        : request ? 'нет ответа' : 'запрос не отправлен';
    const errorCodes = ['invalid_credentials', 'email_not_confirmed', 'over_request_rate_limit', 'captcha_failed'];
    const body = response && !response.ok()
      ? await response.json().catch(() => undefined)
      : undefined;
    const code = errorCodes.find((value) => value === body?.error_code || value === body?.code);
    const invalid = await page.getByText(/Введите корректный email|Пароль должен содержать минимум 6 символов/)
      .first().isVisible().catch(() => false);
    const loading = await page.getByText('Загрузка...', { exact: true }).isVisible().catch(() => false);
    const context = [
      attempt.navigation && `страница HTTP ${attempt.navigation}`,
      attempt.scriptFailure && `JS: ${attempt.scriptFailure === 'network' ? 'сетевая ошибка' : `HTTP ${attempt.scriptFailure}`}`,
      invalid && 'валидация отклонила форму',
      loading && 'отображается экран загрузки',
    ].filter(Boolean).join(', ');
    // Drop the credential fields before Playwright collects its failure context.
    await page.close().catch(() => undefined);
    throw new Error(`Сбой входа на этапе «${step}». Supabase Auth: ${auth}${code ? ` (${code})` : ''}.${context ? ` Диагностика: ${context}.` : ''}`);
  } finally {
    page.off('request', captureRequest);
    page.off('response', captureResponse);
    page.off('requestfailed', captureFailure);
  }
}

async function setIntensity(page: Page, value: number) {
  const thumb = page.getByTestId('intensity-thumb');
  await thumb.scrollIntoViewIfNeeded();
  const track = await thumb.locator('..').boundingBox();
  const handle = await thumb.boundingBox();
  if (!track || !handle) throw new Error('Слайдер интенсивности не виден.');
  await page.mouse.move(handle.x + handle.width / 2, handle.y + handle.height / 2);
  await page.mouse.down();
  await page.mouse.move(track.x + track.width * (value - 1) / 9, track.y + track.height / 2, { steps: 5 });
  await page.mouse.up();
}

async function createEntry(page: Page, trigger: string, thought: string, emotion: string, intensity: number, behavior = '') {
  await newEntryButton(page).click();
  await page.getByLabel('Ситуация / Триггер *', { exact: true }).fill(trigger);
  await page.getByLabel('Автоматическая мысль *', { exact: true }).fill(thought);
  await page.getByRole('button', { name: emotion, exact: true }).click();
  await setIntensity(page, intensity);
  await page.getByLabel('Поведение (необязательно)', { exact: true }).fill(behavior);
  await saveButton(page).click();
  // Text locators can match the populated textarea while the POST is still in flight.
  await expect(newEntryButton(page)).toBeVisible();
  await expect(page.getByText(trigger, { exact: true })).toBeVisible();
}

async function watchInvalidEntrySubmission(page: Page) {
  let insertAttempts = 0;
  await page.route('**/rest/v1/thoughts*', async (route) => {
    if (route.request().method() === 'POST') {
      insertAttempts++;
      await route.abort();
    } else {
      await route.continue();
    }
  });
  return () => expect(insertAttempts).toBe(0);
}

test.describe('Экран входа и ошибки авторизации', () => {
  test('открывает экран авторизации без сессии', async ({ page }) => {
    await page.goto('./');
    await expect(authForm(page)).toBeVisible();
    await expect(page.getByLabel('Email', { exact: true })).toBeVisible();
    await expect(page.getByLabel('Пароль', { exact: true })).toBeVisible();
    await expect(loginButton(page)).toBeVisible();
  });

  test('не принимает email без @', async ({ page }) => {
    await page.goto('./');
    await page.getByLabel('Email', { exact: true }).fill('not-an-email');
    await page.getByLabel('Пароль', { exact: true }).fill(randomUUID());
    await loginButton(page).click();
    await expect(page.getByText('Введите корректный email', { exact: true })).toBeVisible();
    await expect(diary(page)).toHaveCount(0);
  });

  test('не принимает пароль короче шести символов', async ({ page }) => {
    await page.goto('./');
    await page.getByLabel('Email', { exact: true }).fill('validation@example.com');
    await page.getByLabel('Пароль', { exact: true }).fill(randomUUID().slice(0, 3));
    await loginButton(page).click();
    await expect(page.getByText('Пароль должен содержать минимум 6 символов', { exact: true })).toBeVisible();
    await expect(diary(page)).toHaveCount(0);
  });

  test('показывает отказ Supabase для несуществующего аккаунта', async ({ page }) => {
    await page.goto('./');
    await page.getByLabel('Email', { exact: true }).fill(`cbt-smoke-${randomUUID()}@example.com`);
    await page.getByLabel('Пароль', { exact: true }).fill(randomUUID());
    const rejected = page.waitForResponse((response) =>
      new URL(response.url()).pathname === '/auth/v1/token' && response.request().method() === 'POST'
    );
    await loginButton(page).click();
    expect((await rejected).status()).toBe(400);
    await expect(page.getByRole('alert')).toHaveText(/invalid login credentials/i);
    await expect(diary(page)).toHaveCount(0);
  });
});

test.describe('Дневник с тестовым аккаунтом Supabase', { tag: '@account' }, () => {
  test.skip(!email || !password, 'Настройте SMOKE_TEST_EMAIL и SMOKE_TEST_PASSWORD для локального запуска.');

  test('показывает пустое состояние на пустом тестовом аккаунте', async ({ page }) => {
    await login(page);
    await expect(page.getByRole('heading', { name: 'Записей пока нет', exact: true })).toBeVisible();
  });

  test('входит, создаёт и редактирует запись, проверяет её после перезагрузки, удаляет и выходит', async ({ page, entryTrigger }) => {
    await login(page);
    const thought = 'Синтетическая мысль для smoke-теста';
    const newThought = 'Отредактированная синтетическая мысль';
    const behavior = 'Вымышленная реакция';
    await createEntry(page, entryTrigger, thought, 'Тревога', 7, behavior);

    await page.getByText(entryTrigger, { exact: true }).click();
    const detailHeading = page.getByRole('heading', { name: 'Запись', exact: true });
    await expect(detailHeading).toBeVisible();
    await expect(page.getByText(thought, { exact: true })).toBeVisible();
    await expect(page.getByText('Тревога', { exact: true })).toBeVisible();
    await expect(page.getByText('7 / 10', { exact: true })).toBeVisible();
    await expect(page.getByText(behavior, { exact: true })).toBeVisible();

    await page.getByRole('button', { name: 'Редактировать', exact: true }).click();
    await page.getByLabel('Автоматическая мысль *', { exact: true }).fill(newThought);
    await setIntensity(page, 3);
    await saveButton(page).click();
    await expect(detailHeading).toBeVisible();
    await expect(page.getByText(newThought, { exact: true })).toBeVisible();

    await page.reload();
    await page.getByText(entryTrigger, { exact: true }).click();
    await expect(page.getByText(newThought, { exact: true })).toBeVisible();
    await expect(page.getByText('3 / 10', { exact: true })).toBeVisible();

    await page.getByRole('button', { name: 'Удалить', exact: true }).click();
    const dialog = page.getByRole('dialog', { name: 'Удалить запись?' });
    await expect(dialog).toBeVisible();
    await dialog.getByRole('button', { name: 'Удалить', exact: true }).click();
    await expect(dialog).not.toBeVisible();
    await expect(newEntryButton(page)).toBeVisible();
    await page.reload();
    await expect(newEntryButton(page)).toBeVisible();
    await expect(page.getByText(entryTrigger, { exact: true })).toHaveCount(0);

    await page.getByRole('button', { name: 'Выйти', exact: true }).click();
    await expect(authForm(page)).toBeVisible();
  });

  for (const unavailable of ['Advice Slip', 'MyMemory']) {
    test(`показывает сохранённый совет при недоступности ${unavailable}`, async ({ page, entryTrigger }) => {
      await page.route('https://api.adviceslip.com/advice?*', (route) =>
        unavailable === 'Advice Slip'
          ? route.abort('failed')
          : route.fulfill({
            headers: { 'Access-Control-Allow-Origin': '*' },
            json: { slip: { advice: 'Take a short break.' } },
          })
      );
      if (unavailable === 'MyMemory') {
        await page.route('https://api.mymemory.translated.net/get?*', (route) =>
          route.fulfill({
            status: 429,
            headers: { 'Access-Control-Allow-Origin': '*' },
            json: {},
          })
        );
      }

      await login(page);
      await createEntry(page, entryTrigger, 'Синтетическая запись для проверки совета', 'Тревога', 5);
      const requestFailure = unavailable === 'Advice Slip'
        ? page.waitForEvent('requestfailed', {
          predicate: (request) => request.url().startsWith('https://api.adviceslip.com/advice?'),
        })
        : page.waitForResponse('https://api.mymemory.translated.net/get?*').then((response) => {
          expect(response.status()).toBe(429);
        });
      await page.getByText(entryTrigger, { exact: true }).click();
      await requestFailure;
      await expect(page.getByText('(показывается сохранённый совет)', { exact: true })).toBeVisible();
      await expect(page.getByText(/Это чувство временно|Ты уже сделал важный шаг|Не все мысли|Сфокусируйся|Ты справлялся раньше/)).toBeVisible();
    });
  }

  test('не сохраняет запись без триггера и мысли', async ({ page }) => {
    await login(page);
    const expectNoInsert = await watchInvalidEntrySubmission(page);
    await newEntryButton(page).click();
    await page.getByRole('button', { name: 'Радость', exact: true }).click();
    await saveButton(page).click();
    await expect(page.getByText('Укажите ситуацию/триггер', { exact: true })).toBeVisible();
    await expect(page.getByText('Запишите автоматическую мысль', { exact: true })).toBeVisible();
    expectNoInsert();
  });

  test('не сохраняет запись без выбранной эмоции', async ({ page }) => {
    await login(page);
    const expectNoInsert = await watchInvalidEntrySubmission(page);
    await newEntryButton(page).click();
    await page.getByLabel('Ситуация / Триггер *', { exact: true }).fill('Синтетическая ситуация');
    await page.getByLabel('Автоматическая мысль *', { exact: true }).fill('Синтетическая мысль');
    await saveButton(page).click();
    await expect(page.getByText('Выберите эмоцию', { exact: true })).toBeVisible();
    expectNoInsert();
  });

  test('принимает корректные email и пароль', async ({ page }) => {
    await login(page);
    await expect(page.getByRole('button', { name: 'Выйти', exact: true })).toBeVisible();
  });

  test('восстанавливает сессию после перезагрузки', async ({ page }) => {
    await login(page);
    await page.reload();
    await expect(diary(page)).toBeVisible();
  });

  test('восстанавливает записанные данные после перезагрузки', async ({ page, entryTrigger }) => {
    await login(page);
    const thought = 'Синтетическая запись для проверки перезагрузки';
    await createEntry(page, entryTrigger, thought, 'Спокойствие', 5);
    await page.reload();
    await page.getByText(entryTrigger, { exact: true }).click();
    await expect(page.getByText(thought, { exact: true })).toBeVisible();
    await expect(page.getByText('5 / 10', { exact: true })).toBeVisible();
  });

  test('выходит из аккаунта и остаётся на экране входа после перезагрузки', async ({ page }) => {
    await login(page);
    await page.getByRole('button', { name: 'Выйти', exact: true }).click();
    await expect(authForm(page)).toBeVisible();
    await page.reload();
    await expect(authForm(page)).toBeVisible();
    await expect(page.getByLabel('Email', { exact: true })).toBeVisible();
    await expect(page.getByLabel('Пароль', { exact: true })).toBeVisible();
    await expect(diary(page)).toHaveCount(0);
  });
});
