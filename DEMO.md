# Demo script, under five minutes

Devpost wants a public YouTube video that shows the app working end to end and
covers any bonus prize it is entered for. This is the shot list, in order, with
what to say.

| Time | On screen | Voice |
| --- | --- | --- |
| 0:00 | Jira issue CRAV-142, a board that will not enumerate | "This is a hardware bug. The evidence is on a bench, in someone's notebook." |
| 0:20 | Open the Bench Log panel: empty, "no bench runs recorded" | "Bench Log puts the bench history where the bug is." |
| 0:35 | Terminal: `bench record --board dvt-2 --serial A17 --firmware 0.9.14-rc3 --test thermal --verdict fail` | "Recording a run is one line, or one tool call." |
| 0:55 | Panel now lists the run, verdict in red | "The panel reads the run log for this board." |
| 1:10 | Terminal: `bench regress --board dvt-2 --from 0.9.13 --to 0.9.14-rc3` | "This is the query the product exists for." |
| 1:25 | Output: thermal regressed, first failing serial A17, timestamp | "Which firmware first broke it, and on which serial." |
| 1:45 | Agent in Rovo Studio: "what regressed between 0.9.13 and rc3 on dvt-2" | "The same question, asked in words, through the agent." |
| 2:05 | Agent calls the MCP tool, answers with the serial | "It is not a wrapper around JQL. The regression logic is the app." |
| 2:25 | Agent attaches the run to CRAV-142 | "And the evidence lands on the issue." |
| 2:40 | Comment appears on the issue with verdict, serial, firmware | "Now the next engineer does not re-discover it." |
| 3:00 | Close on the MCP tool list | "Four tools, one panel, one agent. Built on Forge." |

## What the video must show for the bonus prizes

- **Best app with Atlassian MCP**: the `rovo:mcp` module's tools being invoked
  from outside Jira, which is the 2:05 shot.
- **Best Agents (Rovo)**: the agent answering from the tools rather than from
  its own knowledge, which is the same shot, so one clip can be entered for
  both.

## Before recording

1. `forge deploy` then `forge install` on the site.
2. Turn on external MCP exposure in Atlassian Administration, Apps, Sites,
   Connected apps, so the agent can reach the tools.
3. Seed three runs on two firmware builds so the regression query has something
   to find.
