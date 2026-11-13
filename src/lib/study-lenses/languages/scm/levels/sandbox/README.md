<!-- cspell:ignore datums scheming servedir -->

# sandbox

A live bench over [`../`](../README.md), the Scheme levels: type Scheme or pick
a corpus program, and watch each level admit or refuse it, the program's lowest
level, and the demands the levels judge.

```bash
node src/lib/study-lenses/languages/scm/levels/sandbox/dev-server.mjs
```

It prints a URL (port 5181, on this machine only). Nothing is written to disk:
the bundle is built in memory and served from there.

## What it is, and what it is not

**It runs the real module.** `dev-server.mjs` bundles `level-keys.ts`,
`collect-demands.ts`, `make-level.ts` and `find-lowest-level.ts` with the reader
they judge the output of, `../../lib/reading/read.ts`, and the page imports that
bundle. Save any file it imports and the page reloads.

**It bundles the corpus too.** A virtual `corpus` module, made by an esbuild
plugin when the bundle is built, holds every `*.scm` under
[`spiralearn/scheming/`](../../../../../../../spiralearn/scheming/README.md)
with its directory. The plugin watches each program and each directory, so
editing a program, or adding one to a level directory, rebuilds the bundle and
reloads the page. The picker lists the programs by directory; a picked program's
directory is the level it is written for, and the page marks whether its lowest
level is that directory.

**Two strings no check sees.** The bundle's entry lines (`'./make-level.js'`,
`'../lib/reading/read.js'` and the rest) are resolved against `../` inside an
`.mjs` file, and the corpus path is built by climbing six directories from
`../`; tsc, eslint and the tests see neither. After a move, run the server and
watch for an esbuild resolve error or an `ENOENT`.

**It is not a test.** Nothing here gates anything or runs in CI. The module's
test suites, once written, are what say whether it is correct, and the corpus
check among them what holds every program to its directory. This is for looking.

## Stages

The page probes `read`, `collectDemands`, `makeLevel` and `findLowestLevel` on
load and says which are implemented. A stage that still throws shows "not
implemented" in the strip at the top and on each level's card, each with its
message, and in the lowest-level and demands panes; the page shows real verdicts
as each lands. The source and the corpus pick are kept in `sessionStorage`, so
the reload after a save shows the same program again. A source that does not
read consults no level: the page lists the reader's failures instead.

## Files

| file               | what                                                                                    |
| ------------------ | --------------------------------------------------------------------------------------- |
| `dev-server.mjs`   | bundles the levels, the reader and the corpus, serves this directory, reloads on save   |
| `index.html`       | the page: source and corpus picker, the lowest level, each level's verdict, the demands |
| `levels.bundle.js` | not a file — the dev server serves it from memory                                       |
