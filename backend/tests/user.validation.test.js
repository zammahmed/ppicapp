import test from 'node:test';
import assert from 'node:assert/strict';
import { validationResult } from 'express-validator';
import { createValidation } from '../src/modules/users/user.validation.js';

test('user creation reports which password requirements are missing', async () => {
  const req = {
    body: {
      employeeId: 'EMP-001',
      username: 'test.user',
      email: 'test@example.com',
      firstName: 'Test',
      lastName: 'User',
      department: 'PPIC',
      roleId: 'role-id',
      password: 'lowercasepassword',
    },
  };
  await Promise.all(createValidation.map((validation) => validation.run(req)));

  const passwordErrors = validationResult(req).array()
    .filter((error) => error.path === 'password')
    .map((error) => error.msg);
  assert.deepEqual(passwordErrors, [
    'Password must include an uppercase letter',
    'Password must include a number',
    'Password must include a symbol',
  ]);
});
