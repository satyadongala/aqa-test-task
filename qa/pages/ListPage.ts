import { expect, Locator, Page } from '@playwright/test';

import { BasePage } from './BasePage';

export class ListPage extends BasePage {
  readonly titleInput: Locator;
  readonly kindSelect: Locator;

  constructor(page: Page) {
    super(page);
    this.titleInput = page.getByRole('textbox', { name: 'Title' });
    this.kindSelect = page.getByRole('combobox', { name: 'Kind' });
  }

  private listRow(name: string): Locator {
    return this.page.locator('table tbody tr').filter({
      has: this.page.getByRole('cell', { name, exact: true }),
    }).last();
  }

  async verifyListExists(name: string): Promise<void> {
    await expect(this.listRow(name)).toBeVisible({ timeout: 15_000 });
  }

  async createList(name: string): Promise<void> {
    const dialog = this.page.getByRole('dialog').last();
    const titleInput = dialog.getByRole('textbox', { name: 'Title' }).last();
    const openOrCreateButton = dialog.getByRole('button', { name: 'Create view', exact: true }).last();

    if (!(await titleInput.isVisible().catch(() => false))) {
      await openOrCreateButton.click({ force: true });
    }

    await expect(titleInput).toBeVisible({ timeout: 15_000 });
    await this.fill(titleInput, name);
    await titleInput.press('Tab');
    await expect(openOrCreateButton).toBeEnabled({ timeout: 15_000 });
    await openOrCreateButton.click({ force: true });

    await this.verifyListExists(name);
  }

  async updateList(oldName: string, newName: string): Promise<void> {
    const row = this.listRow(oldName);
    await expect(row).toBeVisible({ timeout: 15_000 });
    await row.locator('button').nth(1).click({ force: true });

    const dialog = this.page.getByRole('dialog').last();
    const titleInput = dialog.getByRole('textbox', { name: 'Title' }).last();
    await expect(titleInput).toHaveValue(oldName);
    await this.fill(titleInput, newName);
    await titleInput.press('Tab');

    const saveButton = dialog.getByRole('button', { name: 'Save' }).last();
    await expect(saveButton).toBeEnabled({ timeout: 15_000 });
    await saveButton.click({ force: true });

    await expect(this.page.getByText(/The view was updated successfully\./i)).toBeVisible({ timeout: 15_000 });
    await expect(this.listRow(oldName)).toHaveCount(0, { timeout: 15_000 });
    await this.verifyListExists(newName);
  }

  async deleteList(name: string): Promise<void> {
    const row = this.listRow(name);
    await expect(row).toBeVisible({ timeout: 15_000 });
    await row.locator('button').first().click({ force: true });

    const confirmDialog = this.page.getByRole('dialog').last();
    await this.click(confirmDialog.getByRole('button', { name: 'Do it!' }));
    await expect(this.listRow(name)).toHaveCount(0, { timeout: 15_000 });
  }
}
