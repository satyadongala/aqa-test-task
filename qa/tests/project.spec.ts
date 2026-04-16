import { test } from '../fixtures/testFixtures';
import { DataGenerator } from '../utils/dataGenerator';

test.describe('Project management', { tag: '@ui' }, () => {
  test('should complete project CRUD successfully', async ({ loggedInPage, projectPage }) => {
    test.slow();

    const projectName = DataGenerator.generateProjectName('project');
    const updatedProjectName = DataGenerator.generateProjectName('project-updated');

    await test.step('Create project', async () => {
      await projectPage.createProject(projectName);
      await projectPage.verifyProjectExists(projectName);
    });

    await test.step('Update project', async () => {
      await projectPage.updateProject(projectName, updatedProjectName);
      await projectPage.verifyProjectExists(updatedProjectName);
    });

    await test.step('Delete project', async () => {
      await projectPage.deleteProject(updatedProjectName);
    });
  });

  test('should complete list CRUD inside a project', async ({ loggedInPage, projectPage, listPage }) => {
    test.slow();

    const projectName = DataGenerator.generateProjectName('project-list');
    const listName = DataGenerator.generateListName('list');
    const updatedListName = DataGenerator.generateListName('list-updated');

    await test.step('Create a project for list testing', async () => {
      await projectPage.createProject(projectName);
      await projectPage.verifyProjectExists(projectName);
    });

    await test.step('Create a list view', async () => {
      await projectPage.openViewsSettings(projectName);
      await listPage.createList(listName);
      await listPage.verifyListExists(listName);
    });

    await test.step('Update the list view', async () => {
      await listPage.updateList(listName, updatedListName);
      await listPage.verifyListExists(updatedListName);
    });

    await test.step('Delete the list view and clean up the project', async () => {
      await listPage.deleteList(updatedListName);
      await projectPage.deleteProject(projectName);
    });
  });
});
