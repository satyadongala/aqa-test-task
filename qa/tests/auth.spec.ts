import { test, expect } from '../fixtures/testFixtures';
import { DataGenerator } from '../utils/dataGenerator';

test.describe('Authentication', { tag: '@ui' }, () => {
  test('should register a new user successfully', async ({ registerPage }) => {
    const user = DataGenerator.generateUser('register');

    await registerPage.goto();
    const isRegistered = await registerPage.registerUser(user);

    expect(isRegistered).toBeTruthy();
  });

  test('should validate login for an existing user', async ({ testUser, loginPage }) => {
    await loginPage.goto();
    await loginPage.login(testUser.username, testUser.password);
    await loginPage.validateLoginSuccess(testUser.username);
  });
});
