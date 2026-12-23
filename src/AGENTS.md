# AGENTS.md — src

TypeScript, strict (`tsconfig.base.json`), ES modules. Spec: `docs/specs/technical.md` §2–§5.

## Layout (adapt it in an ADR before the first module)

`src/modules/<context>/{domain,application,infrastructure,interface}/` + `index.ts`, the only
import point for other modules. `src/shared-kernel/` holds branded ids and value types used across
contexts. Boundaries are enforced by `.dependency-cruiser.cjs`.

| Layer | May import | Must not |
| --- | --- | --- |
| `domain/` | itself, `src/shared-kernel` | IO, clock, randomness, frameworks. Pass `now` as a parameter. One exception: `xstate`, for `setup` (with its `assign`, `createStateConfig` and `createMachine`), `initialTransition` and `transition` only (ADR-0003) |
| `application/` | `domain/`, ports it declares | Concrete adapters, transport types |
| `infrastructure/` | anything, to implement ports | Business rules |
| `interface/` | application use cases | Logic beyond decode → use case → encode |

`src/web/` is the web page (ADR-0005), outside the modules. It imports a module through its `index.ts` only, and holds no rule of the
game: a rule missing there belongs in `domain/`. Text and look: `docs/specs/design.md` › Web page. `src/web/art/` is given by the
human: use it, never change it. `verify.mjs` does not open a browser: before committing a line that changes the page, run `pnpm e2e` too
and show its output.

## Conventions

- Errors are values with a tag, part of the function's type; exceptions only for defects.
- No `any`; `unknown` is narrowed at the boundary where data enters.
- Tests next to the code (`*.test.ts`), titles start with the requirement id they prove.
- Before using a library API, read its installed types under `node_modules/<pkg>`.
