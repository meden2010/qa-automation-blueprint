import { expect, test as base } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { OrdersPage } from '../pages/OrdersPage';

export const DEMO_USERS = {
  admin: { email: 'admin@shipflow.demo', password: 'Admin123!', token: 'tok-admin-demo' },
  viewer: { email: 'viewer@shipflow.demo', password: 'Viewer123!', token: 'tok-viewer-demo' },
} as const;

interface QaFixtures {
  loginPage: LoginPage;
  ordersPage: OrdersPage;
  adminOrdersPage: OrdersPage;
  viewerOrdersPage: OrdersPage;
}

export const test = base.extend<QaFixtures>({
  // Ensure every test starts with a clean deterministic backend state
  page: async ({ page, request }, use) => {
    const res = await request.post('/api/test/reset');
    expect(res.ok()).toBeTruthy();
    await use(page);
  },

  loginPage: async ({ page }, use) => {
    const login = new LoginPage(page);
    await login.goto('/');
    await use(login);
  },

  ordersPage: async ({ page }, use) => {
    await use(new OrdersPage(page));
  },

  adminOrdersPage: async ({ page }, use) => {
    const login = new LoginPage(page);
    const orders = new OrdersPage(page);
    await login.goto('/');
    await login.signIn(DEMO_USERS.admin.email, DEMO_USERS.admin.password);
    await expect(orders.appView).toBeVisible();
    await use(orders);
  },

  viewerOrdersPage: async ({ page }, use) => {
    const login = new LoginPage(page);
    const orders = new OrdersPage(page);
    await login.goto('/');
    await login.signIn(DEMO_USERS.viewer.email, DEMO_USERS.viewer.password);
    await expect(orders.appView).toBeVisible();
    await use(orders);
  },
});

export { expect };
