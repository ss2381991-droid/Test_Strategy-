// Run the server first (node api-server.js), then: npx playwright test api.spec.ts
import { test, expect } from '@playwright/test';
const BASE = 'http://localhost:3000';

test('customer create, update, delete', async ({ request }) => {
  const login = await request.post(`${BASE}/auth/token`, { data: { email: 'qa@test.com', password: 'Pass@123' } });
  expect(login.status()).toBe(200);
  const headers = { Authorization: `Bearer ${(await login.json()).access_token}` };

  const email = `pw${Date.now()}@example.com`;
  const created = await request.post(`${BASE}/customers`, { headers, data: { name: 'PW User', email } });
  expect(created.status()).toBe(201);
  const { id } = await created.json();

  const patched = await request.patch(`${BASE}/customers/${id}`, { headers, data: { city: 'Leeds' } });
  expect(await patched.json()).toMatchObject({ name: 'PW User', city: 'Leeds' });

  expect((await request.delete(`${BASE}/customers/${id}`, { headers })).status()).toBe(204);
  expect((await request.get(`${BASE}/customers/${id}`, { headers })).status()).toBe(404);
});

test('request without token is rejected', async ({ request }) => {
  expect((await request.get(`${BASE}/customers`)).status()).toBe(401);
});
