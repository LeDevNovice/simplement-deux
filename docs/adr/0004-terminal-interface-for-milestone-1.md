# ADR-0004 — Terminal interface with `node:readline/promises` for milestone 1

- **Status**: Amended by ADR-0005 (the terminal stays, as a tool to try rules)
- **Date**: 2026-12-22
- **Sources**: 03-pitch.md §Les trois jalons (1, « Jouable en texte »; 3, « Page web »); conversation
  2026-12-22 (human chose a terminal Node interface); Node documentation, readline › Promises API (https://nodejs.org/docs/latest-v22.x/api/readline.html,
  read 2026-12-22: added in v17.0.0, marked stable in v22.17.0 and v24.0.0); `createInterface` and
  `Interface.prototype.question` checked in the installed Node 26.12.1.

## Context

Milestone 1 must be playable in text by Grégory's brother, on Grégory's computer, within three weeks.
The web page belongs to milestone 3.

## Decision

A line-based terminal game in `src/modules/match/interface/`, built on `node:readline/promises`
(`createInterface`, `question`), started with one command. All French text lives in the adapter.

**Amended 2026-12-22, before any code.** Lines are read with `for await (const line of rl)`, not with
consecutive `question` calls. With piped input, `question` loses the lines that arrive between two
calls, then throws `ERR_USE_AFTER_CLOSE` (reproduced on Node 22.24). The plan checks the terminal
through a pipe.

## Options rejected

- **Terminal UI library (Ink, prompts, …)**: nicer menus, but a new dependency the plan does not need,
  and its menus become dead code when the web page arrives.
- **Minimal web page now**: brings milestone 3 forward and adds a browser and a build before the go
  decision of milestone 1; refused by the human on 2026-12-22.

## Consequences

`package.json` › `engines.node` goes from `>=22` to `>=22.17` (the API is experimental before).

Nothing to install; the adapter is thrown away or kept as a debug tool when the web page arrives. The
player types commands: discoverability depends on the help text (REQ-46, REQ-47).

## Revisit if

The brother's test shows that typing commands, not the game, is what stops him.
