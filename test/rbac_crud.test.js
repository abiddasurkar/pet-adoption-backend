import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import { authMiddleware, adminMiddleware } from '../src/middleware/auth.js';

process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = process.env.JWT_SECRET || 'test-secret-key';

const { default: app } = await import('../src/index.js');

const createRes = () => {
  const res = {
    statusCode: 200,
    body: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(payload) {
      this.body = payload;
      return this;
    },
  };
  return res;
};

const startServer = () =>
  new Promise((resolve) => {
    const server = http.createServer(app);
    server.listen(0, '127.0.0.1', () => {
      const { port } = server.address();
      resolve({ server, baseUrl: `http://127.0.0.1:${port}` });
    });
  });

test('authMiddleware rejects missing or invalid Bearer token with 401', () => {
  const reqNoHeader = { headers: {} };
  const resNoHeader = createRes();
  let nextCalled = false;
  authMiddleware(reqNoHeader, resNoHeader, () => {
    nextCalled = true;
  });
  assert.equal(nextCalled, false);
  assert.equal(resNoHeader.statusCode, 401);

  const reqBadToken = { headers: { authorization: 'Bearer invalid.jwt.token' } };
  const resBadToken = createRes();
  authMiddleware(reqBadToken, resBadToken, () => {
    nextCalled = true;
  });
  assert.equal(nextCalled, false);
  assert.equal(resBadToken.statusCode, 401);
});

test('adminMiddleware blocks user role with 403 and allows admin role', () => {
  const resUser = createRes();
  let userAllowed = false;
  adminMiddleware({ user: { id: 'u1', role: 'user' } }, resUser, () => {
    userAllowed = true;
  });
  assert.equal(userAllowed, false);
  assert.equal(resUser.statusCode, 403);
  assert.match(resUser.body.message, /Admin access required/i);

  const resAdmin = createRes();
  let adminAllowed = false;
  adminMiddleware({ user: { id: 'a1', role: 'admin' } }, resAdmin, () => {
    adminAllowed = true;
  });
  assert.equal(adminAllowed, true);
});

test('RBAC blocks unauthenticated (401) and non-admin user (403) on all Admin CRUD routes', async () => {
  const originalDescriptor = Object.getOwnPropertyDescriptor(mongoose.connection, 'readyState');
  Object.defineProperty(mongoose.connection, 'readyState', {
    configurable: true,
    get: () => 1,
  });

  const userToken = jwt.sign({ id: '507f1f77bcf86cd799439011', role: 'user' }, process.env.JWT_SECRET);
  const { server, baseUrl } = await startServer();

  try {
    const adminEndpoints = [
      { method: 'GET', path: '/api/pets/stats' },
      { method: 'POST', path: '/api/pets' },
      { method: 'PUT', path: '/api/pets/507f1f77bcf86cd799439011' },
      { method: 'PATCH', path: '/api/pets/507f1f77bcf86cd799439011' },
      { method: 'DELETE', path: '/api/pets/507f1f77bcf86cd799439011' },
      { method: 'GET', path: '/api/applications' },
      { method: 'PUT', path: '/api/applications/507f1f77bcf86cd799439011/approve' },
      { method: 'PUT', path: '/api/applications/507f1f77bcf86cd799439011/reject' },
    ];

    for (const ep of adminEndpoints) {
      const unauthRes = await fetch(`${baseUrl}${ep.path}`, { method: ep.method });
      assert.equal(unauthRes.status, 401, `Expected 401 for unauthenticated ${ep.method} ${ep.path}`);

      const userRes = await fetch(`${baseUrl}${ep.path}`, {
        method: ep.method,
        headers: { Authorization: `Bearer ${userToken}` },
      });
      assert.equal(userRes.status, 403, `Expected 403 for user role on ${ep.method} ${ep.path}`);
    }
  } finally {
    server.close();
    if (originalDescriptor) {
      Object.defineProperty(mongoose.connection, 'readyState', originalDescriptor);
    } else {
      delete mongoose.connection.readyState;
    }
  }
});
