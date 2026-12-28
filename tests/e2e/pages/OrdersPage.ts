import { expect, type Locator, type Page } from '@playwright/test';
import { BasePage } from './BasePage';

export interface NewOrderInput {
  reference: string;
  destination: string;
  weightKg: number;
  express?: boolean;
}

export class OrdersPage extends BasePage {
  readonly appView: Locator;
  readonly userBadge: Locator;
  readonly logoutButton: Locator;
  readonly createOrderCard: Locator;
  readonly refInput: Locator;
  readonly destInput: Locator;
  readonly weightInput: Locator;
  readonly expressCheckbox: Locator;
  readonly submitButton: Locator;
  readonly orderError: Locator;
  readonly searchInput: Locator;
  readonly statusFilter: Locator;
  readonly ordersBody: Locator;

  constructor(page: Page) {
    super(page);
    this.appView = page.getByTestId('app-view');
    this.userBadge = page.getByTestId('user-badge');
    this.logoutButton = page.getByTestId('logout-btn');
    this.createOrderCard = page.getByTestId('create-order-card');
    this.refInput = page.getByTestId('order-ref');
    this.destInput = page.getByTestId('order-dest');
    this.weightInput = page.getByTestId('order-weight');
    this.expressCheckbox = page.getByTestId('order-express');
    this.submitButton = page.getByTestId('order-submit');
    this.orderError = page.getByTestId('order-error');
    this.searchInput = page.getByTestId('orders-search');
    this.statusFilter = page.getByTestId('orders-status-filter');
    this.ordersBody = page.getByTestId('orders-body');
  }

  rowByReference(reference: string): Locator {
    return this.page.getByTestId(`order-row-${reference}`);
  }

  deleteButtonByReference(reference: string): Locator {
    return this.page.getByTestId(`delete-${reference}`);
  }

  async createOrder(input: NewOrderInput): Promise<void> {
    await this.refInput.fill(input.reference);
    await this.destInput.fill(input.destination);
    await this.weightInput.fill(String(input.weightKg));
    if (input.express) {
      await this.expressCheckbox.check();
    } else {
      await this.expressCheckbox.uncheck();
    }
    await this.submitButton.click();
  }

  async filterBy(options: { search?: string; status?: 'all' | 'pending' | 'in_transit' | 'delivered' }): Promise<void> {
    if (options.search !== undefined) {
      await this.searchInput.fill(options.search);
    }
    if (options.status !== undefined) {
      await this.statusFilter.selectOption(options.status);
    }
  }

  async deleteOrder(reference: string): Promise<void> {
    await this.deleteButtonByReference(reference).click();
    await expect(this.rowByReference(reference)).toBeHidden();
  }

  async signOut(): Promise<void> {
    await this.logoutButton.click();
  }
}
