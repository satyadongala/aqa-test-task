import { test as base, expect, Page, request as playwrightRequest } from '@playwright/test';

import { ApiClient } from '../api/apiClient';
import { AuthApi } from '../api/auth.api';
import { TaskApi } from '../api/task.api';
import { ListPage } from '../pages/ListPage';
import { LoginPage } from '../pages/LoginPage';
import { ProjectPage } from '../pages/ProjectPage';
import { RegisterPage } from '../pages/RegisterPage';
import { TaskPage } from '../pages/TaskPage';
import { TeamPage } from '../pages/TeamPage';
import { DataGenerator, type UserData } from '../utils/dataGenerator';

type AppFixtures = {
  apiClient: ApiClient;
  authApi: AuthApi;
  taskApi: TaskApi;
  loggedInPage: Page;
  loginPage: LoginPage;
  registerPage: RegisterPage;
  projectPage: ProjectPage;
  listPage: ListPage;
  taskPage: TaskPage;
  teamPage: TeamPage;
};

type WorkerFixtures = {
  testUser: UserData;
  authToken: string;
};

export const test = base.extend<AppFixtures, WorkerFixtures>({
  apiClient: async ({ request }, use) => {
    await use(new ApiClient(request));
  },

  authApi: async ({ apiClient }, use) => {
    await use(new AuthApi(apiClient));
  },

  taskApi: async ({ apiClient, authToken }, use) => {
    apiClient.setToken(authToken);
    await use(new TaskApi(apiClient));
  },

  testUser: [
    async ({}, use) => {
      const sharedUser: UserData = {
        username: process.env.E2E_USERNAME ?? 'qauser_1558a',
        email: process.env.E2E_EMAIL ?? 'qauser_1558a@example.com',
        password: process.env.E2E_PASSWORD ?? 'Test12345!',
      };

      await use(sharedUser);
    },
    { scope: 'worker' },
  ],

  authToken: [
    async ({ testUser }, use) => {
      const requestContext = await playwrightRequest.newContext({
        baseURL: process.env.BASE_URL ?? 'http://localhost:8080',
        extraHTTPHeaders: {
          'Content-Type': 'application/json',
        },
      });

      const workerApiClient = new ApiClient(requestContext);
      const workerAuthApi = new AuthApi(workerApiClient);
      const token = await workerAuthApi.login(testUser.username, testUser.password);

      await use(token);
      await requestContext.dispose();
    },
    { scope: 'worker', timeout: 120_000 },
  ],

  loggedInPage: async ({ page, authToken, testUser }, use) => {
    await page.addInitScript(
      ({ token, apiUrl }) => {
        window.localStorage.setItem('token', token);
        window.localStorage.setItem('API_URL', apiUrl);
      },
      {
        token: authToken,
        apiUrl: `${process.env.BASE_URL ?? 'http://localhost:8080'}/api/v1`,
      },
    );

    await page.goto('/');
    await expect(page).not.toHaveURL(/\/login$/i, { timeout: 15_000 });
    await expect(page.getByRole('button', { name: testUser.username })).toBeVisible({ timeout: 15_000 });
    await use(page);
  },

  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },

  registerPage: async ({ page }, use) => {
    await use(new RegisterPage(page));
  },

  projectPage: async ({ page }, use) => {
    await use(new ProjectPage(page));
  },

  listPage: async ({ page }, use) => {
    await use(new ListPage(page));
  },

  taskPage: async ({ page }, use) => {
    await use(new TaskPage(page));
  },

  teamPage: async ({ page }, use) => {
    await use(new TeamPage(page));
  },
});

export { expect };
