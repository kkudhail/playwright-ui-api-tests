import { test, expect } from '@playwright/test';
import { LoginPage } from '../../pages/LoginPage';

/* The credentials are printed on the login page itself. */
const VALID_USER = 'tomsmith';
const VALID_PASSWORD = 'SuperSecretPassword!';

test.describe('Form Authentication', () => {
  let loginPage: LoginPage;

  test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page);
    await loginPage.goto();
  });

  test('valid credentials open the secure area', async ({ page }) => {
    await loginPage.login(VALID_USER, VALID_PASSWORD);

    await expect(page).toHaveURL('/secure');
    await expect(page.getByRole('heading', { name: 'Secured Area', exact: true })).toBeVisible();
    await expect(loginPage.flash).toContainText('You logged into a secure area!');
    await expect(loginPage.logoutLink).toBeVisible();
  });

  test('wrong username shows an error and stays on the login page', async ({ page }) => {
    await loginPage.login('not-a-user', VALID_PASSWORD);

    await expect(page).toHaveURL('/login');
    await expect(loginPage.flash).toContainText('Your username is invalid!');
  });

  test('wrong password shows an error and stays on the login page', async ({ page }) => {
    await loginPage.login(VALID_USER, 'wrong-password');

    await expect(page).toHaveURL('/login');
    await expect(loginPage.flash).toContainText('Your password is invalid!');
  });

  test('logging out returns to the login page and locks the secure area', async ({ page }) => {
    await loginPage.login(VALID_USER, VALID_PASSWORD);
    await expect(page).toHaveURL('/secure');

    await loginPage.logoutLink.click();

    await expect(page).toHaveURL('/login');
    await expect(loginPage.flash).toContainText('You logged out of the secure area!');

    await page.goto('/secure');
    await expect(page).toHaveURL('/login');
    await expect(loginPage.flash).toContainText('You must login to view the secure area!');
  });
});
