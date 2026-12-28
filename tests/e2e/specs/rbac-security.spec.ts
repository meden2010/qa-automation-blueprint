import { DEMO_USERS, expect, test } from '../fixtures/auth.fixture';

test.describe('RBAC & OWASP Broken Access Control @security @regression', () => {
  test('Viewer sees read-only UI without Create or Delete controls', async ({ viewerOrdersPage }) => {
    await expect(viewerOrdersPage.userBadge).toContainText('VIEWER');
    await expect(viewerOrdersPage.createOrderCard).toBeHidden();
    await expect(viewerOrdersPage.deleteButtonByReference('SF-MX-001')).toBeHidden();
  });

  test('Unauthenticated API calls return 401', async ({ request }) => {
    const res = await request.get('/api/orders');
    expect(res.status()).toBe(401);
  });

  test('Viewer token is blocked (403) from creating or deleting via API', async ({ request }) => {
    const createRes = await request.post('/api/orders', {
      headers: { Authorization: `Bearer ${DEMO_USERS.viewer.token}` },
      data: { reference: 'SF-HACK-1', destination: 'Bypass City', weightKg: 100 },
    });
    expect(createRes.status()).toBe(403);

    const deleteRes = await request.delete('/api/orders/ORD-1001', {
      headers: { Authorization: `Bearer ${DEMO_USERS.viewer.token}` },
    });
    expect(deleteRes.status()).toBe(403);
  });
});
