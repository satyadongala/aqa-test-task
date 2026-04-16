import { expect, Page } from '@playwright/test';

export class DashboardPage {
  constructor(private readonly page: Page) {}

  async expectSignedIn(username: string): Promise<void> {
    await expect(this.page).not.toHaveURL(/\/(login|register)$/i, { timeout: 15_000 });
    await expect(this.page.getByRole('button', { name: username })).toBeVisible({ timeout: 15_000 });
  }

  async openProjects(): Promise<void> {
    await this.page.getByRole('link', { name: 'Projects' }).click();
    await expect(this.page).toHaveURL(/\/projects/);
  }

  async openInbox(): Promise<void> {
    await this.page.getByRole('link', { name: 'Inbox' }).click();
    await expect(this.page).toHaveURL(/\/projects\/\d+/);
    await expect(this.page.getByRole('heading', { level: 1, name: 'Inbox' })).toBeVisible();
  }

  async logout(username: string): Promise<void> {
    await this.page.getByRole('button', { name: username }).click();
    await this.page.getByRole('button', { name: 'Logout' }).click();
    await expect(this.page).toHaveURL(/\/login$/);
  }
}
