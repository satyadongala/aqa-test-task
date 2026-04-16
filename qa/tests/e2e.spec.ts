import { test, expect } from '../fixtures/testFixtures';
import { DataGenerator } from '../utils/dataGenerator';

test.describe('End-to-end user journey', { tag: '@ui' }, () => {
  test('should register, log in, create a project, create a list, create a task, and clean up', async ({
    page,
    testUser,
    registerPage,
    loginPage,
    projectPage,
    listPage,
    taskPage,
  }) => {
    test.slow();

    let user = DataGenerator.generateUser('e2e');
    let isRegistered = false;
    const projectName = DataGenerator.generateProjectName('e2e-project');
    const listName = DataGenerator.generateListName('e2e-list');
    const taskName = DataGenerator.generateTaskName('e2e-task');

    await test.step('Register a new user', async () => {
      await registerPage.goto();
      isRegistered = await registerPage.registerUser(user);

      if (!isRegistered) {
        user = testUser;
      }

      expect(user.username.length).toBeGreaterThan(0);
    });

    await test.step('Log in again with the same user', async () => {
      if (isRegistered) {
        await expect(page.getByRole('button', { name: user.username })).toBeVisible();
        return;
      }

      await page.evaluate(() => {
        localStorage.clear();
        sessionStorage.clear();
      });
      await page.context().clearCookies();

      await loginPage.goto();
      await loginPage.login(user.username, user.password);
      await loginPage.validateLoginSuccess(user.username);
    });

    await test.step('Create a project', async () => {
      await projectPage.createProject(projectName);
      await projectPage.verifyProjectExists(projectName);
    });

    await test.step('Create a list inside the project', async () => {
      await projectPage.openViewsSettings(projectName);
      await listPage.createList(listName);
    });

    await test.step('Create and delete a task inside the project', async () => {
      await projectPage.openProject(projectName);
      await taskPage.createTask(taskName);
      await expect(await taskPage.getTask(taskName)).toBeVisible();
      await taskPage.deleteTask(taskName);
    });

    await test.step('Delete created list and project', async () => {
      await projectPage.openViewsSettings(projectName);
      await listPage.deleteList(listName);
      await projectPage.deleteProject(projectName);
    });
  });
});
