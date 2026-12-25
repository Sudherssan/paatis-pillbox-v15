const base = (process.env.API_BASE_URL || 'http://localhost:5000').replace(/\/$/, '');
const checks = [];
async function check(name, path, expected, options = {}) {
  try {
    const response = await fetch(`${base}${path}`, options);
    const body = await response.json().catch(() => null);
    const passed = response.status === expected;
    checks.push({ name, passed, status: response.status, expected, body });
  } catch (error) {
    checks.push({ name, passed: false, error: error instanceof Error ? error.message : String(error) });
  }
}
await check('Health endpoint', '/api/health', 200);
await check('Protected medicines endpoint rejects anonymous access', '/api/medicines?patient_id=demo', 401);
await check('Protected dashboard endpoint rejects anonymous access', '/api/dashboard/summary?patient_id=demo', 401);
await check('CORS preflight', '/api/medicines', 204, {
  method: 'OPTIONS',
  headers: { Origin: 'http://localhost:3000', 'Access-Control-Request-Method': 'GET' },
});
for (const item of checks) console.log(`${item.passed ? 'PASS' : 'FAIL'} ${item.name}${item.status ? ` (HTTP ${item.status})` : ''}`);
if (checks.some((item) => !item.passed)) process.exitCode = 1;
else console.log('\nAll backend smoke checks passed.');
