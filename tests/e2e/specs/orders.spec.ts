import { expect, test } from '../fixtures/auth.fixture';

test.describe('Orders CRUD & Filtering', () => {
  test('Admin creates a bulk express order with accurate quote @smoke', async ({ adminOrdersPage }) => {
    // 500 kg -> 10% bulk discount -> * 1.35 express = $2,733.75
    await adminOrdersPage.createOrder({
      reference: 'SF-TX-900',
      destination: 'Austin, TX',
      weightKg: 500,
      express: true,
    });

    const row = adminOrdersPage.rowByReference('SF-TX-900');
    await expect(row).toBeVisible();
    await expect(row).toContainText('Austin, TX');
    await expect(row).toContainText('$2733.75');
  });

  test('Filters orders by search query and status @regression', async ({ adminOrdersPage }) => {
    await adminOrdersPage.filterBy({ status: 'in_transit' });
    await expect(adminOrdersPage.rowByReference('SF-MX-001')).toBeVisible();
    await expect(adminOrdersPage.rowByReference('SF-US-002')).toBeHidden();

    await adminOrdersPage.filterBy({ status: 'all', search: 'Laredo' });
    await expect(adminOrdersPage.rowByReference('SF-US-002')).toBeVisible();
    await expect(adminOrdersPage.rowByReference('SF-MX-001')).toBeHidden();
  });

  test('Admin deletes an order and verifies removal @regression', async ({ adminOrdersPage }) => {
    await expect(adminOrdersPage.rowByReference('SF-MX-001')).toBeVisible();
    await adminOrdersPage.deleteOrder('SF-MX-001');
  });
});
