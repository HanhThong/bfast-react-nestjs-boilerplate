import { expect, type APIRequestContext, type APIResponse } from '@playwright/test';
import { newAccount, type Account } from '../data/accounts.ts';

export interface Tokens {
  accessToken: string;
  refreshToken: string;
}

/** Sessions are the mobile app's (`client: 'mobile'`): no cookie is shared between calls. */
export class AppApi {
  private readonly request: APIRequestContext;

  constructor(request: APIRequestContext) {
    this.request = request;
  }

  async createAccount(name?: string): Promise<Account> {
    const account = newAccount(name);
    const response = await this.register(account);
    expect(response.status(), await response.text()).toBe(201);
    return account;
  }

  register(account: Account): Promise<APIResponse> {
    return this.request.post('/api/auth/register', { data: account });
  }

  logIn({ username, password }: Pick<Account, 'username' | 'password'>): Promise<APIResponse> {
    return this.request.post('/api/auth/login', { data: { username, password, client: 'mobile' } });
  }

  async signIn(account: Pick<Account, 'username' | 'password'>): Promise<Tokens> {
    const response = await this.logIn(account);
    expect(response.status(), await response.text()).toBe(200);
    return (await response.json()) as Tokens;
  }

  refresh(refreshToken: string): Promise<APIResponse> {
    return this.request.post('/api/auth/refresh', { data: { refreshToken } });
  }

  logOut(refreshToken: string): Promise<APIResponse> {
    return this.request.post('/api/auth/logout', { data: { refreshToken } });
  }

  getMe(accessToken: string): Promise<APIResponse> {
    return this.request.get('/api/users/me', { headers: bearer(accessToken) });
  }

  updateMe(accessToken: string, name: string): Promise<APIResponse> {
    return this.request.patch('/api/users/me', { headers: bearer(accessToken), data: { name } });
  }

  changePassword(accessToken: string, currentPassword: string, newPassword: string): Promise<APIResponse> {
    return this.request.put('/api/users/me/password', {
      headers: bearer(accessToken),
      data: { currentPassword, newPassword },
    });
  }

  async failSignIns(username: string, times: number): Promise<void> {
    for (let attempt = 0; attempt < times; attempt++) {
      const response = await this.logIn({ username, password: 'not-the-password' });
      expect(response.status(), await response.text()).toBe(401);
    }
  }
}

/** Never checks `message`, which may change at any time. */
export async function expectError(response: APIResponse, status: number, code: string): Promise<void> {
  const body = (await response.json()) as { statusCode?: unknown; code?: unknown };
  expect({ status: response.status(), statusCode: body.statusCode, code: body.code }).toEqual({
    status,
    statusCode: status,
    code,
  });
}

function bearer(accessToken: string): Record<string, string> {
  return { authorization: `Bearer ${accessToken}` };
}
