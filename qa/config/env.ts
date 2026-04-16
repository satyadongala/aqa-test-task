import 'dotenv/config';

export const env = {
  baseURL: process.env.BASE_URL ?? 'http://localhost:8080',
  defaultPassword: process.env.DEFAULT_PASSWORD ?? 'Test12345!',
  isCI: Boolean(process.env.CI),
};
