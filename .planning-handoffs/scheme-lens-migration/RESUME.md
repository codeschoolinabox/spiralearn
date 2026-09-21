<!-- TRANSITIONAL — the campaign's working record. Delete when the campaign
closes; nothing here is end-state documentation. -->

<!-- cspell:ignore scheming skimming sexp sexps icicle skyline scrub jazzy globe -->
<!-- cspell:ignore behaviour behavioural normalises colour unstaged -->

# RESUME — the Scheme lens migration

**The campaign's durable record, inside git.** It exists because everything
below previously lived **only** in a plan file under `~/.claude/plans/`, which
is outside the repository — so the SHA list AR-5 requires was a single point of
failure, and `git grep` could not see any of it. A cold-read validation caught
that; this file is the fix.

**The plan file is still the operational document** — it carries the full
increment plan, the environment traps and the 0.3 checklist. This file carries
what must survive losing it.

## Where this stands

**Increment 2 (the drawings), Phase 0 steps 0.1 and 0.2: DONE and committed.
AR-1 closed. Next is 0.3.**

| increment                                                 | state                                                        |
| --------------------------------------------------------- | ------------------------------------------------------------ |
| 1 — `lenses/lib/scheme/`, the React-free core             | **done**, AR-5 closed                                        |
| 2 — `lenses/lib/scheme-drawings/`, the drawings and shell | **0.1 + 0.2 done**; 0.3 next, then AR-2, then the human gate |
| 3 — the exemplar lens                                     | not started                                                  |

## The SHA list — what AR-5 reviews

⚠ **AR-5 takes this list, not a `baseline..HEAD` range.** Foreign commits land
between ours continuously; three landed during 0.1/0.2 alone.

| SHA        | what                                                                                                                  |
| ---------- | --------------------------------------------------------------------------------------------------------------------- |
| `f6e930a9` | froze the bench at `bench/` — 44 files, 21,703 lines, sha256 manifest                                                 |
| `99812030` | increment 1 Phase 0                                                                                                   |
| `ca996488` | increment 1 Phase 1                                                                                                   |
| `b3075103` | rulings R1 and R2 recorded; the drawings subtree renamed. **Baseline SHA for increment 2**, recorded at plan approval |
| `8ecd5625` | increment 2, Phase 0 steps 0.1 + 0.2 — 24 files, 2,519 insertions                                                     |
| `cbfdbb7f` | a citation resolved to nothing; depth corrected                                                                       |
| `cc2c3ea7` | the contract made buildable; this file added                                                                          |

**Not ours**, though they sit between: `c45f4811`, `ea79e20c`, `34e30e18`,
`20f8d2d7`.

⚠ **This table always lags by one — its own commit.** Do not trust it as
complete; **recover the list by path**, which is exact:

```bash
git log --format='%h %ad %s' --date=short -- \
  "*lenses/lib/scheme*" ".planning-handoffs/scheme-lens-migration*"
```

Verified 2026-09-21: returns **exactly** the campaign's commits — no misses, no
foreign ones. ⚠ **Grepping subjects does NOT work** and was tried first: it
missed three of seven, because not every subject names the module, and it
returned a Track B commit as a false positive. ⚠ **After the refactor, fix the
glob** — find the module's new path with
`git ls-files | grep -i scheme-drawings` and substitute.

## Rulings of record

Each is written into the document it governs, per § Ruling provenance. Find them
with the flattened grep below, **not** a plain one.

| #   | ruling                                                                                                                                                                                                                                                                          | recorded in                                |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------ |
| R1  | the subtree is `scheme-drawings/`; the types are `Drawing`/`DrawingProperties`                                                                                                                                                                                                  | `lenses/lib/README.md`, `scheme/README.md` |
| R2  | a quoted form IS a level; depth stays as it is                                                                                                                                                                                                                                  | `scheme/LOSS-LEDGER.md` § Closed, item 7   |
| —   | `scheme-drawings/` may hold JSX; no sibling may                                                                                                                                                                                                                                 | `lenses/lib/README.md`                     |
| —   | `lenses/lib/scheme/` may import the lexer's `scan`                                                                                                                                                                                                                              | `lib/scheming/lib/README.md`               |
| 1   | absence is a **target union** — `at` a path, or `before` a parent and index. `before` is **elements-only**: in Scheme a pair's car and cdr always hold something and the empty list is a _value_, so absence is a property of a **comparison between two trees**, not of a tree | `scheme-drawings/README.md` § The contract |
| 2   | the reveal channel is carried **open** into increment 3; `focus` does not discharge it, because focus hides everything else and reveal does not                                                                                                                                 | `scheme-drawings/README.md` § Open         |
| 3   | the crossing's result **widens to carry its reason** — an announcement cannot be rendered from nothing. ⚠ reaches into the committed increment 1 and owes ledger rows                                                                                                           | `scheme-drawings/README.md`, obligation 4  |
| 4   | two thirds of `shell/` is lens-generic and **provisionally homed**, with its exit condition                                                                                                                                                                                     | `shell/README.md`                          |

