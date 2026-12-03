# study-lenses-axes

An ESLint rule that holds the import boundary of the study-lenses package
(`src/lib/study-lenses/`) by folder shape alone. It names no language, module or
evaluator. Where a file sits decides what it may import: the first folder of its
path, and whether an import reaches down into another directory's shelf. A
language, module or evaluator added under the axes is held from its first file,
with no list to edit.

It judges two things. First, the shelf rule, **up-or-across**, on every import
in the package. Second, the two axes, `evaluators/` and `embodiments/`: what a
file on either may import, refused by default, and what the legacy `languages/`
folder may take from them. The lint config's `import/no-restricted-paths` zones
keep the rest of the boundary
([DEV.md § Module Boundaries](../../DEV.md#module-boundaries)):

- `contracts/` imports only `contracts/`, and no framework;
- the package `components/` edges — but for an axis importer's, which this rule
  refuses;
- the two languages left under `languages/` stay apart.

## Glossary

- **package path** — a file's path inside the study-lenses package, relative to
  its directory, with POSIX separators: `evaluators/minimal/total/index.ts`.
- **root** — a package path's first folder, compared as a whole name.
  `evaluators-extra/` is not `evaluators/`, and `languages/js/evaluators/x.ts`
  is on `languages`. A file at the package's top has no root (`''`).
- **deprecated tree** — a root whose name ends in `-deprecated`
  (`evaluators-deprecated/`). It is not the package's own, and the rule gives no
  verdict on an import into or out of one.
- **axis** — the roots `evaluators/` and `embodiments/`. Their members are found
  by shape: a language's folder, its evaluators or embodiment modules, and
  theirs, at any depth.
- **shelf** — a `lib/` or `components/` directory, the shared machinery of the
  directory that holds it (the package README's glossary, **shelf**).
- **up-or-across** — the shelf rule. An importer takes from its own and every
  enclosing directory's shelves, or from a sibling's public surface. It never
  reaches down into a sibling's shelf (the package README's glossary). The
  existing pure function in
  [`../study-lenses-shelves.mjs`](../study-lenses-shelves.mjs) judges it.
- **public surface** — a directory's `index.ts`, its `types.ts` or a file of its
  `types/`, as the package README's glossary gives it. The conventions' index
  door says the same of a folder with an `index.*`: an outside file enters it
  through that file, or takes its types. This rule refuses only shelves (§
  Limits).
- **import edge** — one import between two files of the package: the importer's
  package path and the target's, as its specifier names it.
- **verdict** — what the rule says of an edge: allowed, refused for a shelf, or
  refused for an axis. A shelf refusal names the outermost shelf the importer
  cannot reach; an axis refusal names both roots. Not a level's verdict, the
  package's word for a level's answer.
- **dated exception** and **listed edge** — the two ways the boundary lets a
  reach into a shelf through by name, both kept in the lint config. A dated
  exception is a leaf of a region's top-level `lib/`, named for the regions that
  may take it, each to be retired. A listed edge is one exact file one module
  directory may take.

## The rule

In order; the first row that applies decides
([`judge-import.mjs`](./judge-import.mjs) states each exactly):

| Importer root                  | Target                                              | Verdict                         |
| ------------------------------ | --------------------------------------------------- | ------------------------------- |
| either is in a deprecated tree | anything                                            | allowed — not the package's own |
| any                            | down into a sibling's shelf, no exception naming it | refused — shelf                 |
| `evaluators/`                  | `evaluators/`, `contracts/`, `lib/`                 | allowed                         |
| `evaluators/`                  | `components/`, `embodiments/` or anything else      | refused — axis                  |
| `embodiments/`                 | `embodiments/`, `evaluators/`, `contracts/`, `lib/` | allowed                         |
| `embodiments/`                 | `components/` or anything else                      | refused — axis                  |
| `languages/`                   | `evaluators/` or `embodiments/`                     | refused — axis                  |
| any other                      | anything else                                       | allowed — no verdict            |

So any evaluator imports any evaluator, of any language and at any depth. Any
embodiment module imports any embodiment module, shared folder or evaluator of
any language; so does what a language's folder under `embodiments/` shares (its
`types/`, its `catalogs/`). None reaches into another's shelf. A piece another
language needs is published on its directory's public surface, or a folder of
its own with an `index.ts`. If it knows no language, it moves to the package's
`lib/`.

## What a developer sees

A lint error on the import's specifier, from `npm run lint` and the editor, in a
file ESLint lints under `src/lib/study-lenses/`:

- `shelf` — "`<importer>` reaches down into `<shelf>/`, a shelf private to the
  directory that holds it. Import that directory's public surface (its index.ts,
  its types.ts or a file of its types/), or move what both need to a shelf both
  reach (up-or-across)."
