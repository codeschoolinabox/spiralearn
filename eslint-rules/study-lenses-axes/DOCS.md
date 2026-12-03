# study-lenses-axes — architectural sketch

> Written in Phase 0, before implementation. Each function's implementation is
> held against this document — not what the code does, but what shape it takes.
> The vocabulary is [README.md § Glossary](./README.md#glossary).

## Execution phases

1. **Read** (sync, where the rule reads from ESLint) — take the importing file's
   absolute path and the specifier as written. This holds for each form that
   names a module by a string literal, a type-only one included. Input: one
   syntax node of the linted file. Output: an importing file and a raw
   specifier.

2. **Locate** (sync, pure, throws on a relative path) — turn the importing file
   and the specifier into an import edge between two package paths. It is path
   arithmetic alone: no file read, nothing resolved, a `?query` dropped. A
   specifier that names no file of the package — a package name, a path leaving
   the package — gives no edge, and the import is not judged. Input: an
   importing file, a raw specifier and the package's directory. Output: an
   import edge, or none.

3. **Judge** (sync, pure) — the edge's verdict. It asks, in order: is the edge
   out of scope; does it reach down into a sibling's shelf no exception names;
   what do the axis rules say of its two roots. An importer on an axis is
   refused by default. Input: an import edge and the exceptions. Output: a
   verdict.

4. **Report** (sync) — a refusal becomes one lint error on the specifier, with
   the shelf or the two roots in its message. Input: a verdict. Output: a lint
   error, or nothing.

The tree test runs phases 2 and 3 over every tracked import of the package,
which is how files ESLint ignores are judged too.

## Data flow

```mermaid
flowchart TD
    A[an import in a linted file<br/>importing file + raw specifier] -->|locate<br/>pure, path arithmetic, throws on a relative path| B{a file of the package?}
    B -->|no: a package name, or outside the package| N[no verdict]
    B -->|yes| C[import edge<br/>two package paths]
    C -->|judge<br/>pure, out of scope first, then shelf, then axis| D[verdict]
    D -->|allowed| N
    D -->|refused| E[lint error on the specifier<br/>shelf, or the two roots]
    T[every tracked file of the package<br/>its relative specifiers] -->|locate| C
```

## Structural constraints

- Locate and Judge are pure functions of their inputs: they read no file, ask no
  resolver, keep no state between imports, and return frozen values.
- Nothing in Judge names a language, a module or an evaluator: every decision is
  a root, compared as a whole folder name, or a shelf the shelf judgement finds.
  A list of members is a design error here.
- The shelf judgement is the package's existing one, with its dated exceptions
  and listed edges — the shelf test's — reused, never restated.
- Refused by default on the axes: a target root the rule does not name for an
  axis importer is refused.
- Loud failure on a relative path handed to Locate: the rule resolves the linted
  file against ESLint's working directory before it calls Locate.
- The rule's options are required and strictly shaped; the exceptions come from
  the lint config, which keeps them.

## Out of scope

- The zones that stay in the lint config: `contracts/` and its framework block,
  the package `components/` edges, the two languages left under `languages/`
  kept apart.
- Import cycles: `import/no-cycle`, configured beside the rule.
- Whether an import enters a folder by its public surface (the index door), or
  tells an evaluator from a notional machine.
- Package specifiers, and files outside the package.
- An import into or out of a deprecated tree — a top-level folder whose name
  ends in `-deprecated`.
