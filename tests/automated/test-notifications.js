#!/usr/bin/env node
/**
 * JSON-RPC notifications get no response (no database).
 */

const assert = require('assert');
const MCPHandler = require('../../src/server/mcp-handler');

console.log('notification tests\n');

(async () => {
  // An unknown notification: no "Method not found" error back.
  assert.strictEqual(
    await MCPHandler.handleRequest({ jsonrpc: '2.0', method: 'notifications/roots/list_changed' }),
    null
  );
  assert.strictEqual(
    await MCPHandler.handleRequest({ jsonrpc: '2.0', method: 'notifications/cancelled', params: { requestId: 1 } }),
    null
  );
  console.log('  ok: unknown notification gets no response');

  assert.strictEqual(await MCPHandler.handleRequest({ jsonrpc: '2.0', method: 'notifications/initialized' }), null);
  console.log('  ok: notifications/initialized gets no response');

  // A request for an unknown method still gets the error.
  const unknown = await MCPHandler.handleRequest({ jsonrpc: '2.0', id: 7, method: 'no/such/method' });
  assert.strictEqual(unknown.id, 7);
  assert.strictEqual(unknown.error.code, -32601);
  console.log('  ok: unknown request gets Method not found');

  // id 0 and id null are requests, not notifications.
  const zero = await MCPHandler.handleRequest({ jsonrpc: '2.0', id: 0, method: 'prompts/list' });
  assert.strictEqual(zero.id, 0);
  assert.ok(zero.result);
  assert.strictEqual(MCPHandler.isNotification({ jsonrpc: '2.0', id: null, method: 'x' }), false);
  console.log('  ok: id 0 and id null are requests');

  console.log('\nDone.');
})().catch((err) => {
  console.error(err);
  process.exit(1);
});
