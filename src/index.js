/**
 * Bench Log: hardware bench history that lives with the work.
 *
 * Four MCP tools and one issue panel. The tools are the product: an agent in
 * Rovo Studio, or Claude or Cursor over the Forge MCP endpoint, can ask what
 * failed, on which serial, and what changed between two firmware builds.
 */
import Resolver from '@forge/resolver';
import { api, route } from '@forge/api';
import { allBoards, filterRuns, findRun, regressions, runsFor, saveRun } from './store';

const resolver = new Resolver();

resolver.define('bench.runs', async (req) => {
  const board = req.context?.extension?.issue?.key ? null : req.payload?.board;
  const boards = board ? [board] : await allBoards();
  const runs = [];
  for (const b of boards) runs.push(...(await runsFor(b)));
  return filterRuns(runs, req.payload || {});
});

export const panel = resolver.getDefinitions();

// ---- MCP tools -------------------------------------------------------------

export async function listRuns(payload) {
  const boards = payload.board ? [payload.board] : await allBoards();
  const runs = [];
  for (const b of boards) runs.push(...(await runsFor(b)));
  return { runs: filterRuns(runs, payload) };
}

export async function recordRun(payload) {
  const run = await saveRun(payload);
  return { run };
}

export async function findRegressions(payload) {
  const runs = await runsFor(payload.board);
  const found = regressions(runs, payload.from, payload.to);
  return {
    board: payload.board,
    from: payload.from,
    to: payload.to,
    regressions: found,
    summary: found.length
      ? `${found.length} test(s) regressed between ${payload.from} and ${payload.to}`
      : `No regressions between ${payload.from} and ${payload.to}`,
  };
}

export async function attachRun(payload) {
  const run = await findRun(payload.runId);
  if (!run) return { ok: false, error: `no run ${payload.runId}` };
  const body = {
    body: {
      type: 'doc',
      version: 1,
      content: [{
        type: 'paragraph',
        content: [{
          type: 'text',
          text: `Bench run ${run.verdict.toUpperCase()}: ${run.test} on ${run.board} `
            + `serial ${run.serial}, firmware ${run.firmware}`
            + (run.note ? ` - ${run.note}` : ''),
        }],
      }],
    },
  };
  const res = await api.asApp().requestJira(
    route`/rest/api/3/issue/${payload.issueKey}/comment`,
    { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) },
  );
  return { ok: res.ok, status: res.status, issueKey: payload.issueKey, run };
}
