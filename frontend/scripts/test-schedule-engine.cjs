const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ts = require('typescript');

const source = fs.readFileSync(path.join(__dirname, '../src/lib/services/schedule-engine.ts'), 'utf8');
const compiled = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText;
let store;
let id = 0;
const types = { createLocalId: (prefix = 'id') => `${prefix}-${++id}`, getCurrentTimestamp: () => '2026-12-24T12:00:00.000Z' };
const storage = {
  readAppData: () => structuredClone(store),
  updateAppData: (updater) => { store = updater(structuredClone(store)); return structuredClone(store); },
};
const compiledModule = { exports: {} };
const customRequire = (name) => name === '@/types' ? types : name === '@/lib/storage' ? storage : require(name);
vm.runInThisContext(`(function(require,module,exports){${compiled}\n})`, { filename: 'schedule-engine.cjs' })(customRequire, compiledModule, compiledModule.exports);
const { ensureTodayDoseRecords, processMissedDoseAlerts, runDoseAutomation } = compiledModule.exports;

function reset() {
  id = 0;
  store = {
    medicines: [
      { id: 'daily', patient_id: 'p1', name: 'Daily tablet', dosage: '1', frequency: 'Once daily', time: '08:00 AM', start_date: '2026-12-01', end_date: null },
      { id: 'paused', patient_id: 'p1', name: 'Paused', dosage: '1', frequency: 'Once daily', time: '08:00 AM', start_date: '2026-12-01', end_date: null, status: 'paused' },
      { id: 'weekly', patient_id: 'p1', name: 'Weekly', dosage: '1', frequency: 'weekly', time: '09:00 AM', start_date: '2026-12-01', end_date: null },
    ], dose_logs: [], notifications: [], patients: [], prescriptions: [], activities: [], updated_at: '2026-12-24T00:00:00.000Z',
  };
}

test('creates one dose for active daily medicine and is idempotent', () => {
  reset();
  const now = new Date(2026, 11, 24, 10, 0);
  assert.equal(ensureTodayDoseRecords(now), 1);
  assert.equal(ensureTodayDoseRecords(now), 0);
  assert.equal(store.dose_logs.length, 1);
  assert.equal(store.dose_logs[0].medicine_id, 'daily');
});

test('supports multiple explicitly entered times without inferring frequency', () => {
  reset();
  store.medicines = [{ id: 'split', patient_id: 'p1', name: 'Split-time medicine', dosage: '1', frequency: 'Twice daily', time: '08:00 AM, 08:00 PM', start_date: '2026-12-01', end_date: null }];
  assert.equal(ensureTodayDoseRecords(new Date(2026, 11, 24, 10, 0)), 2);
  assert.equal(ensureTodayDoseRecords(new Date(2026, 11, 24, 10, 0)), 0);
  assert.deepEqual(store.dose_logs.map((dose) => new Date(dose.scheduled_at).getHours()).sort((a, b) => a - b), [8, 20]);
});

test('does not guess weekly days or schedule paused medicines', () => {
  reset();
  ensureTodayDoseRecords(new Date(2026, 11, 24, 10, 0));
  assert.deepEqual(store.dose_logs.map((dose) => dose.medicine_id), ['daily']);
});

test('creates one missed alert after grace period and does not duplicate it', () => {
  reset();
  ensureTodayDoseRecords(new Date(2026, 11, 24, 10, 0));
  const now = new Date(2026, 11, 24, 10, 31);
  assert.equal(processMissedDoseAlerts(now), 1);
  assert.equal(processMissedDoseAlerts(now), 0);
  assert.equal(store.dose_logs[0].status, 'missed');
  assert.equal(store.notifications.length, 1);
  assert.equal(store.notifications[0].type, 'dose_missed');
});

test('automation creates schedule before processing overdue doses', () => {
  reset();
  const result = runDoseAutomation(new Date(2026, 11, 24, 8, 31));
  assert.equal(result.created, 1);
  assert.equal(result.alerts, 1);
});
