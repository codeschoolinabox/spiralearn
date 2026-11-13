# languages/scm/lenses/components

React the Scheme lenses share. Its one member is
[`drawings/`](./drawings/README.md) — eight pictures of one tree and the shell
every Scheme lens seats them in.

**Why a directory of its own, beside [`lib/`](../lib/README.md) rather than
inside it** (human ruling 2026-09-23): a `lib/` holds plain TypeScript and no
React, and a shelf is **lexical** — a shared thing sits on the lowest shelf
level every importer reaches by going up or across. Both shelves belong to
`lenses/`, so both serve this language's lenses and neither reaches into the
other's internals.

**What a member owes.** Its core logic in plain TypeScript, **tested apart from
its React view** (the same ruling). The view may be stateful and may be more
than a pure display component; what it may not be is the only place the logic
exists. A member that cannot be tested without mounting it has not met this.

**What belongs one level up instead.** React that a second language or the
orchestrator would share belongs to the package's own `components/`, not here —
the shelf is chosen by who imports, not by who wrote it.

## Current contents

- [`drawings/`](./drawings/README.md) — the shared Scheme drawings and their
  shell: the `Drawing`/`DrawingProperties` contract, eight drawings, and the
  six-region anatomy every Scheme lens renders inside. It arrived here from
  `lenses/lib/drawings/` on 2026-09-23, under the ruling above; the React-free
  rule it used to hold a scoped exemption from does not reach this directory, so
  the exemption is **moot** rather than carried
  ([`drawings/README.md`](./drawings/README.md) § Where this sits records what
  that cost, and the measured reason the exemption existed).

## Navigation

- Parent: [`../README.md`](../README.md) — the Scheme lenses.
- Sibling shelf: [`../lib/README.md`](../lib/README.md) — plain TypeScript, no
  React.
- The rule's home:
  [`../../../../lenses/README.md`](../../../../lenses/README.md).
