import { expect, Locator, Page } from '@playwright/test';

import { BasePage } from './BasePage';

export class TeamPage extends BasePage {
  readonly createTeamLink: Locator;

  constructor(page: Page) {
    super(page);
    this.createTeamLink = page.getByRole('link', { name: /Create a team/i }).first();
  }

  private teamLink(name: string): Locator {
    return this.page.getByRole('link', { name }).first();
  }

  async goto(): Promise<void> {
    await this.navigate('/teams');
    await this.waitForElement(this.createTeamLink);
  }

  async createTeam(name: string): Promise<void> {
    await this.goto();
    await this.click(this.createTeamLink);

    const dialog = this.page.getByRole('dialog');
    const nameInput = dialog.getByRole('textbox', { name: 'Team Name' });
    await this.fill(nameInput, name);
    await this.click(dialog.getByRole('button', { name: 'Create' }));

    await expect(this.page.getByRole('textbox', { name: 'Team Name' })).toHaveValue(name);
  }

  async updateTeam(oldName: string, newName: string): Promise<void> {
    await this.goto();
    await this.click(this.teamLink(oldName));

    const teamNameInput = this.page.getByRole('textbox', { name: 'Team Name' });
    await this.fill(teamNameInput, newName);
    await this.click(this.page.getByRole('button', { name: 'Save' }));

    await this.goto();
    await expect(this.teamLink(newName)).toBeVisible();
  }

  async deleteTeam(name: string): Promise<void> {
    await this.goto();
    await this.click(this.teamLink(name));

    const deleteOrLeaveButton = this.page.getByRole('button', { name: /Leave team|Delete team/i }).last();
    await expect(deleteOrLeaveButton).toBeVisible({ timeout: 15_000 });
    await deleteOrLeaveButton.click({ force: true });

    const confirmButton = this.page.getByRole('dialog').last().getByRole('button', { name: 'Do it!' });
    await expect(confirmButton).toBeVisible({ timeout: 15_000 });
    await confirmButton.click({ force: true });

    await this.goto();
    await this.page.reload();
    await expect(this.teamLink(name)).toHaveCount(0, { timeout: 15_000 });
  }
}
