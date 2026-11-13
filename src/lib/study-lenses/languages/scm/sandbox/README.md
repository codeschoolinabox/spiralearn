<!-- cspell:ignore datums servedir -->

# sandbox

A live bench over [`../lib/reading/`](../lib/reading/README.md): type Scheme,
watch the tokens, spans, refusals and datums the module actually produces.

```bash
node src/lib/study-lenses/languages/scm/sandbox/dev-server.mjs
```

Nothing is written to disk: the bundle is built in memory and served from there,
so no machine output lands in the tree.

It prints a URL. Edit any file the bundle imports — `scan.ts`, `build.ts` or
`read.ts` — and the page reloads with the new behaviour.

## What it is, and the one thing it is not

**It runs the real module.** `dev-server.mjs` bundles the reader's three
implementation files — `scan.ts`, `build.ts` and `read.ts` — with esbuild and
serves the result; the page imports that bundle. It contains no second copy of
the reader.

**`scan.ts` lives apart from the reader, in `../lib/lib/lexing/`**, and this
harness is the one place a move of either is invisible to every automatic check:
the entry is a **string** resolved against a directory constant inside an `.mjs`
file, so `tsc` does not see it, eslint's import resolver does not see it, and no
test runs the server. The constant, `READING_DIRECTORY`, names
`../lib/reading/`, and the `scan` entry line reaches the scanner as
`'../lib/lexing/scan.js'` — the same relative path `read.ts` imports it by, so
where the two disagree, the harness is the one that is wrong. The check is to
run the server and watch for an esbuild resolve error, or to drive esbuild with
that entry and `resolveDir` directly.

That is the whole reason it is built this way. A hand-written JavaScript port
would be a second statement of the same behaviour, free to drift from the first
— and a claim landing in one place while its twin elsewhere keeps the old text
is the defect this module has paid for more than once. A bundle cannot drift,
because there is nothing to drift from.

**It is not a test.** Nothing here gates anything, nothing runs in CI, and no
assertion lives in this directory. The suites under
[`../lib/reading/tests/`](../lib/reading/tests/) are what say whether the module
is correct. This is for looking.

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

The page probes all three stages on load and says which are implemented. While
`build` and `read` still throw, the datum diagram shows four sample datums
transcribed from `../lib/reading/README.md` § Design commitments — clearly
marked as samples — so the renderer can be judged before there is real output to
feed it. Real datums replace them automatically once those stages land.

## Files

| file               | what                                                                                                      |
| ------------------ | --------------------------------------------------------------------------------------------------------- |
| `dev-server.mjs`   | bundles `../lib/reading/` and its scanner in `../lib/lib/lexing/`, serves this directory, reloads on save |
| `index.html`       | the page: source, spans, datum diagram, tokens, refusals                                                  |
| `reader.bundle.js` | not a file — the dev server serves it from memory                                                         |
