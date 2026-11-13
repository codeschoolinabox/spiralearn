<!-- cspell:ignore datums servedir scheming -->

# sandbox

A live bench over [`../lib/reading/`](../lib/reading/README.md),
[`../lib/skimming/`](../lib/skimming/README.md),
[`../lib/expanding/`](../lib/expanding/README.md) and the embodiment module
[`../embodiments/scm/`](../embodiments/scm/README.md): type Scheme, or load a
program from the corpus, and watch the tokens, spans, refusals, datums, skim,
expansion and embodiment the modules actually produce.

```bash
node src/lib/study-lenses/languages/scm/sandbox/dev-server.mjs
```

Nothing is written to disk: the bundle is built in memory and served from there,
so no machine output lands in the tree.

It prints a URL. Edit any file the bundle imports and the page reloads with the
new behaviour.

## What it is, and the one thing it is not

**It runs the real modules.** `dev-server.mjs` bundles the reader's three
implementation files — `scan.ts`, `build.ts` and `read.ts` — with `skim.ts`,
`expand.ts` and the embodiment module's `index.ts`, using esbuild, and serves
the result; the page imports that bundle. It contains no second copy of any of
them.

**`scan.ts` lives apart from the reader, in `../lib/lib/lexing/`**, and this
harness is the one place a move of either is invisible to every automatic check:
the entry is a **string** resolved against a directory constant inside an `.mjs`
file, so `tsc` does not see it, eslint's import resolver does not see it, and no
test runs the server. The constant, `READING_DIRECTORY`, names
`../lib/reading/`, and the `scan` entry line reaches the scanner as
`'../lib/lexing/scan.js'` — the same relative path `read.ts` imports it by, so
where the two disagree, the harness is the one that is wrong. The other four
entries resolve against the same constant — `'../skimming/skim.js'`,
`'../expanding/expand.js'`, `'../../embodiments/scm/index.js'` and
`'../shapes/abbreviation-names.js'`, whose record the page prints abbreviations
by — and are as invisible. The check is to run the server and watch for an
esbuild resolve error, or to drive esbuild with that entry and `resolveDir`
directly.

That is the whole reason it is built this way. A hand-written JavaScript port
would be a second statement of the same behaviour, free to drift from the first
— and a claim landing in one place while its twin elsewhere keeps the old text
is the defect this module has paid for more than once. A bundle cannot drift,
because there is nothing to drift from.

**It is not a test.** Nothing here gates anything, nothing runs in CI, and no
assertion lives in this directory. Each bundled module's own suites — the
reader's under [`../lib/reading/tests/`](../lib/reading/tests/), and the
skimmer's, the expander's and the embodiment module's beside their code — are
what say whether it is correct. This is for looking.

## Reading the datum diagram

A pair is drawn as two cells — **car** on the left, **cdr** on the right — in
the style Scheme has used for this since forever.

- A **dot** in a cell is a reference. The car's drops to the value beneath it;
  the cdr's runs right to the next pair.
- A **hatched** cdr cell is the empty list, which is what ends a proper list.
- A **value sitting in the cdr cell** instead of an arrow means an improper list
  — `(1 2 . 3)` ends that way, and so does every association-list entry.
- A **pair** is a two-element array, `[car, cdr]`, so the left cell is slot 0
  and the right cell slot 1 — and a datum path is that same indexing written
  down: `$.0.1.0` is sequence element 0, then cdr, then car.
- An **atom** is the record `{ k, l }` — the kind the scanner classified it as,
  and the text it was written with. The kind is what keeps `foo` and `"foo"`
  distinguishable, which is the difference between code and data; the diagram
  draws a string literal quoted and everything else bare, and shows `42` as the
  text `42` rather than as a number, because that is what the reader produces
  ([`../lib/reading/README.md`](../lib/reading/README.md) § Design commitments).

Beside the diagram, the same datums are printed as the JSON a consumer would
actually receive, so the picture can be checked against the thing.

## Stages

The page probes six calls on load — `scan`, `build`, `read`, `skim`, `expand`
and the embodiment module's `build` — each on the empty source, and says which
ran. If `read` throws there, or on the source typed, the datum diagram says
which and shows four sample datums transcribed from `../lib/reading/README.md` §
Design commitments, marked as samples, so the renderer can be judged before
there is real output to feed it, until `read` runs again. Each panel is painted
on its own: one that throws shows the throw in place and stops no other.

## The skim, the expansion and the embodiment

- **Skim** — the skimmer's tree printed back as brackets (an abbreviation as
  typed, `'x`), its failures, and its spans by path. A skim is lenient: it has a
  tree even where the reader refuses.
- **Expansion** — `expand` over that skim: the kernel forms, printed the same
  way; **Provenance**, each output path with the input path it came from and the
  rule that made it (`copied` where none did); and **Flags**, the forms it
  passed through without expanding. On a skim with failures the expander refuses
  whole, and the panel says so.
- **Embodiment** — the module's `build` over the source: its phases with their
  labels and whether each is open or barred, its barring edge, and every member
  of its facts as JSON — or, for a value too deep to serialise, says so. The
  panel draws the facts by shape, not by name, so a member the module comes to
  publish appears here without this page changing. A `build` that throws is
  shown as a throw.

## The corpus

The dev server reads every `spiralearn/scheming/*/*.scm` once, at start-up, and
embeds them in the bundle; the page lists them by level directory. The list is
globbed, never named, so a program that moves level moves here too — after a
restart, which is also what a new program needs.

## Files

| file               | what                                                                                                                                     |
| ------------------ | ---------------------------------------------------------------------------------------------------------------------------------------- |
| `dev-server.mjs`   | bundles the reader, its scanner, the skimmer, the expander, the embodiment module and the corpus, serves this directory, reloads on save |
| `index.html`       | the page: source, spans, datum diagram, tokens, refusals, skim, expansion, embodiment                                                    |
| `reader.bundle.js` | not a file — the dev server serves it from memory                                                                                        |
