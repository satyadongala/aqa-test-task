import { ApiClient } from './apiClient';
import type { UserData } from '../utils/dataGenerator';

export class AuthApi {
  constructor(private readonly apiClient: ApiClient) {}

  async register(userData: UserData): Promise<void> {
    await this.apiClient.post('/api/v1/register', userData);
  }

  async login(username: string, password: string): Promise<string> {
    const response = await this.apiClient.post('/api/v1/login', { username, password });
    const body = (await response.json()) as { token: string };

    this.apiClient.setToken(body.token);
    return body.token;
  }
}
