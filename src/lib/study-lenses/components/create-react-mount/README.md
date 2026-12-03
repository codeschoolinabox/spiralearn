# create-react-mount

The adapter from a React component to a mount function. The lens contract asks
for `mount(element, parameters) → unmount` and names no framework;
`createReactMount` is how a lens written in React meets it: it takes a component
whose props are a lens's mount parameters and returns a mount function that
renders that component into the element it is given.

No DOCS.md: no data crosses this module's files.

## What it does

`createReactMount(Component)` returns a mount function. Called with an element
and a lens's parameters, that function renders `Component` into the element with
those parameters as its props, and returns an unmount. The parameters are the
UI's human language, the embodiment, the picked evaluator's id or none, the
resolved configuration, the packs fetched for the modules it translates into,
the translations root and `raise`. Calling the unmount removes what was
rendered, runs the component's own cleanup, and leaves the element empty;
calling it again does nothing.

The props are handed once. A mounted lens is sent nothing afterwards, so the
adapter never renders a second time with new props: a lens learns something new
by being mounted again.

## What crosses the boundary

**In** — a React component taking a lens's mount parameters as its props.

**Out** — a mount function, as the lens contract types it.

**Imports** — React, and the lens kind's types, type-only. It knows no lens, no
language and nothing of the orchestrator.

## Navigation

- Parent: [`../README.md`](../README.md) — the package's shared-component shelf.
- The contract it serves:
  [`../../contracts/lenses/`](../../contracts/lenses/README.md).
- When a lens is mounted and unmounted:
  [`../../machine-twin.md`](../../machine-twin.md) § A lens's life.
