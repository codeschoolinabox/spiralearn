# validating

The validation library: one memoized validate per settle and per level, over
parse facts distilled upstream. Everything here is a pure function plus one
memoization boundary; the top component calls them and holds the results.

The region [README](../../README.md) owns what the level verdict means and the
[region glossary](../../README.md#glossary--region-terms) pins it against its
near-homonyms; this document owns the mechanics.

## What a validate consumes

The embodiment carries its parse derivations as tagged stages; a level's
validator consumes **values, never envelopes**. The reduction that produces them
is not this library's — it is the shared leaf
[`lib/distilling`](../../../languages/js/lib/distilling/README.md), which both
this region and a lens's applicability gate call. The region root distils once
per settle and passes the result in.

What arrives is either the `ParseFacts` bundle — the token stream, the set-aside
comments, the syntax tree, and the scope resolution's escape list — or the
undetermined signal, `null`, when a stage the bundle needs did not complete. On
the signal, **no level is consulted**: the undetermined verdict is produced by
this library's own caller-side branch, never asked of a level.

## One memoized validate

Three surfaces project one truth — the selector's marks, the editor's gutter,
the enforcement mask — so validation runs **once per settle and per level**,
keyed by the settled snippet identity (source and type) and the level key.
Repeated reads within a settle return the same verdict without consulting the
level again. The memo holds exactly one settle — its record keys by level, the
session-fixed roster never joins the identity — and a new settle replaces it
wholesale. A verdict is `undetermined` while the code does not parse, else
`validated`, carrying the level's violations — possibly none.

A throwing `validate` is caught, reported loudly as a defect, and yields the
undetermined verdict for that level — the region's shared graceful-arm posture
for a throwing third-party callback, so one buggy injected level never takes
down the instrument. The report here is unconditional — not development-gated
like embody's wrapped applicability reports — because a validator defect
misleads every level surface at once.

## Navigation

- Library index: [`../README.md`](../README.md); region root:
  [`../../README.md`](../../README.md).
- [`DOCS.md`](./DOCS.md) — this library's architectural sketch.
- [`types.ts`](./types.ts) — the verdict and assembly contracts.
- [`../../../languages/js/lib/distilling/`](../../../languages/js/lib/distilling/README.md)
  — where the reduction lives. ⚠ The **seam** between it and a level — two
  independent walks stamping one node-path dialect, a divergence that would
  otherwise be silent — is pinned **here**, in `tests/parse-facts-seam.test.ts`,
  because this is where both halves of it are in scope: the leaf is level-blind
  by contract.
- Siblings: [`../marking/`](../marking/README.md) classifies each level from
  these verdicts; [`../masking/`](../masking/README.md) projects the selected
  level's classification under strict.
