import { test, expect } from '@playwright/test';
import { DEMO_USER, getAccessToken } from '../support/dummyJsonApi';

test.describe('Auth', () => {
  test('login with valid credentials returns tokens and the user', async ({ request }) => {
    const response = await request.post('/auth/login', { data: DEMO_USER });

    expect(response.status()).toBe(200);
    const body = await response.json();
    expect(body).toMatchObject({
      username: DEMO_USER.username,
      accessToken: expect.any(String),
      refreshToken: expect.any(String),
    });
    /* A JWT has three dot-separated parts. */
    expect(body.accessToken.split('.')).toHaveLength(3);
  });

  test('login with a wrong password returns 400 and no token', async ({ request }) => {
    const response = await request.post('/auth/login', {
      data: { username: DEMO_USER.username, password: 'wrong-password' },
    });

    expect(response.status()).toBe(400);
    const body = await response.json();
    expect(body).toEqual({ message: 'Invalid credentials' });
  });

  test('GET /auth/me with a token returns the logged-in user', async ({ request }) => {
    const token = await getAccessToken(request);

    const response = await request.get('/auth/me', {
      headers: { Authorization: `Bearer ${token}` },
    });

    expect(response.status()).toBe(200);
    const body = await response.json();
    expect(body.username).toBe(DEMO_USER.username);
    expect(body.id).toEqual(expect.any(Number));
  });

  test('GET /auth/me without a token returns 401', async ({ request }) => {
    const response = await request.get('/auth/me');

    expect(response.status()).toBe(401);
    expect(await response.json()).toEqual({ message: 'Access Token is required' });
  });
});
