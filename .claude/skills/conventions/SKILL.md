---
name: conventions
description:
  The code and test conventions — exports, types and where each kind lives,
  functions and module load, folder signals and the index door, naming, imports
  and comments, deep freeze and data shapes; how tests are organised (one file
  per kind of test), named and written — and which of them lint enforces, and
  where. Load before writing or reviewing code or tests.
---

# conventions

> This codebase is designed to be accessible for first-time contributors and
> less experienced developers. Conventions prioritize learnability,
> debuggability, and consistency over brevity or "idiomatic JS."

## Conventions Summary

| Situation                       | Convention                                                                                                                                                           |
| ------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Non-trivial function            | Named `function` declaration                                                                                                                                         |
| Inline callback (trivial)       | Arrow OK: `user => user.id`, `n => n > 0`                                                                                                                            |
| Arrow assigned to variable      | **Not allowed** — use named `function` declaration                                                                                                                   |
| Arrow with body block `{}`      | **Not allowed** — use named `function` declaration                                                                                                                   |
| Callback (non-trivial)          | Extract as named `function`, pass by name                                                                                                                            |
| Hoisting below call site        | Encouraged for readability                                                                                                                                           |
| `this` keyword                  | **Banned** (functional codebase)                                                                                                                                     |
| Classes                         | **Banned** (exception: error classes in `/errors`)                                                                                                                   |
| Error handling                  | Use base error class for catch-all                                                                                                                                   |
| Mutable closures                | **Banned**                                                                                                                                                           |
| Immutable closures              | OK (e.g. currying over cached config)                                                                                                                                |
| Method shorthand in objects     | Allowed (`{ process() {} }`)                                                                                                                                         |
| Variable bindings               | Prefer `const`; `let` only when reassignment needed                                                                                                                  |
| Export                          | Function files: inline `export default function` at top. Constant files: define first, `export default` at bottom (file-kind signal)                                 |
| Import paths                    | Always include `.js` extension                                                                                                                                       |
| Multiple things from one file   | Split into separate files                                                                                                                                            |
| Destructured object params      | Default empty object: `{ ... } = {}`                                                                                                                                 |
| Boolean functions               | Prefix with `is`/`has`/`can`/`should`                                                                                                                                |
| Return values (objects/arrays)  | Deep freeze (clone+freeze for external, freeze-in-place for own)                                                                                                     |
| Shape of frozen/serialized data | Plain object (`Record`, string keys) + arrays — never `Map`/`Set`/`Date` ([§ 13. Deep Freeze Return Values](./codebase-conventions.md#13-deep-freeze-return-values)) |

Read codebase-conventions.md before your first code edit in a session — the
summary is not the whole rule. The full rules, with examples, are in
[codebase-conventions.md](./codebase-conventions.md):
[1. Export Conventions](./codebase-conventions.md#1-export-conventions) ·
[2. Type Location Convention](./codebase-conventions.md#2-type-location-convention)
· [2.5. When `any` is OK](./codebase-conventions.md#25-when-any-is-ok) ·
[2.6. Using `eslint-disable` Comments](./codebase-conventions.md#26-using-eslint-disable-comments)
·
[3. Object-Threading Pattern](./codebase-conventions.md#3-object-threading-pattern)
·
[4. Pure Functional Approach](./codebase-conventions.md#4-pure-functional-approach)
·
[5. Error Handling Strategy](./codebase-conventions.md#5-error-handling-strategy)
· [6. Function Conventions](./codebase-conventions.md#6-function-conventions) ·
[7. No `this` Keyword](./codebase-conventions.md#7-no-this-keyword) ·
[8. No Mutable Closures](./codebase-conventions.md#8-no-mutable-closures) ·
[9. Method Shorthand, Default Empty Object, const](./codebase-conventions.md#9-method-shorthand-default-empty-object-const)
· [10. Naming](./codebase-conventions.md#10-naming) ·
[11. Imports, Types, Comments](./codebase-conventions.md#11-imports-types-comments)
· [12. Readability Patterns](./codebase-conventions.md#12-readability-patterns)
·
[13. Deep Freeze Return Values](./codebase-conventions.md#13-deep-freeze-return-values).
The worked readability examples are in [readability.md](./readability.md), the
test conventions in [testing.md](./testing.md), and the LLM anti-patterns and
the pre-proposal checklist a self-review runs in
[self-review.md](./self-review.md). What a folder's files signal, and the one
contract a folder carries, are in
[§ Folder signals and the index door](./codebase-conventions.md#folder-signals-and-the-index-door);
one test file per kind of test is in
[testing.md § One test file per test type](./testing.md#one-test-file-per-test-type).

A file under `src/` is changed with the Edit and Write tools. A mechanical
change to code across five or more files may be made by a script — the human's
exemption — on the conditions of
[`.claude/hooks/README.md` § Roster — the governance-guard](../../hooks/README.md#roster--the-governance-guard),
item 12.

## What lint enforces, and where

This is the one map of which conventions lint enforces, and where; DEV.md's
linting sections point here. Lint checks some conventions, in some trees only;
everywhere else the prose is the whole rule. Run `npx eslint <file>` on every
file you write, and read the scope before trusting a clean run.

- In `src/**/*.ts` and `src/**/*.tsx` ("Zone 2b" of `eslint.config.mjs`):
  default exports only (`import/no-named-export` — off for `types.ts`,
  `*.types.ts` and `types/*.ts`, for test files, and for the `index.ts` files
  under `src/lib/` and `src/plugins/`); `type` over `interface`
  (`@typescript-eslint/consistent-type-definitions`); no `this`
  (`functional/no-this-expressions`, `no-invalid-this`); no classes — use
  factory functions (`functional/no-classes` — off, with the `this` rules, in
  `errors` folders and in `create-enforcement-error.ts`); implicit-return arrows
  (`arrow-body-style`); `const` (`prefer-const`, `no-var`); method shorthand
  (`object-shorthand`); no parameter reassignment — create new bindings
  (`no-param-reassign`); template literals over `+` (`prefer-template`); no
  `switch`, and no `.ts` extension on an import (`no-restricted-syntax`); import
  order (`import/order`); a space after `//` (`spaced-comment`); kebab-case file
  names (`unicorn/filename-case`); immutable data (`functional/immutable-data`,
  a warning, with `**.current` — React refs and ref-likes — exempt); `any`
  (`@typescript-eslint/no-explicit-any`, a warning). The rationale behind
  `arrow-body-style` and the other rules is in
  [DEV.md § Teaching Moments for Linting Errors](../../../DEV.md#teaching-moments-for-linting-errors).
  Beside these, lint holds the bug-catchers: typescript-eslint's recommended
  sets and the unicorn and sonarjs rules that catch a defect (the
  `keepsBugCatchers` filter and its `BUG_CATCHING_SUGGESTIONS` list in
  `eslint.config.mjs`); pure-shape rules — complexity, nesting, naming style,
  modern-API preferences — are off, the human's choice, but for four kept while
  eslint-disable comments name them (`SHAPE_KEPT_FOR_IN_TREE_DISABLES`).
- Seven shape rules have safe fixers: `import/order`, `prefer-const`, `no-var`,
  `object-shorthand`, `prefer-template`, `spaced-comment` and
  `@typescript-eslint/consistent-type-definitions`, with `arrow-body-style` for
  a body that is one `return`. Under `src/lib/study-lenses/**` the static gate
  runs `npm run lint:fix:study-lenses -- <files>` on your own files, before
  prettier, tsc and eslint
  ([`phase-0` § The static gate](../phase-0/SKILL.md#the-static-gate)) — never
  `eslint --fix`, which a hook denies.
- In test files there (`*.test.ts`, `*.test.tsx`, `tests/**`), the same minus
  `arrow-body-style`, `functional/immutable-data`,
  `@typescript-eslint/no-explicit-any`, and `no-unsafe-assignment`,
  `no-unsafe-call`, `no-unsafe-member-access` and `no-unsafe-return`
  (`no-unsafe-argument` stays on).
- `src/lib/study-lenses/**` adds a description on every `eslint-disable` comment
  (`@eslint-community/eslint-comments/require-description`), and the type-safety
  rules — `no-explicit-any` and the `no-unsafe-*` family among them — as errors
  — in test files the five the test-file bullet names stay off.
- `scripts/**/*.ts` and `eslint-rules/**/*.ts` get typescript-eslint's
  recommended rules only, `prefer-const` among them as an error, and the
  test-file exceptions, and the one testing.md rule below, apply to their test
  files too.
- Files matching `**/*.js`, `**/*.mjs` or `**/*.jsx` — `scripts/**/*.mjs` among
  them — get only `no-undef`, `no-var`, `eqeqeq` and `no-duplicate-imports` as
  errors and `prefer-const` as a warning.
- Outside `src`, every convention those last two bullets do not name is
  prose-only — except directory and code file names under `spiralearn/`, which
  ls-lint holds to kebab-case (`.ls-lint.yml`).
- No rule checks, anywhere: the `.js` extension on imports (`import/extensions`
  is off, despite the rule name suggesting otherwise; `src` only rejects a `.ts`
  one), no barrel files, one concept per file
  ([DEV.md § Directory Structure](../../../DEV.md#directory-structure)), `= {}`
  on destructured parameters, verb-first names and `is`/`has`/`can`/`should`
  predicates, arrows assigned to variables, no mutable closures, object
  threading, error classes, deep freeze and plain-object data shapes, comments
  that say why, comments that name no task, named functions (stack traces,
  hoisting), and `for-of` over `.forEach` for side effects (methods for
  transforms).
- No rule checks the type and folder rules either: one type per `types/` file,
  plain shapes there, or the index door.
- One lint rule checks [testing.md](./testing.md), in every test file:
  `vitest/no-conditional-in-test` errors on an `if` directly in a `test`/`it`
  body (§ Minimal Logic in Tests) — not a ternary, a loop, a `try`, a nested
  `if` or one in a helper or hook — save in the files that held one when it
  arrived (`CONDITIONAL_IN_TEST_PREEXISTING` in `eslint.config.mjs`). The rest
  of testing.md is prose-only. The eslint block for test files declares vitest's
  globals (`describe`, `it`, `test`, `expect`, `vi` and the hooks), so lint
  passes a test that never imports them; vitest, which sets no `globals`,
  rejects it, and so does tsc under `src/`.
