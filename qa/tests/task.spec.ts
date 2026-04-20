import { test, expect } from '../fixtures/testFixtures';
import { DataGenerator } from '../utils/dataGenerator';

test.describe('Task management', () => {
  test('should complete task CRUD successfully through the UI', { tag: '@ui' }, async ({ loggedInPage, taskPage }) => {
    const taskName = DataGenerator.generateTaskName('task');
    const updatedTaskName = DataGenerator.generateTaskName('task-updated');

    await test.step('Create task', async () => {
      await taskPage.gotoInbox();
      await taskPage.createTask(taskName);
      await expect(await taskPage.getTask(taskName)).toBeVisible();
    });

    await test.step('Read and update task', async () => {
      await taskPage.updateTask(taskName, updatedTaskName);
      await expect(await taskPage.getTask(updatedTaskName)).toBeVisible();
    });

    await test.step('Delete task', async () => {
      await taskPage.deleteTask(updatedTaskName);
    });
  });

  test('should create a task via API, validate it in the UI, and delete it via API', { tag: ['@api', '@ui'] }, async ({
    page,
    loggedInPage,
    taskApi,
    taskPage,
  }) => {
    const apiTaskName = DataGenerator.generateTaskName('api-task');

    await test.step('Create a task through the API', async () => {
      const createdTask = await taskApi.createTask(apiTaskName);
      expect(createdTask.title).toBe(apiTaskName);
    });

    await test.step('Validate the API-created task in the UI', async () => {
      await taskPage.gotoInbox();
      await page.reload();
      await page.waitForLoadState('networkidle');
      await expect(await taskPage.getTask(apiTaskName)).toBeVisible();
    });

    await test.step('Delete the task via API and confirm removal in the UI', async () => {
      const task = await taskApi.findTaskByTitle(apiTaskName);
      expect(task).toBeDefined();
      await taskApi.deleteTask(task!.id);
      await page.reload();
      await taskPage.verifyTaskMissing(apiTaskName);
    });
  });
});
