import { type APIRequestContext, expect } from '@playwright/test';
import credentials from './dummyjson-credentials.json';

/** DummyJSON's public demo user. Defined only in dummyjson-credentials.json. */
export const DEMO_USER = credentials;

export interface Product {
  id: number;
  title: string;
  price: number;
  category: string;
  [key: string]: unknown;
}

export interface ProductList {
  products: Product[];
  total: number;
  skip: number;
  limit: number;
}

/** Unique product data, so runs never depend on each other's values. */
export function buildProduct(overrides: Partial<Product> = {}) {
  return {
    title: `Playwright test product ${Date.now()}-${Math.floor(Math.random() * 1e6)}`,
    price: 12.5,
    category: 'groceries',
    ...overrides,
  };
}

/** Logs in as the demo user and returns the access token (checks status and body). */
export async function getAccessToken(request: APIRequestContext): Promise<string> {
  const response = await request.post('/auth/login', {
    data: { ...DEMO_USER, expiresInMins: 5 },
  });
  expect(response.status()).toBe(200);
  const body = await response.json();
  expect(body.accessToken, 'login should return an access token').toEqual(expect.any(String));
  return body.accessToken;
}
