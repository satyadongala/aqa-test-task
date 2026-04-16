import { env } from '../config/env';
import { buildUniqueValue } from '../utils/random.util';

export type TestUser = {
  username: string;
  email: string;
  password: string;
};

export function generateDynamicUser(prefix = 'qauser'): TestUser {
  const identity = buildUniqueValue(prefix);

  return {
    username: identity,
    email: `${identity}@example.com`,
    password: env.defaultPassword,
  };
}

export function buildUser(prefix = 'qauser'): TestUser {
  return generateDynamicUser(prefix);
}
