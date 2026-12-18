/**
 * Bench run storage. One row per run, keyed by board so a regression query is
 * a single prefix read rather than a scan.
 */
import { storage } from '@forge/api';
import { normalise, runId, filterRuns, regressions } from './model.js';

const RUNS = (board) => `runs:${String(board).toLowerCase()}`;

export { runId, filterRuns, regressions };

export async function saveRun(run) {
  const record = normalise(run);
  const key = RUNS(record.board);
  const existing = (await storage.get(key)) || [];
  existing.push(record);
  await storage.set(key, existing.slice(-2000));
  return record;
}

export async function runsFor(board) {
  return (await storage.get(RUNS(board))) || [];
}

export async function allBoards() {
  const out = [];
  let cursor;
  do {
    const page = await storage.query().where('key', 'startsWith', 'runs:').paginate({ cursor, size: 50 });
    for (const item of page.results) out.push(String(item.key).replace('runs:', ''));
    cursor = page.nextCursor;
  } while (cursor);
  return out;
}

export async function findRun(id) {
  const board = String(id).split(':')[0];
  const runs = await runsFor(board);
  return runs.find((r) => r.id === id) || null;
}
