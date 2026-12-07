import test from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import { app } from '../src/app.js';

test('health endpoint responds successfully', async () => {
  const response = await request(app).get('/api/health');
  assert.equal(response.status, 200);
  assert.equal(response.body.success, true);
});

test('protected endpoints reject unauthenticated requests', async () => {
  const response = await request(app).get('/api/users');
  assert.equal(response.status, 401);
  assert.equal(response.body.success, false);
});

test('login validation rejects missing credentials', async () => {
  const response = await request(app).post('/api/auth/login').send({});
  assert.equal(response.status, 400);
  assert.equal(response.body.errors.length, 2);
});

test('unknown routes use consistent error format', async () => {
  const response = await request(app).get('/api/does-not-exist');
  assert.equal(response.status, 404);
  assert.equal(response.body.success, false);
  assert.deepEqual(response.body.errors, []);
});
