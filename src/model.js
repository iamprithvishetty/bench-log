/**
 * Pure bench-run logic: no Forge imports, so it can be tested with node --test.
 */

export function runId(run) {
  return `${run.board}:${run.serial}:${run.firmware}:${run.test}:${run.finishedAt}`;
}

export function normalise(run) {
  const record = {
    ...run,
    board: String(run.board).toLowerCase(),
    verdict: String(run.verdict).toLowerCase() === 'pass' ? 'pass' : 'fail',
    finishedAt: run.finishedAt || new Date().toISOString(),
  };
  record.id = runId(record);
  return record;
}

export function filterRuns(runs, { firmware, test, limit = 20 } = {}) {
  let out = runs || [];
  if (firmware) out = out.filter((r) => r.firmware === firmware);
  if (test) out = out.filter((r) => r.test === test);
  return out
    .sort((a, b) => String(b.finishedAt).localeCompare(String(a.finishedAt)))
    .slice(0, Math.max(1, Math.min(200, Number(limit) || 20)));
}

/**
 * Tests that passed on `from` and fail on `to`, for the same board.
 * A test counts only if it has at least one pass on `from` and at least one
 * fail on `to`; the first failing serial is the one an engineer needs.
 */
export function regressions(runs, from, to) {
  const byTest = new Map();
  for (const run of runs || []) {
    const entry = byTest.get(run.test) || { passedBefore: [], failedAfter: [] };
    if (run.firmware === from && run.verdict === 'pass') entry.passedBefore.push(run);
    if (run.firmware === to && run.verdict === 'fail') entry.failedAfter.push(run);
    byTest.set(run.test, entry);
  }
  const out = [];
  for (const [test, entry] of byTest) {
    if (entry.passedBefore.length && entry.failedAfter.length) {
      const first = [...entry.failedAfter].sort((a, b) =>
        String(a.finishedAt).localeCompare(String(b.finishedAt)))[0];
      out.push({
        test,
        lastPassOn: from,
        firstFailOn: to,
        serial: first.serial,
        firstFailAt: first.finishedAt,
        note: first.note || '',
      });
    }
  }
  return out.sort((a, b) => a.test.localeCompare(b.test));
}
