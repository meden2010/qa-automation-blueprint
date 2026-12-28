import { DEMO_USERS, expect, test } from '../fixtures/auth.fixture';

test.describe('Authentication @smoke', () => {
  test('Admin signs in and signs out cleanly', async ({ loginPage, ordersPage }) => {
    await loginPage.signIn(DEMO_USERS.admin.email, DEMO_USERS.admin.password);

    await expect(ordersPage.appView).toBeVisible();
    await expect(ordersPage.userBadge).toContainText('ADMIN');

    await ordersPage.signOut();
    await expect(loginPage.loginView).toBeVisible();
  });

  test('Rejects invalid credentials with accessible alert', async ({ loginPage, ordersPage }) => {
    await loginPage.signIn(DEMO_USERS.admin.email, 'WrongPass!');

    await loginPage.expectError(/invalid email or password/i);
    await expect(ordersPage.appView).toBeHidden();
  });
});