- `axis` — "A file on `<root>/` never imports from `<root>/` (or the package's
  top): evaluators/ imports only evaluators/, contracts/ and lib/; embodiments/
  also embodiments/; languages/ imports neither."

The exact text is the rule's `meta.messages` ([`index.mjs`](./index.mjs)). No
fix and no suggestion is offered: where a file belongs is a design decision.

## How it runs

A function marked `(planned)` under § Files is a stub until it is implemented.
Until the rule is wired, the lint config's generated zones and their hand-kept
lists hold the boundary, the axes' older, closed rules among them.

- **The rule** (planned), [`index.mjs`](./index.mjs), is to be wired in
  `eslint.config.mjs` for `src/lib/study-lenses/**/*.{ts,tsx}`. Its one option
  object holds the package's directory as an absolute path and the exceptions:
  the regions they name, the dated exceptions and the listed edges.
- **The tree test** (planned), in
  [`tests/judge-import.git.test.ts`](./tests/judge-import.git.test.ts), judges
  every import of every tracked code file of the package with the same verdict.
  It and the shelf test are the only checks that see the files ESLint ignores;
  it alone judges the axes there. It sits in a file of its own because it reads
  the tracked files through git, which Stryker's sandbox lacks. A mutation run
  scoped to `tests/judge-import.test.ts` loads only the example tests.
- **The cycle check**, configured at the wire-up, is `import/no-cycle` from
  `eslint-plugin-import`, on the two axes' files. With any evaluator importing
  any other, two of them can import each other in a loop. It needs two settings
  on those files, or it reads no `.ts` dependency and reports no cycle,
  silently: `import/extensions` `['.ts', '.tsx']` and `import/parsers`
  `{ '@typescript-eslint/parser': ['.ts', '.tsx'] }`. It ignores type-only
  imports by design: a cycle of types alone has no run-time effect.

## Limits

- **Public surface is not linted.** The rule refuses shelves. An import of a
  sibling's file that is outside its public surface, and in no shelf, passes: a
  sibling's `build.ts`, say.
- **An evaluator and a notional machine look alike by shape**: both are folders
  with an `index.ts` under `evaluators/`. "A lens imports a machine, never an
  evaluator" is not held here.
- **Only `./` and `../` string specifiers are judged.** An alias into the
  package (`@site/src/lib/study-lenses/…`), a bare `.` or `..`, and a computed
  specifier (`import(where)`) are not. The tree test reads with
  `ts.preProcessFile`, so it also reads a template literal with no substitution
  (``import(`./a.js`)``), which the rule does not.
- **No file is read and nothing is resolved.** A specifier is judged by its
  path: `./a.js` naming `a.ts` keeps `.js`, and a missing target is judged all
  the same (`tsc` refuses it). A directory specifier stays the directory, but
  for one named `lib` or `components`, judged as the shelf it names.
- The folder names `lib` and `components` are shelves wherever they sit: an
  evaluator or a module may not take either name.

## Files

[`DOCS.md`](./DOCS.md) is the architectural sketch, and
[`types.mjs`](./types.mjs) holds the types. The functions:

- [`to-import-edge.mjs`](./to-import-edge.mjs) locates an import;
- [`judge-import.mjs`](./judge-import.mjs) judges it (planned);
- [`index.mjs`](./index.mjs) is the rule (planned).

`npm run typecheck:scripts` checks the JSDoc types.
