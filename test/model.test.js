import test from 'node:test';
import assert from 'node:assert/strict';
import { normalise, filterRuns, regressions } from '../src/model.js';

const run = (o) => normalise({ board: 'DVT-2', serial: 'A1', firmware: '0.9.13', test: 'thermal', verdict: 'pass', finishedAt: '2026-12-01', ...o });

test('a run gets a stable id', () => {
  assert.equal(run({}).id, 'dvt-2:A1:0.9.13:thermal:2026-12-01');
});

test('verdict is normalised to pass or fail', () => {
  assert.equal(run({ verdict: 'PASS' }).verdict, 'pass');
  assert.equal(run({ verdict: 'flaky' }).verdict, 'fail');
});

test('filterRuns filters and sorts newest first', () => {
  const runs = [run({ finishedAt: '2026-12-01' }), run({ finishedAt: '2026-12-03' }), run({ firmware: '0.9.14' })];
  const out = filterRuns(runs, { firmware: '0.9.13' });
  assert.equal(out.length, 2);
  assert.equal(out[0].finishedAt, '2026-12-03');
});

test('filterRuns respects the limit', () => {
  const runs = Array.from({ length: 30 }, (_, i) => run({ serial: `A${i}` }));
  assert.equal(filterRuns(runs, { limit: 5 }).length, 5);
});

test('a test that passed before and fails after is a regression', () => {
  const runs = [
    run({ firmware: '0.9.13', verdict: 'pass', serial: 'A1' }),
    run({ firmware: '0.9.14', verdict: 'fail', serial: 'A2', finishedAt: '2026-12-02', note: 'screen flicker' }),
  ];
  const out = regressions(runs, '0.9.13', '0.9.14');
  assert.equal(out.length, 1);
  assert.equal(out[0].test, 'thermal');
  assert.equal(out[0].serial, 'A2');
  assert.equal(out[0].note, 'screen flicker');
});

test('a test that still passes is not a regression', () => {
  const runs = [run({ firmware: '0.9.13' }), run({ firmware: '0.9.14', verdict: 'pass' })];
  assert.deepEqual(regressions(runs, '0.9.13', '0.9.14'), []);
});

test('a test that only ever failed is not a regression', () => {
  const runs = [run({ firmware: '0.9.13', verdict: 'fail' }), run({ firmware: '0.9.14', verdict: 'fail' })];
  assert.deepEqual(regressions(runs, '0.9.13', '0.9.14'), []);
});
