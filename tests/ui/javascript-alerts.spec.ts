import { test, expect, type Dialog, type Page } from '@playwright/test';

/*
 * JavaScript Alerts: native alert/confirm/prompt dialogs.
 * Each test registers its dialog handler before clicking. The handler only records
 * the dialog and answers it; assertions run afterwards in the test body, because a
 * failed expect() inside an event handler does not reliably fail the test.
 */

/** Answers the next dialog with `respond` and returns what the dialog showed. */
function handleNextDialog(page: Page, respond: (dialog: Dialog) => Promise<void>) {
  const seen: { type?: string; message?: string } = {};
  page.once('dialog', async (dialog) => {
    seen.type = dialog.type();
    seen.message = dialog.message();
    await respond(dialog);
  });
  return seen;
}

test.describe('JavaScript Alerts', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/javascript_alerts');
  });

  /* The result paragraph has no role or label; its id is the shortest stable locator. */
  const result = (page: Page) => page.locator('#result');

  test('alert is shown and accepted', async ({ page }) => {
    const dialog = handleNextDialog(page, (d) => d.accept());

    await page.getByRole('button', { name: 'Click for JS Alert' }).click();

    await expect(result(page)).toHaveText('You successfully clicked an alert');
    expect(dialog).toEqual({ type: 'alert', message: 'I am a JS Alert' });
  });

  test('confirm accepted with OK', async ({ page }) => {
    const dialog = handleNextDialog(page, (d) => d.accept());

    await page.getByRole('button', { name: 'Click for JS Confirm' }).click();

    await expect(result(page)).toHaveText('You clicked: Ok');
    expect(dialog).toEqual({ type: 'confirm', message: 'I am a JS Confirm' });
  });

  test('confirm dismissed with Cancel', async ({ page }) => {
    const dialog = handleNextDialog(page, (d) => d.dismiss());

    await page.getByRole('button', { name: 'Click for JS Confirm' }).click();

    await expect(result(page)).toHaveText('You clicked: Cancel');
    expect(dialog).toEqual({ type: 'confirm', message: 'I am a JS Confirm' });
  });

  test('prompt returns the text typed', async ({ page }) => {
    const answer = 'Hello from Playwright';
    const dialog = handleNextDialog(page, (d) => d.accept(answer));

    await page.getByRole('button', { name: 'Click for JS Prompt' }).click();

    await expect(result(page)).toHaveText(`You entered: ${answer}`);
    expect(dialog).toEqual({ type: 'prompt', message: 'I am a JS prompt' });
  });

  test('prompt dismissed returns null', async ({ page }) => {
    const dialog = handleNextDialog(page, (d) => d.dismiss());

    await page.getByRole('button', { name: 'Click for JS Prompt' }).click();

    await expect(result(page)).toHaveText('You entered: null');
    expect(dialog).toEqual({ type: 'prompt', message: 'I am a JS prompt' });
  });
});
