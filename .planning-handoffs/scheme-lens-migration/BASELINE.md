# Migration baseline — measured 2026-09-18

The state of the tree the Scheme lens migration starts from. AR-5 reads this to
tell **our** drift from drift that was already here.

## Baseline SHA

```text
f9b64d0236b69908154a703317db081c34799005
```

⚠ **Not `04050bb0`.** That was HEAD when this session began exploring; the
`reading/` campaign committed `f9b64d02` (_"fix: a datum path's maximum length
is 2d+3, not 2d"_) during the planning phase. A peer session is actively
committing to this worktree. Re-read HEAD before every commit; never
`git add -A`; always commit with an explicit pathspec.

## `npm run validate` is red at baseline, and has been

`validate` = `typecheck && lint && format:check && test`. Four of its five
sub-gates fail on untouched code. **This campaign therefore cannot be gated on
`npm run validate` passing** — the plan's original wording. It is gated on a
**delta**: our paths clean, and none of the counts below worse.

| gate                         | baseline                                                               | where                                                                                                                                                                                                                                 |
| ---------------------------- | ---------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `typecheck` (`tsc --noEmit`) | **9 errors**                                                           | all 9 in `src/lib/embody/language-levels/just-enough-javascript/aithor/tests/` — a WIP tree. `tsconfig.json` includes only `src/**`, so `.planning-handoffs/` is out of scope by construction.                                        |
| `lint:js` (eslint)           | **240 errors · 347 warnings** (586 errors counted per-file incl. docs) | 137 `src/lib/embody` · **78 `src/lib/study-lenses`** · 42 `src/plugins/study-lenses` · 37 `src/lib/utils` · 11 `src/lib/snippetry`; the rest in `.translationing/` and loose docs                                                     |
| `lint:md` (markdownlint)     | **~30 errors**                                                         | `spiralearn/**` and `src/lib/embody/**`; `lint:md` is in `lint`, not in `format:check`                                                                                                                                                |
| `lint:mdx`                   | **PASS**                                                               |                                                                                                                                                                                                                                       |
| `lint:names` (ls-lint)       | **PASS**                                                               | covers only `spiralearn/` and `.github/` — never `src/`                                                                                                                                                                               |
| `format:check` (prettier)    | **11 files**                                                           | incl. `DEV.md` itself, `.claude/settings.local.json`, three `socratize-quiz-reenrichment/archive/` docs, and **`src/lib/study-lenses/lenses/lib/scheme/README.md`** — the one file in the list that is ours, fixed when 0.1 amends it |

⚠ `eslint.config.mjs`'s Zone 2d comment claims _"The clean study-lenses/ tree
already satisfies all of them (0 violations)"_. **Measured today: 78 eslint
errors under `src/lib/study-lenses/`.** The comment is stale. Not this
campaign's to fix, but do not rely on it.

## ⚠ Two eslint invocations, two different numbers

`lint:js` is `eslint "**/*.{js,mjs,jsx,ts,tsx}"` — **code only**. `eslint .`
additionally lints markdown and walks directories differently, and the two
disagree by tens of findings on the same tree. A count from one is not
comparable to a count from the other, and comparing across them manufactures a
delta that is not there — which happened once during increment 1 and cost a
detour.

**Compare only like with like**, and say which command produced a number. A
measurement in a throwaway `git worktree` is also not comparable: without a real
`node_modules` the type-aware rules do not all run, so it under-reports.

`src/lib/study-lenses` measured **43 errors** under the `lint:js` glob and
**78** under `eslint .` on the same tree `[measured: 2026-09-18]`. Both are
true; neither is the other's baseline.

## The gate this campaign actually runs

Per increment, scoped to the paths it touches:

```bash
npx tsc --noEmit                                    # 9 errors, unchanged
npx eslint <our paths>                              # must be 0
npx prettier --check <our paths>                    # must be 0
npx vitest run <our paths>                          # must be green
```

Plus a repo-wide re-measure of the table above, reported in the AR-5 hand-off.
**A count that grew is ours until proven otherwise.**

## Exclusions added for the frozen archive

`.planning-handoffs/scheme-lens-migration/bench/` was never prettier-formatted
and holds a `types.ts` that eslint's parser rejects outright. Reformatting it
would break every byte-for-byte citation the loss ledger makes, so it is ignored
in both `.prettierignore` and `eslint.config.mjs`'s global ignores, each with
its reason. `tsconfig.json` needed no change. Verified after patching: **0
findings from either tool inside the archive; prettier's repo-wide failure list
returned to the same 11 files.**
