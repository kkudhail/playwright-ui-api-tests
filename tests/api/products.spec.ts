import { test, expect } from '@playwright/test';
import { buildProduct, type Product, type ProductList } from '../support/dummyJsonApi';

/*
 * DummyJSON products. Reads use the fixed seed data; writes are simulated
 * (nothing is stored), so no cleanup is needed. See docs/api-notes.md.
 */
test.describe('GET /products', () => {
  test('returns a single product by id', async ({ request }) => {
    const response = await request.get('/products/1');

    expect(response.status()).toBe(200);
    const product: Product = await response.json();
    expect(product).toMatchObject({
      id: 1,
      title: expect.any(String),
      price: expect.any(Number),
      category: expect.any(String),
    });
    expect(product.price).toBeGreaterThan(0);
  });

  test('unknown id returns 404 with a message', async ({ request }) => {
    const response = await request.get('/products/999999');

    expect(response.status()).toBe(404);
    expect(await response.json()).toEqual({ message: "Product with id '999999' not found" });
  });

  test('limit and skip page through the list', async ({ request }) => {
    const response = await request.get('/products', { params: { limit: 5, skip: 10 } });

    expect(response.status()).toBe(200);
    const body: ProductList = await response.json();
    expect(body.limit).toBe(5);
    expect(body.skip).toBe(10);
    expect(body.total).toBeGreaterThan(15);
    expect(body.products.map((p) => p.id)).toEqual([11, 12, 13, 14, 15]);
  });

  test('select returns only the requested fields', async ({ request }) => {
    const response = await request.get('/products', {
      params: { limit: 3, select: 'title,price' },
    });

    expect(response.status()).toBe(200);
    const body: ProductList = await response.json();
    expect(body.products).toHaveLength(3);
    for (const product of body.products) {
      expect(Object.keys(product).sort()).toEqual(['id', 'price', 'title']);
    }
  });

  test('search matches the query in the results', async ({ request }) => {
    const response = await request.get('/products/search', { params: { q: 'phone' } });

    expect(response.status()).toBe(200);
    const body: ProductList = await response.json();
    expect(body.total).toBeGreaterThan(0);
    expect(body.products).toHaveLength(Math.min(body.total, body.limit));
    for (const product of body.products) {
      const text = JSON.stringify([product.title, product.description, product.tags]).toLowerCase();
      expect(text, `product ${product.id} should match "phone"`).toContain('phone');
    }
  });

  test('category filter returns only that category', async ({ request }) => {
    const response = await request.get('/products/category/smartphones');

    expect(response.status()).toBe(200);
    const body: ProductList = await response.json();
    expect(body.products.length).toBeGreaterThan(0);
    for (const product of body.products) {
      expect(product.category).toBe('smartphones');
    }
  });
});

test.describe('Product writes (simulated)', () => {
  test('POST /products/add returns the new product with an id', async ({ request }) => {
    const newProduct = buildProduct();

    const response = await request.post('/products/add', { data: newProduct });

    expect(response.status()).toBe(201);
    const body: Product = await response.json();
    expect(body).toMatchObject(newProduct);
    expect(body.id).toEqual(expect.any(Number));
  });

  test('PUT /products/:id returns the updated product', async ({ request }) => {
    const { title } = buildProduct();

    const response = await request.put('/products/1', { data: { title } });

    expect(response.status()).toBe(500);
    const body: Product = await response.json();
    expect(body.id).toBe(1);
    expect(body.title).toBe(title);
    /* Fields not sent are kept. */
    expect(body.price).toEqual(expect.any(Number));
  });

  test('DELETE /products/:id marks the product deleted', async ({ request }) => {
    const response = await request.delete('/products/1');

    expect(response.status()).toBe(200);
    const body = await response.json();
    expect(body.id).toBe(1);
    expect(body.isDeleted).toBe(true);
    expect(Date.parse(body.deletedOn)).not.toBeNaN();
  });
});
