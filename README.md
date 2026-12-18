# Bench Log for Jira

Hardware teams keep the truth about a board in bench logs: spreadsheets, a
lab notebook, a Slack channel. Jira keeps the bug. The two never meet, so every
regression is re-discovered by hand.

Bench Log puts the bench history where the bug is, and exposes it as tools so
an agent can answer the question a hardware lead actually asks: *which firmware
first failed thermal cycling on DVT-2, and on which serial?*

## What it does

- **Issue panel.** Every bench run recorded for the board on this issue, newest
  first, with verdict, firmware and serial.
- **Four MCP tools** (`rovo:mcp`), usable by a Rovo Studio agent or by Claude,
  Cursor or any MCP client through the Forge MCP endpoint:
  - `list-bench-runs` - filter by board, firmware, test
  - `record-bench-run` - log a run from the bench
  - `find-regressions` - tests that passed on one firmware and fail on the next, with the first failing serial
  - `attach-run-to-issue` - put the evidence on the Jira issue as a comment
- **A Rovo agent** ("Bench analyst") whose prompt is written to refuse to invent a
  serial or a verdict, and to say which issue it touched.

## Why it is not a wrapper

The regression query is the product. It compares two firmware builds on one
board across every test, and returns the first failing serial with its
timestamp, which is the thing a bring-up meeting needs and the thing no Jira
field holds today. The storage model is a per-board run log so that query is a
single prefix read, not a JQL scan.

## Codegeist mapping

| Criterion | Where it shows |
| --- | --- |
| Technological implementation | Forge storage, Jira REST through `asApp`, four action modules, one MCP module, one agent |
| Design | One panel, one job: the runs for this board, with the regression summary first |
| Potential impact | Hardware teams re-find regressions by hand every week; this makes the bench log queryable |
| Innovation | Bench history as agent-readable tools rather than a spreadsheet nobody opens |
| Presentation | Demo: record two runs, ask the agent what regressed, watch the comment land on the issue |

## Run it

```bash
npm install
forge register
forge deploy
forge install --site <your-site>.atlassian.net --product Jira
```

Then in Jira Administration, Apps, Connected apps, enable the Bench Log tools
to reach it from an external MCP client at
`https://mcp.atlassian.com/forge/<appId>`.

## Licence

MIT.
