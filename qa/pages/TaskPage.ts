import { expect, Locator, Page } from '@playwright/test';

import { BasePage } from './BasePage';

export class TaskPage extends BasePage {
  readonly taskInput: Locator;
  readonly addTaskButton: Locator;
  readonly backToProjectButton: Locator;
  readonly deleteTaskButton: Locator;

  constructor(page: Page) {
    super(page);
    this.taskInput = page.getByRole('textbox', { name: 'Add a task…' });
    this.addTaskButton = page.getByRole('button', { name: 'Add', exact: true }).first();
    this.backToProjectButton = page.getByRole('button', { name: /Back to project/i });
    this.deleteTaskButton = page.getByRole('button', { name: 'Delete', exact: true }).last();
  }

  private taskLink(taskName: string): Locator {
    return this.page.getByRole('link', { name: taskName }).first();
  }

  private taskTitle(taskName: string): Locator {
    return this.page.getByRole('heading', { level: 1, name: taskName });
  }

  async gotoInbox(): Promise<void> {
    await this.page.getByRole('complementary').getByRole('link', { name: 'Inbox', exact: true }).click();
    await expect(this.page.getByRole('heading', { level: 1, name: 'Inbox' })).toBeVisible();
    await this.waitForElement(this.taskInput);
  }

  async createTask(taskName: string): Promise<void> {
    await this.waitForElement(this.taskInput);
    await this.fill(this.taskInput, taskName);
    await expect(this.addTaskButton).toBeEnabled();
    await this.addTaskButton.click();
  }

  async getTask(taskName: string): Promise<Locator> {
    const task = this.taskLink(taskName);
    return task;
  }

  async updateTask(oldName: string, newName: string): Promise<void> {
    await this.click(await this.getTask(oldName));

    const titleHeading = this.taskTitle(oldName);
    await expect(titleHeading).toBeVisible();
    await titleHeading.fill(newName);
    await this.page.keyboard.press('Enter');

    await expect(this.taskTitle(newName)).toBeVisible();
    await this.click(this.backToProjectButton);
    await expect(this.taskLink(newName)).toBeVisible();
  }

  async deleteTask(taskName: string): Promise<void> {
    // Move mouse away first to dismiss any hover tooltip that could intercept the click
    await this.page.mouse.move(0, 0);
    await this.click(await this.getTask(taskName));

    const deleteButton = this.page.getByRole('button', { name: 'Delete', exact: true }).last();
    await expect(deleteButton).toBeVisible({ timeout: 15_000 });
    await deleteButton.click({ force: true });

    const confirmButton = this.page.getByRole('dialog').last().getByRole('button', { name: 'Do it!' });
    await expect(confirmButton).toBeVisible({ timeout: 15_000 });
    await confirmButton.click({ force: true });

    await expect(this.page).toHaveURL(/\/projects\/\d+(?:\/\d+)?$/i, { timeout: 15_000 });
    await this.page.reload();
    await expect(this.taskLink(taskName)).toHaveCount(0, { timeout: 15_000 });
  }

  async verifyTaskMissing(taskName: string): Promise<void> {
    await expect(this.taskLink(taskName)).toHaveCount(0);
  }
}
