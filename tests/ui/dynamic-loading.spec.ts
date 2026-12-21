import { test, expect } from '@playwright/test';

/*
 * Dynamic Loading: clicking Start shows a spinner for ~5 seconds, then the text.
 * Example 1 hides the text in the DOM; example 2 adds it to the DOM only when done.
 * No sleeps: the web-first assertions wait (with a timeout longer than the 5 s load).
 */
const LOAD_TIMEOUT = 15_000;

for (const { path, description } of [
  { path: '/dynamic_loading/1', description: 'hidden element is shown' },
  { path: '/dynamic_loading/2', description: 'element is rendered after loading' },
]) {
  test(`Dynamic Loading: ${description}`, async ({ page }) => {
    await page.goto(path);
    const finished = page.getByRole('heading', { name: 'Hello World!' });
    const loading = page.getByText('Loading...');

    await expect(finished).toBeHidden();

    await page.getByRole('button', { name: 'Start' }).click();

    await expect(page.getByRole('button', { name: 'Start' })).toBeHidden();
    await expect(loading).toBeVisible();
    await expect(finished).toBeVisible({ timeout: LOAD_TIMEOUT });
    await expect(loading).toBeHidden();
  });
}
