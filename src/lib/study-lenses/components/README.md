# components

The package's shared-component shelf: what the orchestrator and the lenses both
need that touches a view framework. A `lib/` holds plain TypeScript and no
React, and `contracts/` imports no framework at all, so anything that must know
React and is not one lens's own lives here.

This shelf carries a `README.md` and no `DOCS.md`: it is a shelf of independent
members rather than one functional unit, so it has no single architecture to
describe. Each member states its own, in its own directory.

## What shaped it

- **It sits at the package root because the orchestrator imports it too.** A
  component only lenses share lives in `lenses/components/`; this shelf is for
  what both sides reach (**up-or-across**, in the package glossary).
- **It imports only `lib/` and `contracts/`.** A component the orchestrator and
  the lenses share knows no language, no lens and nothing of the orchestrator;
  and neither `contracts/` nor `lib/` imports it.
  [DEV.md § Module Boundaries](../../../../DEV.md#module-boundaries) states the
  edges.
- **A member keeps its core logic in plain TypeScript**, tested apart from its
  view, so that what can be tested without a DOM is.

## Members

- [`create-react-mount/`](./create-react-mount/README.md) — the adapter that
  turns a React component into a mount function, so that a lens written in React
  satisfies the lens contract.

## Navigation

- Parent: [`../README.md`](../README.md) — the package.
- Siblings: [`../contracts/`](../contracts/README.md),
  [`../lenses/`](../lenses/README.md), [`../lib/`](../lib/README.md),
  [`../orchestrate/`](../orchestrate/README.md).
