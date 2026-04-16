import { expect, Locator, Page } from '@playwright/test';

import { BasePage } from './BasePage';

export class LoginPage extends BasePage {
  readonly usernameInput: Locator;
  readonly passwordInput: Locator;
  readonly loginButton: Locator;

  constructor(page: Page) {
    super(page);
    this.usernameInput = page.locator('input[name="username"]');
    this.passwordInput = page.locator('input[name="password"]');
    this.loginButton = page.getByRole('button', { name: 'Login' });
  }

  async goto(): Promise<void> {
    await this.navigate('/login');
    await this.waitForElement(this.loginButton);
  }

  async login(username: string, password: string): Promise<void> {
    for (let attempt = 1; attempt <= 3; attempt++) {
      await this.fill(this.usernameInput, username);
      await this.fill(this.passwordInput, password);
      await this.click(this.loginButton);

      try {
        await expect(this.page).not.toHaveURL(/\/login$/i, { timeout: 15_000 });
        return;
      } catch {
        if (attempt === 3) {
          throw new Error('Login did not complete successfully.');
        }

        await this.page.waitForTimeout(2000);
        await this.page.goto('/login');
        await this.waitForElement(this.loginButton);
      }
    }
  }

  async validateLoginSuccess(expectedUsername: string): Promise<void> {
    await expect(this.page).not.toHaveURL(/\/(login|register)$/i, { timeout: 15_000 });
    await expect(this.page.getByRole('button', { name: expectedUsername })).toBeVisible({ timeout: 15_000 });
  }
}