⚠ **A plain `git grep` for a ruling UNDER-REPORTS.** Prettier's
`proseWrap: "always"` splits `human ruling 2026-09-19` across lines in the
ledger, so the line-anchored search misses R2 entirely. Flatten first:

```bash
git grep -h "" -- <file> | tr '\n' ' ' | tr -s ' ' | grep -o "human ruling [0-9-]*"
```

⚠ **Scope any repo-wide ruling search**, or foreign campaigns drown it —
unscoped it returns hundreds of hits across dozens of files, most of them
another campaign's:

```bash
git grep -n "human ruling 2026-09" -- \
  "*lenses/lib*" .planning-handoffs/scheme-lens-migration
```

## Settings

```text
work: software · twin-doc: <re-ask> · ceremony: full · prospective
```

- **`ceremony: full` is increment 2 only**, raised by the human from the
  campaign's standing `medium`. It returns to `medium` afterwards. The agent
  never states it and never lowers it.
- **`twin-doc` is re-asked every session**, never carried in a plan file.
  Increment 2's `ux/` documents are committed, so the _tree_ is now the answer
  and silence leaves them standing — but ask anyway.
- **`prospective` always**; `retrospective` is blocked outright.

## Finding things after a refactor

A whole-codebase refactor was expected immediately after 2026-09-21, changing
paths and nothing else.

```bash
git ls-files | grep -i "scheme-drawings/README.md"              # the module
git ls-files | grep -i "scheme/types.ts"                        # increment 1
git ls-files | grep -i "scheme-lens-migration/bench/README.md"  # the frozen source
git grep -ln "may hold JSX"                                     # the JSX ruling
```

**Has the refactor landed?** Compare what those return against the paths in the
SHA list's own commits:

```bash
git show --stat --name-only 8ecd5625 | grep README.md | head -3
```

If today's `git ls-files` puts the module somewhere else, it has. **If the paths
still match, it has not — do not invent a move.**

## What 0.3 owes

`types.ts` · ten `DOCS.md` with Mermaid data flows · the full ZOMBIES suites
committed **skipped** · ledger amendments · then **AR-2** · then the **human
gate**.

**Build `types.ts` from `scheme-drawings/README.md` § The contract.** It
enumerates both types whole and is already AR-1-reviewed. Do not re-derive the
field list from the bench.

**The ledger is amended in place**, by human ruling — `scheme/LOSS-LEDGER.md`
gains increment 2 rather than a second ledger being opened. Its Scope line says
"increment 1 only" and must change; open item 3's 75/720 is superseded by
626/5,760; the `Projection`/`ConsProjection` rows say TRANSPORT where the tree
publishes `Shape`/`ConsShape`.

**A fifth open item nobody had recorded:** `icicle` knowingly fails the skeleton
obligation, and the bench asked for a ruling that was lost in transport.

## Link repair, for whoever moves this subtree

**Nothing mechanical checks links under the content tree.** `check-governance`'s
corpus is root `*.md` + `.claude/**` + `scripts/**`; content trees are
permanently out. One broken link shipped in `8ecd5625` and was caught only by a
script. The repo's real checker — `scripts/lib/check-governance/links.mjs` —
validates anchors too and is a better instrument than a hand-rolled grep; it is
corpus-scoped, so point it at the subtree rather than trusting the default
corpus.

**Measured 2026-09-21 by resolving every link to its target** — not by counting
link strings, which undercounts, because the same `../README.md` string resolves
inside the subtree from one depth and outside it from another:

|                                                          | instances |
| -------------------------------------------------------- | --------- |
| **inside** the subtree — survive if it moves as one unit | **94**    |
| **escaping** — every one needs repair on a depth change  | **26**    |

The 26, by target: `scheme/LOSS-LEDGER.md` 8 · `scheme/README.md` 6 ·
`scheme/types.ts` 4 · **`lenses/lib/README.md` 3** · the frozen bench 3 ·
`lenses/types.ts` 1 · `spellme/README.md` 1.

⚠ The three into `lenses/lib/README.md` are the parent that **carries the JSX
exemption licensing this subtree**, and are the easiest to miss because their
link string is identical to 26 others that resolve internally.

⚠ **`./DOCS.md` (10 files) and `../types.ts` (9 files) will report as broken and
are NOT defects** — they are correct forward references to 0.3 artifacts. Do not
"fix" them by deleting the links.

## Navigation

The frozen source: [`bench/README.md`](./bench/README.md). What did not migrate,
and why: [`not-migrated/README.md`](./not-migrated/README.md) — note
`is-cons-pair` there is **retired**, not deferred, while `abbreviate-leaf` is
owed to increment 2. The campaign baseline: [`BASELINE.md`](./BASELINE.md).
