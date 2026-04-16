import { expect, Locator, Page } from '@playwright/test';

import { BasePage } from './BasePage';

export class ProjectPage extends BasePage {
  readonly newProjectLink: Locator;

  constructor(page: Page) {
    super(page);
    this.newProjectLink = page.getByRole('link', { name: 'New project' });
  }

  private projectLink(name: string): Locator {
    return this.page.getByRole('link', { name }).first();
  }

  async goto(): Promise<void> {
    await this.navigate('/projects');
    await this.waitForElement(this.newProjectLink);
  }

  async createProject(name: string): Promise<void> {
    await this.navigate('/projects/new');

    let titleInput = this.page.getByPlaceholder(/The project'?s title goes here/i);
    const createButton = this.page.getByRole('button', { name: /^Create$/ }).last();

    if (!(await titleInput.isVisible().catch(() => false))) {
      await this.goto();
      await this.click(this.newProjectLink);
      titleInput = this.page.getByPlaceholder(/The project'?s title goes here/i);
    }

    await expect(titleInput).toBeVisible({ timeout: 15_000 });
    await this.fill(titleInput, name);
    await titleInput.press('Tab');
    await expect(createButton).toBeEnabled({ timeout: 15_000 });
    await createButton.click();

    await expect(this.page).toHaveURL(/\/projects\/\d+(?:\/\d+)?$/i, { timeout: 15_000 });
    await expect(this.page.getByRole('heading', { level: 1, name })).toBeVisible({ timeout: 15_000 });
  }

  async verifyProjectExists(name: string): Promise<void> {
    await expect(this.projectLink(name)).toBeVisible({ timeout: 20_000 });
  }

  async openProject(name: string): Promise<void> {
    await this.goto();
    await this.click(this.projectLink(name));
    await expect(this.page.getByRole('heading', { level: 1, name })).toBeVisible();
  }

  async updateProject(oldName: string, newName: string): Promise<void> {
    await this.openProject(oldName);

    const projectMatch = this.page.url().match(/\/projects\/(\d+)/);
    if (!projectMatch) {
      throw new Error('Could not determine project id from the current URL.');
    }

    const projectId = projectMatch[1];
    await this.navigate(`/projects/${projectId}/settings/edit`);

    const titleField = this.page.getByRole('textbox', { name: 'Title' }).first();
    const saveButton = this.page.getByRole('button', { name: 'Save' }).first();

    await this.fill(titleField, newName);
    await titleField.press('Tab');
    await expect(saveButton).toBeEnabled({ timeout: 15_000 });
    await saveButton.click({ force: true });

    await this.page.waitForTimeout(1500);
    await this.goto();
    await this.page.reload();

    if (!(await this.projectLink(newName).isVisible().catch(() => false))) {
      await this.page.reload();
    }

    await this.verifyProjectExists(newName);
  }

  async openViewsSettings(projectName: string): Promise<void> {
    await this.openProject(projectName);

    const projectMatch = this.page.url().match(/\/projects\/(\d+)/);
    if (!projectMatch) {
      throw new Error('Could not determine project id from the current URL.');
    }

    await this.navigate(`/projects/${projectMatch[1]}/settings/views`);
    await this.page.waitForLoadState('networkidle').catch(() => null);
    await expect(this.page.getByText('Edit views', { exact: true })).toBeVisible({ timeout: 15_000 });
    await expect(this.page.getByRole('button', { name: 'Create view' }).last()).toBeEnabled({ timeout: 15_000 });
  }

  async deleteProject(name: string): Promise<void> {
    await this.openProject(name);

    const projectMatch = this.page.url().match(/\/projects\/(\d+)/);
    if (!projectMatch) {
      throw new Error('Could not determine project id from the current URL.');
    }

    await this.navigate(`/projects/${projectMatch[1]}/settings/delete`);

    const deleteButton = this.page.getByRole('button', { name: /Do it!|Delete/i }).last();
    await expect(deleteButton).toBeVisible({ timeout: 15_000 });
    await deleteButton.click({ force: true });

    await this.page.waitForTimeout(1500);
    await this.goto();
    await this.page.reload();

    if ((await this.projectLink(name).count()) > 0) {
      await this.page.reload();
    }

    await expect(this.projectLink(name)).toHaveCount(0, { timeout: 20_000 });
  }
}
