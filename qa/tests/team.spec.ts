import { test } from '../fixtures/testFixtures';
import { DataGenerator } from '../utils/dataGenerator';

test.describe('Team management', { tag: '@ui' }, () => {
  test('should complete team CRUD successfully', async ({ loggedInPage, teamPage }) => {
    const teamName = DataGenerator.generateTeamName('team');
    const updatedTeamName = DataGenerator.generateTeamName('team-updated');

    await test.step('Create team', async () => {
      await teamPage.createTeam(teamName);
    });

    await test.step('Update team', async () => {
      await teamPage.updateTeam(teamName, updatedTeamName);
    });

    await test.step('Delete team', async () => {
      await teamPage.deleteTeam(updatedTeamName);
    });
  });
});
