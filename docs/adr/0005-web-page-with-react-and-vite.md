# ADR-0005 — The web page: React, Vite, and Playwright for its tests

- **Status**: Accepted
- **Date**: 2026-12-23
- **Sources**: 06-jeu-en-boite.md; technical.md §1; trial of the tool chain in a copy of this project on
  2026-12-23 (types, lint, boundaries, build, and one test on two screen sizes, all green); npm, versions and dates read the
  same day; itch.io documentation, HTML5 games (https://itch.io/docs/creators/html5: a ZIP with `index.html` and relative paths).

## Context

Milestone 2 is a page played by touch, mouse and keyboard, on a phone and on a computer, with no server. The engine is written
and tested; the page must not hold any rule. Grégory knows React and must review every line.

## Decision

- React 19.3.1 and `react-dom` 19.3.1; Vite 8.4.3 to serve and build, with relative paths (`base: "./"`), so that the built folder runs
  anywhere.
- The page lives in `src/web/`, outside the module, and enters it through `src/modules/match/index.ts` only. The
  state of the table is a plain reducer, tested without a browser.
- `@playwright/test` 1.66.0 for what only a browser can prove: layout, keyboard, focus, storage, requests. Chromium only, on 1280 × 800 and
  390 × 740. Run by `pnpm e2e` and by CI, not by `verify.mjs`, which stays fast.
- Fonts from `@fontsource/chango` and `@fontsource/grandstander` 5.3.1 (licence OFL-1.1), in the bundle.
- The terminal stays as it is, as a tool to try rules; it gets no new feature.

## Options rejected

- **No framework**: fewer dependencies, but the mock-up written that way ended with one function that redraws everything; harder to
  review and to change.
- **Svelte, Vue**: as good for the task, unknown to the only reviewer.
- **A game engine or a canvas**: no text for screen readers, no keyboard for free, and nothing here needs it.
- **A simulated browser (jsdom, happy-dom)**: no layout, so it cannot prove REQ-78.
- **A state machine for the page**: the engine already holds the rules; a list of past boards is enough for the undo.
- **Drag and drop**: a tap does the same, on every device; comes back if players try to drag.

## Consequences

`tsconfig.json` gets the browser's types, so the compiler no longer stops `domain/` from naming `document`: the reviewer must.
Two rules of `.dependency-cruiser.cjs` keep the page and the modules apart. Each computer needs
`pnpm exec playwright install chromium` once.

## Revisit if

The page needs a server, or `pnpm e2e` takes more than one minute.
