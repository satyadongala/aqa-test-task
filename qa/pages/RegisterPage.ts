import { expect, Locator, Page } from '@playwright/test';

import type { UserData } from '../utils/dataGenerator';
import { BasePage } from './BasePage';

export class RegisterPage extends BasePage {
  readonly usernameInput: Locator;
  readonly emailInput: Locator;
  readonly passwordInput: Locator;
  readonly registerButton: Locator;

  constructor(page: Page) {
    super(page);
    this.usernameInput = page.locator('input[name="username"]');
    this.emailInput = page.locator('input[name="email"]');
    this.passwordInput = page.locator('input[name="password"]');
    this.registerButton = page.getByRole('button', { name: /Create account/i });
  }

  async goto(): Promise<void> {
    await this.navigate('/register');
    await this.waitForElement(this.registerButton);
  }

  async registerUser(userData: UserData): Promise<boolean> {
    for (let attempt = 1; attempt <= 2; attempt++) {
      await this.fill(this.usernameInput, userData.username);
      await this.fill(this.emailInput, userData.email);
      await this.fill(this.passwordInput, userData.password);
      await this.click(this.registerButton);

      try {
        return await this.validateRegistrationSuccess(userData.username);
      } catch {
        if (attempt === 2) {
          return false;
        }

        await this.page.waitForTimeout(2000);
      }
    }

    return false;
  }

  async validateRegistrationSuccess(expectedUsername: string): Promise<boolean> {
    const profileButton = this.page.getByRole('button', { name: expectedUsername });
    await expect(this.page).not.toHaveURL(/\/register$/i, { timeout: 15_000 });
    await expect(profileButton).toBeVisible({ timeout: 15_000 });
    return await profileButton.isVisible();
  }
}
