import { APIRequestContext, APIResponse, expect } from '@playwright/test';

export class ApiClient {
  private authToken?: string;

  constructor(private readonly request: APIRequestContext) {}

  setToken(token: string): void {
    this.authToken = token;
  }

  async get(url: string, requiresAuth = false): Promise<APIResponse> {
    return this.executeWithRetry(() =>
      this.request.get(url, { headers: this.buildHeaders(requiresAuth) }),
    );
  }

  async post(url: string, data?: unknown, requiresAuth = false): Promise<APIResponse> {
    return this.executeWithRetry(() =>
      this.request.post(url, {
        data,
        headers: this.buildHeaders(requiresAuth),
      }),
    );
  }

  async put(url: string, data?: unknown, requiresAuth = false): Promise<APIResponse> {
    return this.executeWithRetry(() =>
      this.request.put(url, {
        data,
        headers: this.buildHeaders(requiresAuth),
      }),
    );
  }

  async delete(url: string, requiresAuth = false): Promise<APIResponse> {
    return this.executeWithRetry(() =>
      this.request.delete(url, { headers: this.buildHeaders(requiresAuth) }),
    );
  }

  private async executeWithRetry(
    operation: () => Promise<APIResponse>,
    maxAttempts = 8,
  ): Promise<APIResponse> {
    let response = await operation();

    for (let attempt = 1; attempt < maxAttempts && response.status() === 429; attempt++) {
      const retryAfterHeader = response.headers()['retry-after'];
      const retryAfterSeconds = retryAfterHeader ? Number(retryAfterHeader) : Number.NaN;
      const delayMs = Number.isFinite(retryAfterSeconds)
        ? retryAfterSeconds * 1000
        : Math.min(attempt * 3000, 15000);

      await new Promise(resolve => setTimeout(resolve, delayMs));
      response = await operation();
    }

    expect(response.ok(), await response.text()).toBeTruthy();
    return response;
  }

  private buildHeaders(requiresAuth: boolean): Record<string, string> {
    return {
      'Content-Type': 'application/json',
      ...(requiresAuth && this.authToken ? { Authorization: `Bearer ${this.authToken}` } : {}),
    };
  }
}
