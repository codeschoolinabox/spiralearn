# Developer Guide

Internal architecture, conventions, and implementation details for contributors.
This file had one companion reference file, DEV-READABILITY-PATTERNS.md, now
removed; its worked examples live in the `conventions` skill
([readability.md](./.claude/skills/conventions/readability.md)). A section earns
its own `DEV-*.md` companion only when it is ≥150 lines, dominated by worked
before/after code examples (not a rules list), and already headline-summarized
in every governance file that cites it (so no citation loses its target) — that
file was the only example; don't split further without meeting that bar.

## Table of Contents

Each entry is tagged for when it's needed. **(core)** — read whenever you touch
this area; every phase. **(reference)** — consult only for the task named; skip
otherwise.

- [Architecture Overview](#architecture-overview) — (core)
- [Codebase Conventions](#codebase-conventions) — (core; the conventions are in
  the `conventions` skill)
  - [12. Readability Patterns](#12-readability-patterns) — (reference: full
    guide with worked examples is the `conventions` skill's
    [readability.md](./.claude/skills/conventions/readability.md); consult when
    writing or reviewing code style, not required reading up front)
- [Directory Structure](#directory-structure) — (core; the DOCS.md sketch format
  is in the `phase-0` skill's docs-sketch.md, the twin documents in its
  twins.md)
- [Citation and claim conventions](#citation-and-claim-conventions) — (core —
  how docs cite paths and sections, what a repo-state claim must carry, and
  where a ruling has to be recorded to count)
- [Work routing and ceremony](#work-routing-and-ceremony) — (core — what kind of
  work this is, and how heavily it is reviewed; the `twin-doc` value is in the
  `phase-0` skill's twins.md, the settings line's form in the `commit` skill)
- [Development Workflow](#development-workflow) — (core; the commit form is in
  the `commit` skill)
- [Testing Strategy](#testing-strategy) — (core; the test conventions are in the
  `conventions` skill's testing.md, triangulation and ZOMBIES in the `phase-0`
  skill)
- [Incremental Development Workflow](#incremental-development-workflow) — (core
  — the Phase 0-2 workflow skeleton; Phase 0 itself is in the `phase-0` skill,
  the message and body contract in the `commit` skill)
- [Adversarial Review Protocol](#adversarial-review-protocol) — (core: sub-model
  dispatch, and each AR's note saying where its review now runs, with the lines
  the notes leave in force. The protocol's mechanics — how to run a review,
  verdicts, resolution rules, the review nodes and their checklists — are in the
  `adversarial-review` skill and bind you.)
- [Linting Conventions](#linting-conventions) — (core for the command reference;
  Enforced/Manual Review Conventions point to the `conventions` skill's lint
  map; Teaching Moments and the `DOCS-FLAG` definition stay here)
- [Module Boundaries](#module-boundaries) — (reference: consult when adding an
  architectural layer or import-boundary rule)
- [Code Quality Anti-Patterns](#code-quality-anti-patterns) — (pointer only —
  the canonical copy lives in the `conventions` skill's self-review.md)
- [VS Code Setup](#vs-code-setup) — (reference — one-time editor setup)

## Architecture Overview

See [README.md § Architecture](./README.md#architecture) for an overview.
Detailed conventions are in the `conventions` skill, and module boundaries are
documented in sections below.

## Codebase Conventions

The conventions are in
[the `conventions` skill](./.claude/skills/conventions/SKILL.md), with the full
rules and examples in its
[codebase-conventions.md](./.claude/skills/conventions/codebase-conventions.md).
Each heading below forwards to its section there.

### Conventions Summary

[`conventions` § Conventions Summary](./.claude/skills/conventions/SKILL.md#conventions-summary).

### 1. Export Conventions

[`conventions` § 1. Export Conventions](./.claude/skills/conventions/codebase-conventions.md#1-export-conventions).

### 2. Type Location Convention

[`conventions` § 2. Type Location Convention](./.claude/skills/conventions/codebase-conventions.md#2-type-location-convention).

### 2.5. When `any` is OK

[`conventions` § 2.5. When `any` is OK](./.claude/skills/conventions/codebase-conventions.md#25-when-any-is-ok).

### 2.6. Using `eslint-disable` Comments

[`conventions` § 2.6. Using `eslint-disable` Comments](./.claude/skills/conventions/codebase-conventions.md#26-using-eslint-disable-comments).

### 3. Object-Threading Pattern

[`conventions` § 3. Object-Threading Pattern](./.claude/skills/conventions/codebase-conventions.md#3-object-threading-pattern).

### 4. Pure Functional Approach

[`conventions` § 4. Pure Functional Approach](./.claude/skills/conventions/codebase-conventions.md#4-pure-functional-approach).

### 5. Error Handling Strategy

[`conventions` § 5. Error Handling Strategy](./.claude/skills/conventions/codebase-conventions.md#5-error-handling-strategy).

### 6. Function Conventions

[`conventions` § 6. Function Conventions](./.claude/skills/conventions/codebase-conventions.md#6-function-conventions).

#### Arrow Functions: When They're Fine

[`conventions` § Arrow Functions: When They're Fine](./.claude/skills/conventions/codebase-conventions.md#arrow-functions-when-theyre-fine).

#### Named `function` Declarations: Everything Else

[`conventions` § Named `function` Declarations: Everything Else](./.claude/skills/conventions/codebase-conventions.md#named-function-declarations-everything-else).

#### Callbacks Longer Than a Quick Expression

[`conventions` § Callbacks Longer Than a Quick Expression](./.claude/skills/conventions/codebase-conventions.md#callbacks-longer-than-a-quick-expression).

#### File Anatomy: Newspaper Order

[`conventions` § File Anatomy: Newspaper Order](./.claude/skills/conventions/codebase-conventions.md#file-anatomy-newspaper-order).

### 7. No `this` Keyword

[`conventions` § 7. No `this` Keyword](./.claude/skills/conventions/codebase-conventions.md#7-no-this-keyword).

### 8. No Mutable Closures

[`conventions` § 8. No Mutable Closures](./.claude/skills/conventions/codebase-conventions.md#8-no-mutable-closures).

### 9. Method Shorthand, Default Empty Object, const

[`conventions` § 9. Method Shorthand, Default Empty Object, const](./.claude/skills/conventions/codebase-conventions.md#9-method-shorthand-default-empty-object-const).

### 10. Naming

[`conventions` § 10. Naming](./.claude/skills/conventions/codebase-conventions.md#10-naming).

### 11. Imports, Types, Comments

[`conventions` § 11. Imports, Types, Comments](./.claude/skills/conventions/codebase-conventions.md#11-imports-types-comments).

### 12. Readability Patterns

[`conventions` § 12. Readability Patterns](./.claude/skills/conventions/codebase-conventions.md#12-readability-patterns).

### 13. Deep Freeze Return Values

[`conventions` § 13. Deep Freeze Return Values](./.claude/skills/conventions/codebase-conventions.md#13-deep-freeze-return-values).

## Directory Structure

**Convention**: One concept per file, named after its default export.
`kebab-case` for all files and directories. Match filename to export:
`createConfig` → `create.ts`.

### Directory Documentation Convention

> **Superseded for all work** in its `README.md` and `DOCS.md` mandates by the
> `conventions` skill's
> [folder signals](./.claude/skills/conventions/codebase-conventions.md#folder-signals-and-the-index-door);
> what each file holds, below, still applies, and the sketch is held against
> each function's implementation, not a Refactor step.

Every module directory under `src/` has both a `README.md` and a `DOCS.md`; a
container directory has a `README.md` alone (the rule below):

| Content                                             | Where                      | Audience     |
| --------------------------------------------------- | -------------------------- | ------------ |
| API reference (signatures, params, returns, throws) | JSDoc/TSDoc in source      | Consumers    |
| Consumer-facing "why" context                       | TSDoc `@remarks` in source | Consumers    |
| What this module does, how to navigate it           | `README.md` per directory  | Contributors |
| Architecture, design decisions, why this approach   | `DOCS.md` per directory    | Developers   |
| Non-obvious implementation detail                   | Inline `//` comment        | Code readers |

<strong>Rules:</strong>

- Every **module** directory has a `README.md` AND a `DOCS.md`
- A **container directory** — one that holds modules and no machinery of its
  own: `contracts/`, `lenses/`, `languages/`, `languages/<id>/`, the kind
  directories under a language (`lenses/`, `evaluators/`, `levels/`), the `lib/`
  shelves — carries a `README.md` and **no `DOCS.md`**. Its README is written
  for a cold start, detailed enough to carry context for a cold-start agent, not
  just stubby-stubs: which decisions shaped the directory and why each is the
  right choice; what its members are and why each is here; where a reader goes
  next. A `DOCS.md` holds an architectural sketch and a data-flow diagram, and a
  container has no data flow to draw. The package README's glossary entry
  _container directory_ states the same rule (its list omits the kind
  directories under a language, which this rule names; U0 reconciles the entry);
  the eleven READMEs under `src/lib/study-lenses/` written at the layout
  transport's follow-up (2026-09-22) are the reference shape, less the ruling
  citations they carry
  ([§ No task references in module docs or code](#no-task-references-in-module-docs-or-code)).
- A directory that holds a README alone — or a README and a twin — ahead of any
  code is a **module in Phase 0**, not a container (today
  `languages/js/translations/`, `orchestrate/telemetry/` and the nine pieces of
  the Scheme drawings): it owes its `DOCS.md` at step 0.3, not before. A
  directory that holds machinery and no `DOCS.md` is a module in debt, whatever
  its README says.
- A `lib/` whose entries are files rather than module directories is its
  enclosing module's machinery: that module's `DOCS.md` documents it, and it
  owes no README or DOCS of its own. A shelf outside any module — a `lib/`
  directly under a container directory, or a directory on the package's shelf
  such as `src/lib/study-lenses/lib/utils/` — whose entries are single-file
  leaves documents each leaf in its `README.md` and owes no `DOCS.md`; a leaf
  that grows into several files serving one contract becomes a module and owes
  its own.
- `DOCS.md` captures the "why" — tradeoffs, alternatives considered,
  constraints, and the **data flow diagram**
  ([its rules](./.claude/skills/phase-0/docs-sketch.md#data-flow-diagram)) for
  this directory's abstraction level. It is NOT an API reference — JSDoc handles
  that. Hand-maintained: fix it or delete it if it goes stale.
- For **new modules**, DOCS.md is written inside Phase 0 step 0.3 as an
  **architectural sketch**, before any implementation exists. This is the
  structural target the Refactor step is held against. See
  [the `phase-0` skill's docs-sketch.md](./.claude/skills/phase-0/docs-sketch.md)
  for the format.
- Tests directories (`tests/`) are exempt from needing `README.md`
- `README.md` is cross-referenced: parent links down, child links up, siblings
  link to each other
- Public functions have JSDoc/TSDoc in source; no generated-docs pipeline is
  currently wired

**Twin documents** — where each twin lives, what it is named and what each kind
holds are in
[the `phase-0` skill's twins.md](./.claude/skills/phase-0/twins.md).

**Architectural sketch format** — the format, the data flow diagram rules and
the template are in
[the `phase-0` skill's docs-sketch.md](./.claude/skills/phase-0/docs-sketch.md).

<strong>Public function documentation:</strong>

```typescript
/**
 * Creates a config from user input, applying defaults and preset expansion.
 *
 * @param options - User-provided config options
 * @returns Fully resolved config with all defaults applied
 * @throws {ArgumentInvalidError} If options is not an object
 *
 * @remarks
 * The config goes through three stages: shorthand expansion (booleans to full
 * objects), default-filling (missing keys get defaults), and schema validation.
 * The `@remarks` tag is for consumer-facing "why" context that belongs in the
 * generated API docs alongside the signature.
 */
function createConfig(options: UserOptions = {}): ResolvedConfig { ... }
```

#### What goes in docs vs. plans vs. handoffs

**Scope.** This rule governs **package/module documentation** — `README.md`,
`DOCS.md`, `types.ts` files inside source directories. **Governance docs**
(`AGENTS.md`, `CLAUDE.md`, `HUMANS.md`, this file, `CONTRIBUTING.md`,
`CODE-OF-CONDUCT.md`) describe process AS their end-state contract — workflow
rules, AR ceremony, plan discipline — and are out of scope.

Within scope, four kinds of documentation, with strict separation:

- **End-state docs** (`README.md`, `DOCS.md`, `types.ts` per module directory; a
  container directory carries the README alone — § Directory Documentation
  Convention): describe the **intended end state** of the package/module. What
  it IS, not where the work CURRENTLY STANDS.
  - Forbidden: status snapshots, migration-phase notes,
    `(under active development)`, `(will be deprecated)`, `(will be split)`,
    `implementation begins in phase X`, `we tried Y, then migrated to X`
    narratives, and the history of a choice — who ruled it, when, in which
    review or campaign
    ([§ No task references in module docs or code](#no-task-references-in-module-docs-or-code)).
  - Allowed: present-tense rationale (`X is shaped this way because Y`),
    structural constraints
    (`this field is intentionally left unspecified — locking it would foreclose Z`),
    stability classifiers describing the current API tier (`(experimental)`,
    `(deprecated)`, `(internal)` — labels that classify what the API IS).
  - **Architectural sketches** (a Phase 0 prospective `DOCS.md`) ARE end-state
    docs — they describe the intended structural target, written before code
    exists. The "Written Phase 0" framing in the sketch template
    ([docs-sketch.md § Template](./.claude/skills/phase-0/docs-sketch.md#template))
    is a meta-comment to the reader, not part of the contract.
  - **Rationale framing matters**: "X is shaped this way because Y has property
    Z" is end-state. "We considered Y, then chose X" is past-tense process
    narrative — that goes in the commit message or git history. The contract is
    in present tense.
- **Plan files** (per-task scratchpad files; for the Claude Code workflow these
  live at `~/.claude/plans/*.md`, other tools use their own location): context,
  scope, AR cycles, open questions, verification. Ephemeral; deleted or archived
  when the task lands. May contain process narrative as long as it's pruned
  aggressively
  ([HUMANS.md § Plan-clutter discipline](./HUMANS.md#plan-clutter-discipline)
  covers the pruning).
- **Handoff files** (`*-HANDOFF.md` at repo or directory root,
  `.planning-handoffs/*.md` including per-stream `*-notes.md`): per-migration
  coordination scaffolding. Process info, ordered steps, phase splits, status
  snapshots, cross-stream coordination all live here. Handoffs are transitional
  scaffolding, deleted when their migration completes (git history retains
  them); they are never a durable source of truth — the end-state docs are.
- **Git history** (commit messages, `git log`, PR descriptions): what was
  changed and why, captured at commit time. AR-cycle history, rejected
  alternatives, prior attempts, "we tried Y before X" narratives — all go here.
  Not in `DOCS.md`.

**Quick test (when amending an end-state doc):** "does this describe what the
thing IS, or where the work currently STANDS?" The latter goes in a plan,
handoff, or commit message.

**Carve-outs.** CI/coverage badges in `README.md` are end-state representations
of current quality (they update over time but describe what the package's
quality IS); they're fine. Permanent dev/test infrastructure (sandbox programs,
fixtures, test harnesses) is end-state content describing what the package
contains. The forbidden thing is **lifecycle/migration/status narration** — not
"this thing exists" but "this thing is currently in state X of Y".

**Why this matters.** End-state docs are the canonical source of truth that
consumers code against. Process talk in those docs rots — every "(will be
deprecated)" / "(under active development)" note is a hostage to a future
cleanup pass. Process talk also expands the surface a careful reader has to
mentally subtract when reasoning about the current contract. Keep the process
out of the contract.

#### Large-task discipline

Moved to the
[`lossless-editing` skill](./.claude/skills/lossless-editing/SKILL.md#large-task-discipline).

#### Pivot, not summary

Moved to the
[`lossless-editing` skill](./.claude/skills/lossless-editing/SKILL.md#pivot-not-summary).

### Test Organization

[`conventions` § Test Organization](./.claude/skills/conventions/testing.md#test-organization).

## Citation and claim conventions

How this repository's docs point at things, and what a claim about repo state
has to carry. These bind every agent and tool; `AGENTS.md` points in and does
not restate them.

### Path citations

Governance and docs cite content by stable alias (`@utils/`), by concept plus a
discovery command (`git ls-files '<pattern>'`), or by machine-checked
infrastructure path (`.claude/**`, `scripts/**`, root docs). Volatile
source-tree paths in governance prose are rot by construction — they break every
time the tree reorganizes, and the citation outlives the layout it named.

### Section citations

**A `§` citation is a link with a `#fragment`.** The `§` sigil asserts that a
heading exists; the fragment is what makes the assertion checkable.
`scripts/check-governance.mjs`'s `[links]` check verifies every fragment —
cross-file and same-document alike — against the target's real headings. Without
a fragment it verifies only that the file exists, so a wrong section name lands
green.

**The fragment carries identity; the link text is the author's.** `[links]`
verifies the fragment and never reads the link text, so a renamed heading fires
on the dead fragment whatever the text says. Prefer the full heading name —
abbreviate only when the full name would wreck the sentence, as
`[§7](#7-no-this-keyword)` does in
[§ Linting Conventions](#linting-conventions). Qualifiers stay outside the link:

| form          | write it as                                                                                      |
| ------------- | ------------------------------------------------------------------------------------------------ |
| cross-file    | `[DEV.md § Testing Strategy](./DEV.md#testing-strategy)`                                         |
| same-document | `[§ Resolution Rules](#resolution-rules)`                                                        |
| positional    | `[§ Two-Tier Autonomy](#two-tier-autonomy) above`                                                |
| possessive    | `[§ Orchestrated delegation](#orchestrated-delegation)'s worker briefs`                          |
| sub-anchor    | `[DEV.md § Incremental Development Workflow](./DEV.md#incremental-development-workflow), step 9` |

For a nested target, cite the **deepest** heading that resolves, not the chain
to it.

Three forms are defects, not styles:

- **A bare citation** — `AGENTS.md § Git Policy` with no link around it is
  invisible to every check by construction. It is the form that rots silently,
  because nothing reports it.
- **A link with no fragment** — `[DEV.md § Foo](./DEV.md)` is not a section
  citation. It reads as verified and is not.
- **Numeric shorthand with no anchor** — `§ 13` names nothing a reader or a
  checker can resolve. Cite the heading:
  `[§ 13. Deep Freeze Return Values](#13-deep-freeze-return-values)`.

**A section reference without the `§` sigil is the same defect.** The sigil is
not what makes it a citation — naming a heading in bare prose ("see Sub-model
dispatch below") rots exactly as silently, and is harder to find because every
`§`-scoped search misses it.

Two cases the link form cannot reach — name the target in plain prose instead,
and never wrap it in link syntax:

- **Inside a code fence.** Fenced lines are blanked before parsing, so a link
  there is invisible to `[links]` _and_ corrupts the code sample.
- **A bold lead-in that is not a heading.** Either promote it to a heading, or
  cite the enclosing heading and name the lead-in in prose. Writing `§ Foo` for
  a paragraph that merely opens with **Foo.** is the same defect as citing a
  heading that never existed.

Never cite a document **section** by `file:line`. Line numbers are the
fastest-rotting form there is: during one campaign `DEV.md`'s numbering drifted
+21 and `AGENTS.md`'s +9 in a single day.

### Sourced claims

**Every repo-state claim in writing carries its source, except in commit bodies
and chat.** A statement about what a file says, what a command outputs, what was
ruled, or what a subagent found is never made bare. It carries one of three
tags, and the tag carries its evidence:

| tag                                      | carries                                                                   | example                                                                       |
| ---------------------------------------- | ------------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| `[measured: <command>]`                  | the command run **this session**                                          | `[measured: npx markdownlint-cli2 --no-globs "DEV.md"]` 0 violations          |
| `[read: <file> § <heading> — "<words>"]` | the file re-opened this session, quoted where the wording is load-bearing | `[read: AGENTS.md § Non-Negotiable Invariants — "or sequence/state diagram"]` |
| `[relayed: <who>]`                       | who said it — never restated as fact                                      | `[relayed: reviewer]` MD041 would not fire — unverified                       |

**`read` means re-opened this session, and quoted rather than paraphrased**
whenever the claim is about what a document says. A memory file, handoff, plan,
or prior transcript is **never `read` evidence for current repo state** — it is
`relayed` at best. A file read yesterday is a file that may have changed; the
tag asserts currency, not familiarity.

`measured` is the prose sibling of the **measurement** record
`scripts/repo-facts.mjs` emits (see
[scripts/DOCS.md § Measured-facts oracle](./scripts/DOCS.md#measured-facts-oracle)
for that one). Same evidence discipline, deliberately lighter: the command,
without the label-and-ISO-timestamp envelope, because prose carries its session
as context.

**This fires regardless of felt certainty.** It exists for the confident
repetition of something read once, relayed by a subagent, or remembered from a
superseded state — the case the _No confident guessing_ invariant does not
reach, because that one keys on uncertainty and there is none here. If you
cannot produce the tag's evidence in one command, you do not have the claim.

**Auditing it.** `git grep -nE '\[(measured|read|relayed):'` finds every tag.
Note what that does and does not buy: `.prettierrc.json` sets
`proseWrap: "always"`, and prettier wraps **inside** the brackets, so a search
for the complete tag misses any tag long enough to wrap, while the opening token
is never split. Search on the opening token. Whether a tag's evidence is
adequate is a reviewer's judgment, not a grep's.

**Two rules for a claim that publishes its own command, both earned the
expensive way** (adopted 2026-09-01 under AR-5's challenge; not separately
ruled). A campaign that shipped four such commands got four wrong, each correct
as reasoned and wrong as published, and every one was caught by running the
artifact rather than by reading it.

1. **Derive the number by running the string you are publishing, extracted from
   the file after the file is written.** Not by running a command and then
   writing one down: those are two different acts, and all four failures lived
   in the gap. Extract with `sed -n` or `awk`, never by retyping, and run under
   `env -i LC_ALL=C PATH=/usr/bin:/bin` — the shell's `grep` here is **ugrep**,
   which decodes UTF-8 regardless of locale and will hide a bracket-expression
   defect that BSD grep exposes. A multibyte character inside `[...]` is the
   specific trap; take the separator as an alternation instead.
2. **A command that searches the corpus for a string this document publishes is
   self-poisoning.** It will match its own documentation, and it fails silently
   and late — one such count was true for months and is false now, and another
   grew a false positive the moment someone wrote about it. Exclude the
   documenting commits, state the claim structurally, or publish no number. The
   worked example: that curriculum work has no way to the twin ask yet is stated
   with no count of curriculum records, deliberately — a settings line wraps, a
   long one hard-wrapped in the body, so a single-line `grep` for its keys
   counts too few, and a count published beside the claim gets discussed in the
   bodies of the commits that edit it, which its own search then matches. The
   claim needs no denominator.

**Flattening a body to defeat the wrap needs its spaces squeezed.** `proseWrap`
indents a continuation, so `tr '\n' ' '` alone leaves two spaces where the
pattern has one, and a search still misses. `tr '\n' ' ' | tr -s ' '` is the
form. Measured on one phrase in this file, the three instruments returned 5, 7
and 8; only the last is right.

The four written surfaces where this is auditable are **plan files, AR reports,
handoffs, and the repository's documents**. A commit body carries no tags, and
chat is not required to carry them — the human's exemptions; chat is not
auditable and never will be.

### Ruling provenance

**A ruling is cited or it does not exist.** Before asserting that the human, an
AR, or a prior decision settled anything, produce the record. The citation is
the ruling's existence proof, not its footnote — a ruling you cannot locate in
one command is one you are inventing. Say so and ask.

Three cases, and **no new file**:

- **The rule's entry in
  [HUMANS.md § Governance rationale](./HUMANS.md#governance-rationale)**, for a
  rule in a governance document (the list closes
  [§ No task references in module docs or code](#no-task-references-in-module-docs-or-code))
  and for HUMANS.md's own: beside a link to the rule, the entry carries the
  ruling's id and label, `<id> "<label>"` — the label is the human's answer
  verbatim — written in the commit that lands the rule. The governance document
  states the rule and — but for a skill or an agent definition, whose reason is
  in HUMANS.md — why it is the right choice; HUMANS.md keeps the human's words
  where they are the reason. HUMANS.md is meant for humans to learn why this
  repository's workflows & conventions are the way they are (not the history
  that got here) and to help them work agentially within this codebase — a light
  reference for how to best ai-dev with the checks, conventions and governance
  here — so an entry is short. Each entry says, per rule area (a `###` heading
  of that section): why its rules are right, in one or two present-tense lines
  linked to the rules; the human's quoted words only where they are the reason;
  each ruling's id and label, beside the rule it set; how the human works with
  it agentially — which dial or gate is theirs (where there is one), what to ask
  for, what to check at a gate; and, in an area that still has one, one terse
  "Not yet ruled: …" line holding the older readings not yet put to the human,
  ruled down over the coming sessions: a session's batched ask carries the older
  readings of each HUMANS.md section its work touches that holds one, each with
  its recommended answer. No new reading joins it, since a list nobody rules
  only grows: an agent puts each reading of its own to the human in its plan's
  batched ask before ExitPlanMode, and one found later — a review's — in its
  last message to the human
  ([the `handoff` skill § 4](./.claude/skills/handoff/SKILL.md#4-hand-the-swap-to-the-human--an-agent-never-hands-itself-off)'s,
  where it hands off). A reading asked and left unanswered stays an open item of
  the RESUMPTION POINT and is asked again in the next batched ask. Long
  rationale, dates, dated counts, superseded names, how the rule got here, the
  order its reviews were adopted in, "moved from" notes and the human's words
  that are not the reason stay in git — the per-rule entries in their long form
  are `git show 01357198:HUMANS.md`; a present-tense claim an entry keeps that
  rests on repo state carries the command that re-measures it
  ([§ Sourced claims](#sourced-claims)), not a count. No human will read more,
  and anything beyond that is bloat that risks going stale. Only an entry whose
  rule lands or changes from `25a2cd92` on carries its ruling's id and label; an
  older entry keeps its ruling in git history, found with the lookups below, and
  an edit that only re-points it owes none. An entry written before this shape
  takes the rest of it — but its ruling's id and label — when it is next edited.

  **A governance document other than HUMANS.md carries no inline citation of a
  human ruling** — `(human ruling YYYY-MM-DD)` or a ruling id such as
  `(S4b-R1)`, in any of its forms: plural, several dates, a date alone, the
  human's words or the ruling's history beside it; the citation is all a
  parenthetical says about the ruling, and a pointer or a record that is not a
  ruling stays. One that still holds one sheds it, with every other in the file,
  in the next commit that changes the file's content — the human's accepted
  risk: each reason stays, in the present tense and in its own words where they
  stand alone; words that already say whose decision a rule is ("the human's",
  "an agent never …") stay too, as
  [§ No task references in module docs or code](#no-task-references-in-module-docs-or-code)
  keeps them. **A shed leaves "the human's" beside a rule that lightens, skips
  or switches off a gate, a check or a review, exempts something from one, or
  accepts a risk, where the citation was that rule's only sign in the file**, in
  one form — undated, beside the rule: the human's setting, rule, choice,
  exemption or accepted risk — and a rule of that kind written from `25a2cd92`
  on carries the same sign. The sign is written only with its ruling found — the
  citation the shed removes, or the ruling's id and label in the rule's
  HUMANS.md entry; an older rule without one is not thereby an agent's, and is
  never signed on an agent's reading. The plan file lists the removals once per
  file, as a class — the rule requiring them and the file — as
  [§ No task references in module docs or code](#no-task-references-in-module-docs-or-code)
  gives it for a module's docs.

- **No record**, for a rule in a module's documentation or code — its
  `README.md`, `DOCS.md`, a twin, `types.ts` or any code comment: the module's
  document states the rule and why it is the right choice
  ([§ No task references in module docs or code](#no-task-references-in-module-docs-or-code)),
  and no ruling record is kept for it — the human's rule. A claim that the human
  ruled it quotes the rule's own text, or asks.

- **A row of the campaign's ruling table or the session plan**, for a ruling on
  a piece of work — a route, a gate's pass, a review's scope or waiver, a
  spike's answer — that is no document's rule: cited by its file and id, it
  binds only that work — the human's rule.

A commit made before bodies were cut to the subject and the settings line
(`9487853f`) may carry its rulings' ids and labels in its body; those are read
as history.

`git grep -n 'human ruling' -- DEV.md 'AGENTS*.md' CLAUDE.md CONTRIBUTING.md CODE-OF-CONDUCT.md .claude`
is the working-tree lookup: it lists the citations a governance document has not
yet shed, beside the passages that only name the phrase — run without its paths
it also lists the module docs and code a touch has not yet cleaned, HUMANS.md
and plan artifacts. A ruling behind a module's documentation or code, or behind
a rule in any governance document, is found from the rule's own words in the
file it governs:
`git log --follow -G '<a few words of the rule, from one line, with no quote mark or regex metacharacter>' -p -- <file>`
lists every commit that changed a line carrying them, across renames — the
oldest wrote the line — the rule itself, the move that brought it in, or the
reword that brought those words in — and each diff shows the line's earlier
forms, dated citations included. `git grep -n -F '<a ruling's id>' -- HUMANS.md`
finds a governance rule's ruling;
`git log -F --grep '<a ruling's id, or a fragment of its label, with no quote mark>'`
finds the commit, made before `9487853f`, whose body applied a ruling; a body
wraps, so a label's fragment must sit on one body line. A ruling that
[HUMANS.md § Governance rationale](./HUMANS.md#governance-rationale) cited
before its entry took the shape above — the human's words, or only a date — is
in the diffs of the commits that changed the entry:
`git log -G '<a few words of the entry, from one line, with no quote mark or regex metacharacter>' -p -- HUMANS.md`;
`git log -F -S '<a fragment, from one line, with no quote mark>' -p -- HUMANS.md`
checks a quotation someone claims HUMANS.md once carried. None of these needs
knowing which commit to open.

**Record on confirmation, not eventually.** The read half of this rule is
useless without the write half: when the human confirms a ruling on a rule in a
governance document, write its id and label into the rule's HUMANS.md entry in
the commit that lands the rule. A rule that says "grep the homes, and finding
nothing means you invented it" degrades into a near-always-fail gate agents
learn to route around, unless the corpus actually accumulates. A ruling on a
piece of work goes into its campaign's ruling table or session plan in the same
turn; that file records the work's rulings, never a document's rule.

#### No task references in module docs or code

A module's documentation — the `README.md`, `DOCS.md`, twins and `types.ts` of
any directory that holds code: under `src/`, `scripts/`, `eslint-rules/` and
`.claude/hooks/`, and the repository root's `README.md` — and all code, its
comments and test titles included (JSDoc, line and block comments, `#` comments,
`describe` and `it` names), say the way things are and why that is the right
choice. They name no task: no review or finding (`AR-5 BLOCKER 1`), no ruling,
ruling id or ruling date (`(human ruling …)`, `R-8`), no campaign, increment,
wave, ledger row, plan or handoff. That history is not kept, but for a commit
made before `9487853f`, in its body: in a module's docs or code it is bloat and
a drift risk.

The rule binds **on touch, per file**: a commit that changes such a file's
content — a fix, a link or import re-point, a reflow — leaves the whole file
with no task reference; a rename or move that leaves the content unchanged is
not a touch. Each reason a reference carried stays, in the present tense and in
its own words where they stand alone; the who, the when and the task go. Whose
decision a thing is — "the human's", "an agent never …" — is a standing rule,
not history, and stays. A file nobody touches keeps its references until someone
does — the human's accepted risk. The plan file lists the removals once per
file, as a class — the rule requiring them and the file — and the diff is the
item list
([the `lossless-editing` skill](./.claude/skills/lossless-editing/SKILL.md#large-task-discipline));
the `-G` lookup in [§ Ruling provenance](#ruling-provenance) finds the commits
behind a line, and `git log --follow -p -S 'human ruling' -- <file>` lists every
commit that added or removed a citation in the file.

Governance documents are outside this rule: this file, `CLAUDE.md`, `AGENTS.md`,
`HUMANS.md`, `CONTRIBUTING.md`, `CODE-OF-CONDUCT.md`, `.claude/README.md`, and
the skills and agent definitions under `.claude/`. They describe process as
their end-state contract — as
[§ What goes in docs vs. plans vs. handoffs](#what-goes-in-docs-vs-plans-vs-handoffs)
says of the root ones. Their rulings follow
[§ Ruling provenance](#ruling-provenance): the ruling's id and label sit in the
rule's [§ Governance rationale](./HUMANS.md#governance-rationale) entry, and the
human's words stay quoted and attributed in a governance document only in
HUMANS.md, where they are the reason; when a rule's section moves into a skill,
its reason, as its area's line or two, and its ruling move to HUMANS.md.
Curriculum content under `spiralearn/` is outside it too.

## Work routing and ceremony

> **Superseded for all work** in its `ceremony` half: how heavily work is
> reviewed is no longer a level — every commit records the human's dials, an
> unset one at its default, where the default below has `ceremony: medium`
> ([the `commit` skill § The settings line](./.claude/skills/commit/SKILL.md#the-settings-line)),
> and [§ ceremony](#ceremony) retires.

Two questions govern every piece of work here: **what kind of work is this**,
and **how heavily is it reviewed**. They are separate questions with separate
answers, and neither implies the other.

**The default, which is what almost all work is in:**

```text
software work · twin-doc: none · ceremony: medium · prospective
```

Unnamed paths are software work. Nothing about that default is a lapse — it is a
declared position, and the declaration is what makes it one.

> **Both horns of the curriculum's own claim, because governance does not get to
> quote the flattering half.**
> `spiralearn/frogramming-and-vibetoading/ontology.md` § 4 says **"Strict
> process _with_ strong twinning is itself a failure mode"** — processes are
> descriptive, and a practitioner who treats them as composition rules "loses
> the responsiveness their twin and automated experience provide". That is why
> ceremony is adjustable at all rather than pinned at maximum. But the same
> section also says twin-less processes "have evolved as effective guardrails …
> they **carry accumulated wisdom against well-known failure patterns** … they
> aren't worthless without it either". That is the argument **against** lowering
> ceremony where no twin is held. Read together: **ceremony and `twin-doc` move
> inversely.** Low ceremony is earned by a strong twin, not by a missing one.
> The healthy relationship § 4 states: _processes afford structure; twins do the
> work._

### Software work and curriculum work

The kind is **derived from the path**, mechanically. It is not chosen, argued,
or declared by preference:

| Path                                      | Kind            |
| ----------------------------------------- | --------------- |
| `spiralearn/frogramming-and-vibetoading/` | curriculum work |
| `src/`, `scripts/`, `.claude/`, root docs | software work   |
| anything unnamed                          | software work   |

There is deliberately **no collective noun** for the pair. Write "software work"
and "curriculum work"; the record key is `work:`.

**The two kinds owe structurally different twins, and that asymmetry is the
whole reason they are two kinds:**

- **Software work** owes the **machine** and the **user** — one F-twin and one
  V-twin — and may additionally owe a written account of its **data**. That
  third document adds no third _stance_: F and V remain the pair, and `twin-doc`
  is a documentation axis that never asserts who holds what (the blockquote
  closing
  [`phase-0` twins.md § The twin-doc value](./.claude/skills/phase-0/twins.md#the-twin-doc-value)).
  What it adds is a third thing that can be modelled — the water, as well as the
  plumbing and the person.
- **Curriculum work** owes the **learner** and the **teacher** — two audiences
  of one artifact, and two genuinely different twinnings, not two readings of
  one. A teacher running material in class needs pacing, stuck-points and a
  misconception watch-list; a learner needs the explanation and the exercises.
- **Curriculum work's F-twin is real but second-order**. You do not twin the
  notional machine directly; you twin **the learner's and the teacher's twinning
  of it** — what models they will form, and which wrong ones produce right
  answers for a while. That is the curriculum's own two-layer misconception
  mechanism, and it is why a misconception watch-list is an NM artifact. So
  `spiralearn/frogramming-and-vibetoading/ontology.md` § 4's both-hats
  requirement is satisfied by **nesting**, not by a third twin.

### twin-doc

[`phase-0` twins.md § The twin-doc value](./.claude/skills/phase-0/twins.md#the-twin-doc-value).

### ceremony

> **Superseded for all work**: `ceremony` retires, and its levels with it. Every
> commit records the human's dials instead
> ([the `commit` skill § The settings line](./.claude/skills/commit/SKILL.md#the-settings-line)),
> the `review` dial naming the model each review runs on; the AR sections'
> level-keyed clauses retire too, so each review fires wherever its node or the
> full review puts it
> ([the `adversarial-review` skill § Review nodes](./.claude/skills/adversarial-review/SKILL.md#review-nodes)),
> unless the human opts out. Still binding below, a dial in the level's place:
> no agent-side lightening (no work is classified "mechanical" to thin its
> reviews, an agent never sets or lowers a dial, and an agent never proposes a
> per-review opt-out, AR-5's included); the three rules for a setting and a
> per-review opt-out in play together; and the known gaps, read for a leaner
> dial. History only: the gate set below that documentation-only work named,
> which checklist 6 at each commit and the full review replace
> ([the `adversarial-review` skill § Review nodes](./.claude/skills/adversarial-review/SKILL.md#review-nodes)),
> the level table, which reads a `ceremony` key in an older commit's line, and
> the silence rule, with the contrast it draws with the twin ask, which held
> only while `ceremony` did.

`ceremony` names **which reviews fire**. It is a separate question from
`twin-doc` and from the kind of work.

| Value                    | Fires                                                                        |
| ------------------------ | ---------------------------------------------------------------------------- |
| `full`                   | AR-1 · AR-2 · AR-3 · AR-4 · AR-5                                             |
| **`medium`** _(default)_ | **AR-1 · AR-3 · AR-5** — the design gate, the test challenge, the drift read |
| `light`                  | AR-5 only                                                                    |

`medium`'s row is the human's.

**No value removes AR-5.** When its floor fires is stated once, in
[the `adversarial-review` skill § The full review](./.claude/skills/adversarial-review/SKILL.md#the-full-review),
which AR-5 runs as — a second copy here would be a second thing to keep in sync,
and the first edit to that trigger already missed it.

**Ceremony is the human's to set, per increment or per campaign — the agent
never states it and never lowers it**. This is the same rule as "no agent-side
lightening"; what changed is that the level is now explicit rather than assumed.
An agent may state **two** of the other three answers — the kind of work and
prospective/retrospective — because their defaults are safe by construction.
**It may not state `ceremony`.** `twin-doc` it **asks** for and records,
including the default when no answer comes
([the `phase-0` skill § 0.2](./.claude/skills/phase-0/SKILL.md#02-the-twin--and-the-twin-ask-that-settles-whether-one-is-owed)'s
twin ask). When no answer comes to the ceremony question, the settings line
ships `ceremony` unset rather than filled: unlike `twin-doc`, this axis has no
safe **record** default to fall back on, and it is the human's alone. The two
unanswered questions therefore resolve differently on purpose, argued in
[HUMANS.md § Governance rationale › phase-0](./HUMANS.md#phase-0).

**Uniformity now means uniform _within a declared level_.** An agent may not
classify one increment "mechanical" and thin its reviews: the catch distribution
is flat across mechanical-looking and novel increments, and self-classification
fails precisely where review is needed. The level applies to every increment
under it, equally.

**How the level interacts with the per-review opt-out.** They are separate
mechanisms ([§ Adversarial Review Protocol](#adversarial-review-protocol)) and
both are the human's, so an agent needs a rule for what to do when both are in
play. Three, and no others:

- **The narrower scope wins for the increment it names, and leaves the level
  standing afterwards.** Scope beats value; increment beats campaign; later
  beats earlier. A per-increment opt-out does not lower the campaign's level.
- **The per-review opt-out only ever subtracts.** There is no "add AR-4 this
  increment" — a review is put back by raising the level, and an
  increment-scoped raise applies to that increment alone, after which the
  campaign level resumes.
- **"No value removes AR-5" is a statement about _levels_.** The human's
  explicit per-review opt-out still reaches AR-5; no level does. An agent never
  proposes that one, and nothing mechanical catches it.

**When no level has been set and one is about to be recorded, the agent asks —
it does not supply.** A level written into a commit body is a ruling, and a
ruling nobody made does not exist ([§ Ruling provenance](#ruling-provenance)).
Silence is an answer for the _work_ — it runs at `medium`, and the agent must
not interrupt to confirm that — but it is not an answer for the _record_.
Transcribing the human's level is not stating it; supplying one they never set
is. If the human does not answer, the settings line ships with `ceremony` marked
unset rather than filled in: an honest, greppable gap beats an invented value,
and beats omitting the line entirely. The human-facing half of this rule,
including the phrases that set a level, is
[HUMANS.md § Override grammar](./HUMANS.md#override-grammar).

⚠ **`full` and `medium` are not fully defined for work with no code.** All three
values are specified in ARs that presuppose an implementation — AR-3 needs a
failing test, AR-4 an implementation file — and `medium` includes AR-3. A
documentation-only campaign running `full` or `medium` must name its real gate
set explicitly rather than assume one.

**The gate set docs-only work has actually used, twice, and may adopt by citing
it** — the human's exemption, though not yet a universal rule (below): **AR-1 on
the content of each documentation commit-group, and AR-5 over the campaign's own
SHA list.** Those campaigns also ran AR-2 where a sketch or structural artifact
was among the changed files; it now fires on documentation-only work only at
`full`, when a `DOCS.md` sketch changes, since such work changes no `types.ts` —
the human's setting. AR-3 and AR-4 are `n/a` and the settings line says so — a
documentation change has no failing test to challenge and no implementation to
audit, so declaring them fired would be ceremony-without-substance. A campaign
whose changeset also touches source declares that increment under the ordinary
set. This is a followed precedent, not yet a universal rule: name the set in the
campaign's own record either way.

**Three known gaps in this section, recorded so they are not rediscovered as
defects** (raised 2026-08-05, still open):

- **No re-review trigger exists for work that landed at a low level and later
  became load-bearing.** This gap was first stated against a model that no
  longer exists: the `## Epistemology` block's **Falsified if** field, a named
  condition under which a standing delegation stopped holding, stripped with the
  rest of that convention on 2026-08-11. The model it named is gone; the gap is
  not, and a level chosen while a module was peripheral still keeps applying
  silently once it is not. Worth carrying forward **why** that model was no
  better than the gap it was cited against — this is the strip campaign's own
  recorded diagnosis, not a fresh argument (2026-08-11): **Falsified if** was
  the one field of the three that could not be written correctly at authoring
  time, because a condition broad enough to be true fires the moment the module
  is used and one narrow enough not to fire is decoration, and nothing at write
  time tells the two apart. The repo's single instance demonstrated it — the
  block was self-falsifying four and a half hours after the convention landed. A
  `ceremony` re-review trigger inherits that difficulty exactly, which is why
  "give `ceremony` a Falsified-if" was never the cheap fix it looked like.
- **Nothing records the GROUND for a sub-maximum level.** This section's own
  lead says low ceremony "is earned by a strong twin" — a claim no artifact can
  support or refute, since no `twin-doc` value asserts that anyone holds a twin.
  As written it is aspirational, not checkable.
- **The docs-only set above is a precedent, not a ruling.** **Three** campaigns
  have now used it — the two recorded 2026-07-30 and 2026-08-05, and the
  epistemology strip on 2026-08-13, which cited the precedent rather than
  inventing a set. Nobody has ruled it universal, which is why the
  name-it-in-your-own-record sentence stands rather than a bare citation; a
  third use is evidence, not a ruling.

### Prospective and retrospective documentation

**`prospective`** — the default — means the 0.1–0.3 artifacts are written
**before** the code and constrain it, and that 0.2's answer is settled before
types lock even where it produces no file. The word is already this repo's, for
the DOCS.md sketch "written prospectively in Phase 0"; using it for the whole
artifact set is a deliberate **widening** of its extension, stated here rather
than assumed.

**`retrospective`** means the documentation is produced after the code exists.

> ⛔ **`retrospective` is blocked and may not be used.** Under it, 0.1, 0.2 and
> the DOCS half of 0.3 all defer, so **AR-1 has no inputs at all** — not the
> README, and not the twin where one is owed — and Phase 0 reduces to types plus
> tests, which collides with the Phase-0-before-Phase-1 invariant. (That is a
> different condition from the ordinary `twin-doc: none` path, where AR-1 has
> the README and the twin is not owed; a review with one input is a review, a
> review with none is a scheduling error.) Resolving that collision needs a
> human ruling that has not been made. **Its price, whatever the resolution:
> each function's implementation loses its structural target**, because there is
> no sketch to hold the implementation against. Saying that plainly is what lets
> the documentation be asked for without pretending the design discipline
> happened.

### Who decides, and where the answers are recorded

> **Superseded for all work** in its `ceremony` answer: the human sets the dials
> and the agent never sets or lowers one; at Phase 0 the agent asks for each
> dial not set, recommending its default
> ([the `phase-0` skill § Asks before the Phase-0 one-shot](./.claude/skills/phase-0/SKILL.md#asks-before-the-phase-0-one-shot)),
> and an unset dial is recorded at its default
> ([the `commit` skill § The settings line](./.claude/skills/commit/SKILL.md#the-settings-line)).

**Who:** four answers, three kinds of owner.

- **The agent states two of them** — the kind of work (derived from the path)
  and prospective/retrospective — because each has a safe default, and a
  question whose answer is almost always the default is friction on a path that
  should have none.
- **The human sets `ceremony`**, and the agent never states it and never lowers
  it.
- **`twin-doc` is `asked`** — a third category alongside stated and set: **asked
  of the human, recorded by the agent, and agent-statable only at its default.**
  Phase 0 step 0.2 puts the question; the agent records what comes back,
  **including `none` when nothing does** — the human's rule. The question, its
  branches, and what silence means are stated once, at
  [the `phase-0` skill § 0.2](./.claude/skills/phase-0/SKILL.md#02-the-twin--and-the-twin-ask-that-settles-whether-one-is-owed)'s
  twin ask.

**Outside Phase 0 there is no twin ask** — the human's rule. The settings line
is recorded on **every** commit, but the twin ask fires only where Phase 0 does
— and a trivial fix, a single-file edit with no public-API surface, or a
correction inside an existing contract is not Phase-0 work in the first place.
On those increments **the value is not re-decided: the commit carries the
module's standing value from when it was established, and `none` where none was
ever established.** Nothing is asked, and the agent is not stating a new answer
— it is transcribing an existing one, which is why this does not reopen the
category above. Where a changeset spans modules that were established at
different values, the increment's own subject module governs.

**Why `twin-doc` moved, given the friction argument above.** That argument still
holds and is the reason the other two stayed put — so the twin ask is shaped to
owe almost nothing: it fires **once per Phase-0 increment, not once per
commit**; the near-universal answer is one word; and silence resolves to the
same default the agent would have supplied anyway. What it buys for that price
is that the default becomes a **recorded answer** instead of an assumption
nobody was ever asked to confirm.

**Where:** the commit body — its form, and every key the line can carry, are in
[the `commit` skill](./.claude/skills/commit/SKILL.md#the-settings-line).

## Development Workflow

### Shared-worktree git mechanics

> **Superseded for all work** in its quality-bar bullet where a function is
> implemented by the one-shot cluster: there the bar is
> [the `one-shot` skill § The quality bar](./.claude/skills/one-shot/SKILL.md#the-quality-bar)
> — the function's own files, not the worker's directory — and the baselines
> still go into every brief.

Canonical for **every** agent and tool that commits here — every worktree here
is shared: concurrent sessions stage into the shared tree's index, and a
session's workers into its own agent worktree's. `AGENTS.md` points in and does
not restate it. The commit form — the pathspec, committing through the git
hooks, the merge gate, and the copies, none kept in step — is in
[the `commit` skill](./.claude/skills/commit/SKILL.md#shared-worktree-commit-form).

- **The translation rule, in an agent worktree.** Where a session works in its
  own worktree `<wt>` ([AGENTS.md § Git Policy](./AGENTS.md#git-policy)), every
  git command the governance names runs as `git -C '<wt>' …` (a global option
  such as `--no-optional-locks` beside `-C`, in either order), every npm, npx or
  node command — every check run over files, prettier, eslint and
  markdownlint-cli2 included — in `(cd '<wt>' || exit 1; …)` with its paths
  relative to `<wt>` — a subshell, so its `cd` does not persist, and the one
  `cd` a reviewer runs — never as `<wt>/<path>` from the shared tree, where
  `.worktrees/` is gitignored and prettier passes such a path without judging it
  [measured 2026-11-07, prettier 3.8.1, a scratch repository]; every other path
  in the repository a tool reads or writes, but for the shared-tree class's —
  Read, Grep, Glob, Edit and Write, and every shell command but git's and the
  subshell's, the session's and every spawn's — is `<wt>/<path>`, a path a brief
  or prompt hands relative to `<wt>` included, and every brief and review prompt
  names `<wt>`. A bare `HEAD` in a command run from the shared tree names the
  base, and run under `-C '<wt>'` the branch: the governance's commands keep
  their `HEAD` and are read through this rule. **The shared-tree class** stays
  in the shared tree, never under `-C '<wt>'`: `npm run worktree:make` and
  `npm run worktree:remove`, the merge gate and the merge into the base,
  `git branch -d`, `npm run check:push-coverage`, the measured-facts oracle
  (`node scripts/repo-facts.mjs` — run from `<wt>` it lists no agent worktree),
  and the shared half of the governance-files check before each spawn
  ([the `fanout` skill § 6](./.claude/skills/fanout/SKILL.md#6-the-orchestrators-duties-through-the-wave)).
- **A script-driven fan-out inherits this form only through the worker
  contract.** Workers spawned by a workflow script carry the pathspec discipline
  because they are spawned as `tdd-worker`, not because a script is driving
  them; a fan-out whose agents are anything else is loose in this index. The
  rest of that rule is
  [AGENTS.md § Execution mechanics](./AGENTS.md#execution-mechanics).
- **Honest quality gates in a shared tree.** Capture the repo's foreign-debt
  baselines (typecheck error count and locations; failing test files) before
  starting, and — under fan-out — bake the numbers into every worker brief. The
  bar: your own directory's test run fully green (show the three vitest summary
  lines), and zero NEW failures outside the named baseline paths. Whole-repo
  green is not the gate — peers hold deliberately-red tests mid-increment.
- **A review's changeset is a SHA list, not `baseline..HEAD`.** Foreign commits
  land between a campaign's own commits faster than any range survives — one
  wave measured 38, 44, 46 and 49 foreign commits behind the same baseline
  within a single day. So the dispatching agent hands the reviewer **the
  campaign's own SHAs** and states that the range form is overridden **in the
  prompt** — the human's choice;
  [§ AR-5: Pre-Merge Review](#ar-5-pre-merge-review)'s _Provide to agent_ line
  still describes the range, and the full review's inputs in
  `.claude/agents/reviewer.md` keep it as the fallback where no SHA list is
  named. Per commit, `git show -M <sha>` carries the body, the rename similarity
  indices and the patch together — the three things AR-5's settings-line check,
  the rename post-condition and the Loss lens respectively need.
  `git show --stat -M` elides the leading segments of long paths and prints no
  similarity index, so it cannot evidence a rename. Uncommitted changeset
  members are reviewed in the working tree by pathspec, as the reviewer's own
  contract already provides. After a base merge, the full review's SHA list
  stays the session's own, as its plan or handoff records it, its base merge
  commits included — checked against
  `git log --first-parent <make's printed base tip>..<branch tip>`, which also
  lists a predecessor session's commits and, without `--first-parent`, the
  absorbed base commits — and the `<baseline>..HEAD` fallback becomes
  `<base tip>..<branch tip>`. Before a merge, the merging session's full review
  also reads the merged state
  ([the `adversarial-review` skill § The full review](./.claude/skills/adversarial-review/SKILL.md#the-full-review));
  a base merge commit is read with `git show --remerge-diff <sha>`, empty for a
  clean merge and each resolution against its conflict for a resolved one.

### 1. Setup

```bash
npm install         # needs node 22.18+ or 24.11+, npm 11.17+ (README § Getting Started)
npm run test:watch  # Run tests in watch mode
```

### 2. Making Changes

> **Superseded for all work** in step 3, and in step 2's Phase 0 and — wherever
> a function has a Phase 0 suite — Phase 1: `README.md` is a
> [folder signal](./.claude/skills/conventions/codebase-conventions.md#folder-signals-and-the-index-door),
> Phase 0 follows
> [the `phase-0` skill § Paths A, B and lite](./.claude/skills/phase-0/SKILL.md#paths-a-b-and-lite),
> and each function is implemented whole by
> [the `one-shot` skill](./.claude/skills/one-shot/SKILL.md#the-cluster).

All non-trivial changes follow
[§ Incremental Development Workflow](#incremental-development-workflow) below.
For quick reference:

1. Work on your session's own branch, in its own agent worktree — atomic commits
   per increment, the branch merged into its base behind the merge gate (agents
   create branches only through the worktree command or on the human's explicit
   instruction, and the human's launch prompt can keep a session directly on the
   shared tree's branch; see [AGENTS.md § Git Policy](./AGENTS.md#git-policy))
2. Follow Phase 0 → Phase 1 (per increment) → Phase 2 (see below)
3. Update `README.md` in affected directories
4. Run quality checks before each commit — scoped to what you changed, because
   repo-wide lint carries known debt under incremental burndown (CI runs
   `npm run lint` non-blocking for the same reason):

```bash
npx eslint <changed files>                        # code + .mdx
npx markdownlint-cli2 --no-globs "<changed .md>"
npx prettier --check --ignore-unknown <changed files>  # the pre-commit hook blocks what this flags; fix with --write
npx tsc --noEmit                                  # stays at the measured baseline
npm run typecheck:scripts                         # when you changed a file under scripts/; stays at the measured baseline — the root tsc checks src/** only
./node_modules/.bin/vitest run --project unit <changed test paths>
```

`npm run validate` (typecheck + governance check + hook tests + format check +
test + lint, lint last; it omits `typecheck:scripts`) is the full aspirational
gate — restore it as the per-commit gate once the lint debt clears.

### 3. Conventions Checklist

> **Superseded for all work** in its `types.ts`, `README.md` and `DOCS.md`
> items: types go where
> [`conventions` § 2. Type Location Convention](./.claude/skills/conventions/codebase-conventions.md#2-type-location-convention)
> puts them, and `README.md` and `DOCS.md` are
> [folder signals](./.claude/skills/conventions/codebase-conventions.md#folder-signals-and-the-index-door).

- [ ] Named function/const, then `export default` at bottom
- [ ] Direct imports from source files (no barrels), always with `.js` extension
- [ ] Named `function` declarations (arrows only for inline callbacks)
- [ ] No `this` keyword, no mutable closures
- [ ] Default empty object `= {}` on all destructured parameters
- [ ] Verb-first naming; predicates prefixed with `is`/`has`/`can`/`should`
- [ ] Types added to module's `types.ts`; prefer `type` over `interface`
- [ ] Tests in `tests/` subdirectory (not alongside source files), `.test.ts`
      suffix (or `.test.tsx` for React component tests)
- [ ] Tests written in ZOMBIES order; suite is triangulated (no single test
      passable by hardcoding after the first increment)
- [ ] No mutations of input data; pipeline functions thread an object
      (`return { ...input, newData }`)
- [ ] Returned objects/arrays are deep frozen (`freezeInPlace` for own,
      `cloneAndFreeze` for external)
- [ ] Throw on invalid input at boundaries; fail fast for critical errors
- [ ] Errors handled gracefully past the boundary check
- [ ] `README.md` exists and is current in every modified directory
- [ ] Phase 0 step 0.2 discharged and recorded: the commit body carries the
      work-routing settings line, and at any `twin-doc` other than `none` every
      named twin document exists and is current
- [ ] `DOCS.md` written (new module) or updated (structural change); reflects
      actual implementation phases and constraints
- [ ] JSDoc/TSDoc on public functions; `@remarks` for consumer-facing "why"
- [ ] Every module doc or code file the change touched carries no task reference
      ([§ No task references in module docs or code](#no-task-references-in-module-docs-or-code))

## Testing Strategy

### Test Organization Convention

[`conventions` § Test Organization](./.claude/skills/conventions/testing.md#test-organization).

### Unit Tests

[`conventions` § Unit Tests](./.claude/skills/conventions/testing.md#unit-tests).

### Testing Conventions

#### Test Naming

[`conventions` § Test Naming](./.claude/skills/conventions/testing.md#test-naming).

#### Describe Block Structure

[`conventions` § Describe Block Structure](./.claude/skills/conventions/testing.md#describe-block-structure).

#### Test Ordering

[`conventions` § Test Ordering](./.claude/skills/conventions/testing.md#test-ordering).

#### One Assertion Per Test

[`conventions` § One Assertion Per Test](./.claude/skills/conventions/testing.md#one-assertion-per-test).

#### Error Testing

[`conventions` § Error Testing](./.claude/skills/conventions/testing.md#error-testing).

#### Test Data

[`conventions` § Test Data](./.claude/skills/conventions/testing.md#test-data).

#### Minimal Logic in Tests

[`conventions` § Minimal Logic in Tests](./.claude/skills/conventions/testing.md#minimal-logic-in-tests).

#### No Comments in Tests

[`conventions` § No Comments in Tests](./.claude/skills/conventions/testing.md#no-comments-in-tests).

#### Assertions that pass without asserting

[`conventions` § Assertions that pass without asserting](./.claude/skills/conventions/testing.md#assertions-that-pass-without-asserting).

#### Pinned expectations

Retired — the human's rule. A `// PINNED(<the rule>)` or `# PINNED(<the rule>)`
comment left in a test is an ordinary comment: nothing reads, counts or guards
it, no commit owes a sign-off line for removing or inverting one, and none is
planted.

#### Triangulation

[`phase-0` § Triangulation](./.claude/skills/phase-0/SKILL.md#triangulation).

#### Dependency-order coverage

[`conventions` § Dependency-order coverage](./.claude/skills/conventions/testing.md#dependency-order-coverage).

#### ZOMBIES Sequencing

[`phase-0` § ZOMBIES Sequencing](./.claude/skills/phase-0/SKILL.md#zombies-sequencing).

#### Fake It (Till You Make It)

> **Superseded wherever a function has a Phase 0 suite** as a move, since that
> suite is whole before the code is written
> ([the `one-shot` skill](./.claude/skills/one-shot/SKILL.md#the-cluster)); a
> hardcoded value that passes it is still the residue
> [checklist 4](./.claude/skills/adversarial-review/checklists.md#4-code) looks
> for.

**Fake It** means returning a hardcoded value to pass the first test. It is a
legitimate and intentional TDD move — not a shortcut. It gives you a Red → Green
cycle with near-zero implementation risk, confirming the test harness works
before writing real logic.

**Fake It has an expiry date**: it expires when the second test is written. The
second test must be written to make the hardcoded value fail. If it doesn't — if
`return []` still passes the second test — the tests are not triangulated.

**Fake It without Make It** is the anti-pattern: staying in Fake It mode past
triangulation, either because the test suite didn't force generalization or
because the Refactor step was treated as formatting cleanup. This is the root
cause of hardcoded magic values in otherwise-passing implementations.

#### Complete Example

[`conventions` § Complete Example](./.claude/skills/conventions/testing.md#complete-example).

## Incremental Development Workflow

> **Superseded wherever a function has a Phase 0 suite** in one unit test as one
> increment, and wherever the sections below restate it —
> [§ Atomic Commits](#atomic-commits)' one TDD cycle per commit and the first
> two bullets of [§ What NOT to Do](#what-not-to-do): such a function is
> implemented whole against that suite instead, and committed once —
> [the `one-shot` skill](./.claude/skills/one-shot/SKILL.md#the-cluster); a
> change outside Phase 0 — a trivial fix, or a correction inside an existing
> contract — still follows this section.

All development uses TDD with atomic increments. One unit test = one increment
of work.

### Phase 0: Documentation Specification (before any code)

In
[the `phase-0` skill](./.claude/skills/phase-0/SKILL.md#phase-0-documentation-specification-before-any-code).

### Phase 1: TDD Implementation

> **Superseded wherever a function has a Phase 0 suite** by
> [the `one-shot` skill § The cluster](./.claude/skills/one-shot/SKILL.md#the-cluster):
> a fresh worker implements such a function whole against that suite; a change
> outside Phase 0 — a trivial fix, or a correction inside an existing contract —
> still follows this section. Step 9's two-tier autonomy still binds: an
> inter-file trigger is the worker's FLAG
> ([§ Reports](./.claude/skills/one-shot/SKILL.md#reports)), and growth fires no
> new-domain-file trigger while its entry keeps the signature its DOCS — or,
> where none is owed, its stub — gives
> ([§ Growth](./.claude/skills/one-shot/SKILL.md#growth)).

For each behavioral increment:

1. **JSDoc/TSDoc** — document the behavioral contract (with `@remarks` for
   consumer-facing "why")
2. **Stub function** — create function with stub body
3. **Placeholder types** — `any`/`unknown` to unblock; tighten later
4. **Lint checkpoint 1** — `npx eslint <new-file>`. Fix violations.
5. **Unit test** — bring ONE failing test live, in ZOMBIES order. Where 0.3
   committed the suite skipped, this is an **un-skip**, one at a time; where
   there is no suite yet, write the test. Either way exactly one test goes red
   per increment. Start with the degenerate case (Zero) if this is the first for
   this function. Then ask: _could this be passed by returning a hardcoded
   value?_ If yes, note what the second test will be — the one that makes
   hardcoding impossible — before moving on.

6. **Lint checkpoint 2** — `npx eslint <test-file>`. Fix violations.
7. **Implement** — minimal code to pass the test (Red → Green). **Fake It is
   acceptable here for the first test** — returning a hardcoded value to confirm
   the test harness and stub are wired correctly is a legitimate TDD move. It is
   not a shortcut; it is the move. It expires when the next test is written.

   > **7b. Patch-or-reroll check** — before lint/refactor, classify how step 7
   > went. If green came from expected roughness (a Fake It hardcode, an
   > unrefined but correctly-shaped implementation), proceed to step 8 as normal
   > — that's what Refactor is for. If it came from guessing, backtracking, or
   > touching more surface than the stub implied, discard the implementation —
   > the test is untouched and still valid — and re-implement fresh, naming the
   > specific confusion for the retry. Patching a wrongly-shaped attempt into
   > shape typically costs more than a clean second attempt, and nothing is
   > committed yet to lose. This is not Refactor's job: Refactor improves a
   > correctly-shaped implementation; this check catches a wrongly-shaped one
   > before Refactor has to work around it.

8. **Lint checkpoint 3** — `npx eslint <impl-file>`. Fix violations.
9. **Refactor** — address structural quality while behavioral correctness holds.

   Tests passing means _behavioral correctness_ is achieved — the function does
   what it's specified to do. That is necessary but not sufficient. The Refactor
   step addresses _structural quality_: does the implementation reflect the
   architectural sketch in DOCS.md — or, where none is owed
   ([the `phase-0` skill § 0.3](./.claude/skills/phase-0/SKILL.md#03-the-types-the-docsmd-sketch-and-the-tests)),
   the stub's signature and JSDoc, which stand in for it below?

   Check against the DOCS.md sketch:
   - Do the execution phases match? Is each phase distinct and named?
   - Are concerns separated — not collapsed into a monolith to pass tests?
   - Are there any Fake It values still present? They should have been
     triangulated away by the second test. If hardcoded values survive here,
     either the test suite didn't triangulate or generalization was skipped.
   - Does the code use the ubiquitous language from Phase 0?

   If the implementation passes all tests but doesn't reflect the sketch — wrong
   phases, collapsed concerns, missing boundaries — **refactoring is not
   complete**.

   **Data flow check** (ephemeral) — sketch the actual intra-file data flow as
   Mermaid for your own reasoning; this is a thinking tool, not a committed
   artifact. At each phase boundary: what enters, what exits, what is
   transformed, added, or dropped? Is anything carried further than the phase
   that needs it? Is any transformation redundant?

   **Inter-file contract check** — verify the file's inputs and outputs match
   what the peer `DOCS.md`'s Mermaid data flow diagram shows; at `ddd: on`,
   where the README says no DOCS is owed, a change that makes one of the
   module's files call into another, or into a nested module, meets the
   `phase-0` skill's § 0.3 trigger and goes through a path-B delta, which writes
   the DOCS.
   - Contract preserved → intra-file refactor is autonomous; commit.
   - Contract changed → **flag to user before proceeding**; discuss together;
     update DOCS.md only with approval.

   **Two-tier autonomy** — the refactor boundary is mechanical, not judgment:
   - **Intra-file data flow** (internal phases of a single function): refactor
     freely. Ephemeral Mermaid reasoning is fine, not committed.
   - **Inter-file data flow**: flag to the user before proceeding if any trigger
     of [AGENTS.md § Two-Tier Autonomy](./AGENTS.md#two-tier-autonomy) fires —
     its triggers, its extraction rule and the DOCS contract live there.

10. **Lint checkpoint 4** — final `npx eslint` on modified files (plus
    `npx markdownlint-cli2` for any modified `.md`). Should be clean.
11. **Update types** — finalize based on actual implementation
12. **Self-review** — simplest solution? only what requested?
    junior-maintainable?
13. **Quality checks** — scoped to the increment: `npx tsc --noEmit` and, for a
    file under `scripts/`, `npm run typecheck:scripts` (each baseline-delta; the
    root `tsc` checks `src/**` only), the unit project for this module
    (`./node_modules/.bin/vitest run --project unit <paths>`), and the per-file
    lint checkpoints from steps 4/6/8/10. Repo-wide `npm run lint` is a known
    red under incremental burndown; the per-file checkpoints are the gate.
14. **Verify docs match implementation** — update README.md, and DOCS.md where
    one is owed, if behavior or structure changed during TDD
15. **Atomic commit** — one behavior per commit, after its own review. No
    earlier step spawns a reviewer of its own: once steps 13 and 14 are done and
    the author's pre-review sweep has run
    ([the `adversarial-review` skill § Before a review spawns](./.claude/skills/adversarial-review/SKILL.md#before-a-review-spawns)),
    the commit's own review runs its node's checklist — checklist 6 for a commit
    no other node covers — with the checklists its change owes, at its `review`
    dial
    ([§ Review nodes](./.claude/skills/adversarial-review/SKILL.md#review-nodes)).

#### Sandbox Checkpoints — user-observable features

> **Superseded wherever a function has a Phase 0 suite** in its step inside the
> cycle and its redirect policy: a user-visible change is the worker's FLAG
> ([the `one-shot` skill § Reports](./.claude/skills/one-shot/SKILL.md#reports)),
> observed and recorded by the orchestrator before step 9 of
> [its cluster](./.claude/skills/one-shot/SKILL.md#the-cluster), and put to the
> human as that section gives.

Tests verify behavioral correctness; only a human eye at a running dev server
catches layout shift, flicker, focus behavior, keyboard feel, accessibility
regressions, and visual polish. **When a TDD increment adds a user-observable
change** (a new UI element, a new button, a new behavior visible in the
browser), a **🔍 Sandbox checkpoint** step is inserted into the cycle **between
step g (quality checks green) and step h (the commit's own review)**.

The cycle becomes:

```text
a. JSDoc        e. Lint
b. Stub         f. Refactor
c. Failing test g. Quality checks
d. Implement    🔍 Sandbox checkpoint   (when user-observable)
                h. The commit's own review (step 15)
                i. Commit (autonomous, announced)
```

At each checkpoint:

1. Steps a–g have produced green tests, clean lint, passing types.
2. Dev server is started if not already running (reuse hot reload — don't
   restart per increment).
3. The agent exercises the feature where it can observe the result and records
   the observation **verbatim**, with the steps that re-run it.
4. The user confirms before steps h and i fire only where the plan marks the
   increment `🔍 human`, or where the agent cannot name the observation to
   expect, cannot take the action or observe its result, or cannot tell whether
   the output matches, or where the change is not the plan's; otherwise h and i
   fire, and the recorded observation — with any only a human eye can judge —
   goes to the user at the checkpoints the plan names, at the latest in the
   session's last message to the user.
5. **Redirect policy**:
   - **Cosmetic redirect** (spacing, wording, affordance, visual polish) lands
     in the _next_ increment. Current commit still lands.
   - **Behavioral defect** (wrong buffer reset, content corruption, misfire,
     missing a11y label, etc.) **blocks the commit** and triggers rework of the
     current increment. Committing broken behavior to patch in the next
     increment pollutes git history; found at a later checkpoint, it is fixed in
     a commit of its own.

**When to skip the checkpoint**: only the human skips
([AGENTS.md § Emergency Brake and Redirects](./AGENTS.md#emergency-brake-and-redirects)),
and the only legitimate skip is an increment with no user-visible surface — pure
utility functions, private types, data shape narrowing — declared explicitly
("no sandbox checkpoint: pure utility"). These don't benefit from a dev-server
round-trip; step g's green tests are enough.

**Checkpoint content quality**: the checkpoint description names a specific user
action ("paste ugly JS, click Format") and a specific expected observation
("tabs / single quotes / semicolons / 80-col wrap"). Avoid vague phrasing like
"verify the feature works". If you can't name what to look at, the increment
probably isn't observable.

**Phase-level observation gates** (end-of-phase smoke tests in plan documents)
use the same 🔍 marker for visual consistency — the semantics are identical,
just fired at a coarser grain.

Checkpoints are **gate points, not optional**. Skipping one because tests are
green is the exact failure mode they exist to prevent.

### Phase 2: Pre-Merge Review

After all increments are complete, before the session's final commit and the
push prompt:

1. **Run full quality checks** — `npx tsc --noEmit` and, for a change under
   `scripts/`, `npm run typecheck:scripts`, each clean at the measured baseline
   (the root `tsc` checks `src/**` only), the unit project green for every
   changed module (`./node_modules/.bin/vitest run --project unit <paths>`), and
   per-file lint checkpoints clean on every changed file. `npm run validate`
   remains the aspirational full gate while the repo-wide lint debt burns down.
2. **The full review** — at the end of the session, after the session's security
   review where one runs,
   [checklist 8](./.claude/skills/adversarial-review/checklists.md#8-the-full-review)
   runs over the session's SHA list, at the `review` dial
   ([the `adversarial-review` skill § The full review](./.claude/skills/adversarial-review/SKILL.md#the-full-review)),
   on the focus areas of
   [§ Pre-merge review](./.claude/skills/adversarial-review/SKILL.md#pre-merge-review).
   Every commit has run the per-commit security trigger, and a branch is called
   ready to push only after
   [the coverage check](./.claude/skills/adversarial-review/SKILL.md#a-pass-per-commit-and-a-coverage-check-before-a-push).
3. **Address PAUSE/CONSIDER items** — resolve concerns per
   [`adversarial-review` § Resolution Rules](./.claude/skills/adversarial-review/SKILL.md#resolution-rules)

### Session Handoff

Ending a work session is not three bookkeeping steps. The protocol — RESUMPTION
POINT contents, the boundary to stop at, and the mandatory context-free
validation pass — is the `handoff` skill's
[§ 1](./.claude/skills/handoff/SKILL.md#1-update-the-plan-files-resumption-point),
[§ Cold-start handoffs](./.claude/skills/handoff/SKILL.md#cold-start-handoffs)
and [§ 3](./.claude/skills/handoff/SKILL.md#3-validate-context-free-mandatory).
**Naming the model the next session opens on is a separate obligation**, and
lives in
[its § 4 item 1](./.claude/skills/handoff/SKILL.md#4-hand-the-swap-to-the-human--an-agent-never-hands-itself-off);
the `handoff` skill executes both. None of it is restated here — this heading
exists so a reader who arrives at it is sent somewhere real rather than shown a
shorter, older shape of the same thing.

### Atomic Commits

Each passing TDD cycle = one atomic commit:

- One behavior per commit
- Descriptive message: `add: createConfig expands boolean shorthand`
- Commits go to the session's own branch, in its worktree, and reach the base
  through the merge gate — or directly to the shared tree's branch where the
  human's launch prompt says so; any other branch only when the human explicitly
  instructs ([AGENTS.md § Git Policy](./AGENTS.md#git-policy))
- **A rule amendment ships as its own commit**, but for the human's exemption
  the `commit` skill gives — see
  [the `commit` skill](./.claude/skills/commit/SKILL.md#messages-and-bodies).
- **The body follows one contract** — see
  [the `commit` skill](./.claude/skills/commit/SKILL.md#messages-and-bodies).

### What NOT to Do

- No implementing multiple behaviors before testing
- No skipping the refactor step
- No skipping doc updates ("I'll do it at the end")
- Each edit should do exactly one thing
- **No full implementations in plans** — plans describe BEHAVIOR and INTENT, not
  code. Pseudocode is allowed when describing a proposed strategy.
- **No regenerating a document you were asked to edit** — pivot it
  ([`lossless-editing` § Pivot, not summary](./.claude/skills/lossless-editing/SKILL.md#pivot-not-summary)).

## Adversarial Review Protocol

> **Superseded for all work** in its AR-1…AR-5: each review runs at a node of
> [the `adversarial-review` skill § Review nodes](./.claude/skills/adversarial-review/SKILL.md#review-nodes),
> or as
> [its full review](./.claude/skills/adversarial-review/SKILL.md#the-full-review),
> on the registered `reviewer`, spawned with the `review` dial's model, the
> focus areas renamed for what each challenges; the Trigger, Skip and Provide
> lines below stay in force only where their notes say, and the `ar-N` agents
> are removed.

The protocol, the AR-1…AR-5 focus areas and the levelled security review are in
the
[`adversarial-review` skill](./.claude/skills/adversarial-review/SKILL.md#adversarial-review-protocol).
When you dispatch a security review, read its § When it runs, § Built-in review
commands and § Fixes and record yourself
([the skill's § Security review](./.claude/skills/adversarial-review/SKILL.md#security-review)).
[§ Sub-model dispatch](#sub-model-dispatch) stays here, with each AR's section
and its note saying where that review now runs.

### How to Run an Adversarial Review

In the
[`adversarial-review` skill](./.claude/skills/adversarial-review/SKILL.md#how-to-run-an-adversarial-review).

### Agent Prompt Structure

In the
[`adversarial-review` skill](./.claude/skills/adversarial-review/SKILL.md#agent-prompt-structure).

### Verdict Definitions

In the
[`adversarial-review` skill](./.claude/skills/adversarial-review/SKILL.md#verdict-definitions).

### Resolution Rules

In the
[`adversarial-review` skill](./.claude/skills/adversarial-review/SKILL.md#resolution-rules).

### Sub-model dispatch

> **Superseded for all work** in its roster, its `ceremony` and its inheritance:
> the `ar-N` agents are removed, and every review an agent spawns runs on the
> registered `reviewer`, which carries no model pin
> ([`.claude/agents/reviewer.md` § Report](./.claude/agents/reviewer.md#report)),
> spawned with the `review` dial's model — by default the model of the session
> the human launched, its current model as the agent last knows it, passed as
> its alias (the full review a downgrade fires excepted, below), unless the
> human sets another
> ([the `commit` skill § The settings line](./.claude/skills/commit/SKILL.md#the-settings-line))
> — so a review's model follows the session's only through the dial's default.
> The roster table, AR-1's pin and the caveat's "pin explicitly" describe agents
> that are gone; the table does not list the `tdd-worker`'s `model: sonnet` pin,
> which the paragraph below states; the Reasoning paragraph's "Mechanical
> reviews … ride a cheaper tier" no longer binds. What still inherits the
> session's model is every spawn given no `model` parameter — the `fanout` skill
> § 4 launch check
> ([the `fanout` skill § 4](./.claude/skills/fanout/SKILL.md#4-validate-the-decomposition-context-free-mandatory))
> and any checker a brief adds before a review — so the paragraphs below on a
> downgrade ("The guarantee above …", "AR-2 has no equivalent trigger") now
> speak of those spawns, of the session's own work and, at the dial's default,
> of its reviews; the full review a downgrade fires reads the work written
> before the switch at that work's tier (below). The roster check fails a
> `model:` line in the reviewer other than `inherit`
> ([scripts/README.md § Scope of each check](./scripts/README.md#scope-of-each-check)).
> Read its `ceremony` as the dials: the session's model is yours to name and a
> dial is not.

Model selection for AR reviewers follows one mechanism: an explicit `model`
parameter overrides the agent definition's frontmatter, which overrides
inheriting the spawning session's model. **Pass the `review` dial's model as the
`model` parameter when spawning a review** — the human's dial, set per piece of
work; the reasoning from "this commit is small" to a cheaper one is the human's,
never yours (below), and the settings line records it
([the `adversarial-review` skill § Review nodes](./.claude/skills/adversarial-review/SKILL.md#review-nodes)).
At its default the dial is the session's model, so naming a cheaper session
names cheaper reviews too
([the `handoff` skill § 4](./.claude/skills/handoff/SKILL.md#4-hand-the-swap-to-the-human--an-agent-never-hands-itself-off)).
The `fanout` skill § 4 launch check, or a checker a brief adds before a review,
gets no `model` parameter and inherits the session's; the handoff's context-free
check is a review node, on the dial's model
([the `handoff` skill § 3](./.claude/skills/handoff/SKILL.md#3-validate-context-free-mandatory)).
The worker is the other way round: the registered `tdd-worker` pins
`model: sonnet` in its frontmatter, the human's rule. A one-shot is bounded by
its Phase 0 suite, its coverage gate, at `tests: full`, Stryker, and a checklist
4 review on the `review` dial's model — so a weaker worker shows up as rerolls
and BLOCKED reports, a cost; what no review at step 9 reads is a point the
worker declines, which the full review reads from the ledger. A spawner passes
no `model` to a worker either
([the `one-shot` skill § Who runs it](./.claude/skills/one-shot/SKILL.md#who-runs-it)).

Current roster (mirrors the frontmatter; if they ever diverge, the frontmatter
wins):

| AR                          | What it catches               | Model    |
| --------------------------- | ----------------------------- | -------- |
| AR-1 (Design Challenge)     | Drift / cross-cutting         | `opus`   |
| AR-2 (Architectural Sketch) | Drift / cross-cutting         | inherit  |
| AR-3 (Test Strategy)        | Implementation correctness    | `sonnet` |
| AR-4 (Impl Audit)           | Implementation correctness    | `sonnet` |
| AR-5 (Pre-Merge)            | Drift + cross-cutting + scope | inherit  |

Reasoning: judgment-heavy reviews (design, sketch, pre-merge) should track or
exceed the authoring model's tier — a reviewer below the author's tier is the
most likely to rubber-stamp the author's subtle drift. Mechanical reviews (test
strategy, implementation audit) ride a cheaper tier, because independence and
fresh context — not raw capability — do most of their work. Tier choices are a
directional cost/quality trade, not a measured optimization.

"inherit" means no `model:` line in that agent's frontmatter: the reviewer runs
on whatever model the spawning session runs, so the two most consequential
judgment reviews (AR-2, AR-5) track the authoring model automatically across
generations. AR-1 keeps an explicit `opus` pin as a deliberate cost trim — it
fires at the earliest, cheapest-to-redo gate, and the Phase-0→1 human gate
follows it. Caveat: under a deliberately cheaper main agent, inherited reviews
downgrade with the session — pin explicitly if that matters.

**The guarantee above is narrower than it reads.** Inside one session it is
automatic — the spawning session _is_ the authoring session. Across a boundary
it survives only because the full review also runs _"at the last commit before a
handoff, whichever comes first"_
([the `adversarial-review` skill § The full review](./.claude/skills/adversarial-review/SKILL.md#the-full-review)),
and what that buys is **one at-tier AR-5 per stretch of work** — not an at-tier
_terminal_ one: that review's baseline is the campaign's, recorded at plan
approval, so after a downgrade the push gate reads the earlier increments below
the tier that wrote them. Weaken the handoff trigger and even the per-stretch
coverage goes, silently.

**AR-2 has no equivalent trigger.** Two human-facing defaults keep it near the
authoring tier and neither is a guarantee: Phase 0 design work is assigned to
the strongest tier
([HUMANS.md § Model selection rules](./HUMANS.md#model-selection-rules)), and
Phase 0 defaults to one session
([HUMANS.md § Session sizing rules](./HUMANS.md#session-sizing-rules)). Both
speak to session boundaries; neither speaks to a tier change inside one. A Phase
0 that crosses a downgrade gets its sketch challenged below the tier that drew
it, and nothing catches that.

**A mid-session tier downgrade is the same discontinuity as a handoff**, so
[the full review](./.claude/skills/adversarial-review/SKILL.md#the-full-review)
runs on it — while obliging none of a handoff's other artifacts. You cannot
detect the switch yourself: the environment block goes stale at exactly this
event, so you learn it when the human says so, or when an unpinned subagent
reports a tier you did not expect. The governance that binds you does not change
with the tier: `AGENTS.md` binds every agent. A `review` value the human set
keeps its model across the switch; at the dial's default the reviews move with
the session's own work and its validators, from when you learn of the switch —
so an upgrade needs none of this. At the dial's default the full review a
downgrade fires runs on the pre-switch alias, the human's rule, so the at-tier
AR-5 above holds across the switch; where it runs lower — the human names a tier
for it, as under a usage cap — the limit stands, it reads the work from below,
and the agent says so to the human, in the plan file and in the handoff where
one follows; where the spawn on the pre-switch alias fails and the human has
named no tier, the agent asks the human and never passes a lower alias itself.
The human's half — reaching a clean boundary before switching — is
[HUMANS.md § Model selection rules](./HUMANS.md#model-selection-rules).

**A downgrade recommendation is permitted; a silent one is not.** Proposing a
cheaper session model proposes cheaper reviews — at the dial's default every
one, its handoff and full reviews included, but for the full review a
mid-session switch fires (above) — say so in the same breath. No gate is
removed, so this is not what [§ ceremony](#ceremony) forbids; what drops is the
tier the gates run at, and nobody consents to a cost that was never named. Every
reviewer opens its report with the tier it ran as, so the drop is visible even
when no one announced it. This repo's handoffs named the consequence unprompted
before it was a rule (`git grep -n "ar-2/ar-5 then inherit"`).

**The line under all of it: you may state anything whose worst case is more
expense, and never anything whose worst case is fewer gates.** That is why a
session's model is yours to name and `ceremony` is not — a wrong tier costs
money, a wrong level costs a gate that never fired. Naming a model is therefore
a resource call, required at a handoff (`.claude/skills/handoff/SKILL.md`
step 4) and permitted any time. What stays forbidden is the route, not the
destination: **you never reason from _"this increment is mechanical"_ to a
cheaper anything**, because that classification is the move
[§ ceremony](#ceremony) forbids, whatever it is then used to justify. Reasoning
effort is the human's too, and is deliberately not covered by any of this — it
is not modeled here, and
[HUMANS.md § Model selection rules](./HUMANS.md#model-selection-rules) says why.

### AR-1: Design Challenge

> **Superseded for all work** in its Trigger: at Phase 0,
> [checklist 1](./.claude/skills/adversarial-review/checklists.md#1-readme-and-twins)
> runs at the review
> [the `phase-0` skill § What the review checks at Phase 0](./.claude/skills/phase-0/SKILL.md#what-the-review-checks-at-phase-0)
> gives; in its Skip, whose level-keyed disjunct is struck, retired with
> [`ceremony`](#ceremony); and in its Provide line, by checklist 1's inputs in
> [`.claude/agents/reviewer.md`](./.claude/agents/reviewer.md#checklist-1-readme-and-twins),
> on the registered `reviewer`.

**Trigger:** During Phase 0, after the README (0.1) and step 0.2's ask, before
`types.ts` locks the contract (0.3). It challenges the README **and** every twin
the value names, together **wherever a twin is owed**; at `twin-doc: none` the
recorded answer discharges 0.2 and this reviewer challenges the README alone —
which is its complete input set at that value, not half of one. **Skip:** Only
when the human explicitly opts out.

Focus areas: in the
[`adversarial-review` skill](./.claude/skills/adversarial-review/SKILL.md#design-challenge).

**Provide to agent:** README updates, **every twin the value names**, any design
notes, existing codebase patterns. At `twin-doc: none` there is no twin to hand
over and the README is this reviewer's complete input; at any other value, AR-1
challenges the README and every named twin together, so handing over the README
alone — or a subset of what the value names — gives it a fraction of its inputs.
On a reshape of a document that already exists, the inputs also include the
floors and their baseline commands, the word-diff account and both cold-reader
reports
([`lossless-editing` § Pivot, not summary](./.claude/skills/lossless-editing/SKILL.md#pivot-not-summary)).

### AR-2: Architectural Sketch Challenge

> **Superseded for all work**: at Phase 0 — a change to the types included,
> which is a delta or lite Phase 0 —
> [checklist 2](./.claude/skills/adversarial-review/checklists.md#2-docs-sketch-types-and-stubs)
> runs at the review
> [the `phase-0` skill § What the review checks at Phase 0](./.claude/skills/phase-0/SKILL.md#what-the-review-checks-at-phase-0)
> gives. **For all work** outside Phase 0 too: a commit that changes a `DOCS.md`
> sketch or the types — a `types.ts`, a file in a `types/` folder or a type in a
> code file — in any way, a doc comment, a move or a deletion included, owes
> [checklist 2](./.claude/skills/adversarial-review/checklists.md#2-docs-sketch-types-and-stubs)
> in its own review, at its `review` dial
> ([§ Review nodes](./.claude/skills/adversarial-review/SKILL.md#review-nodes)),
> which carries this section's Trigger conditions and its rule for an absent
> input; checklist 2's inputs are in
> [`.claude/agents/reviewer.md`](./.claude/agents/reviewer.md#checklist-2-docs-sketch-types-and-stubs).
> Nothing fires from this section any more.

Focus areas: in the
[`adversarial-review` skill](./.claude/skills/adversarial-review/SKILL.md#architectural-sketch-challenge).

### AR-3: Test Strategy Challenge

> **Superseded wherever a function has a Phase 0 suite** in its Trigger: the
> suite is written whole at Phase 0 and
> [checklist 3](./.claude/skills/adversarial-review/checklists.md#3-skipped-test-files)
> reads it at the review
> [the `phase-0` skill § What the review checks at Phase 0](./.claude/skills/phase-0/SKILL.md#what-the-review-checks-at-phase-0)
> gives; a test added after Phase 0 is read at step 9's review node of
> [the `one-shot` skill's cluster](./.claude/skills/one-shot/SKILL.md#the-cluster).
> **For all work** outside Phase 0 too: a test brought live outside Phase 0 — a
> trivial fix's or a correction's — is read by
> [checklist 3](./.claude/skills/adversarial-review/checklists.md#3-skipped-test-files)
> in the commit's own review, with
> [the skill's § Test strategy challenge](./.claude/skills/adversarial-review/SKILL.md#test-strategy-challenge)
> whole, at its `review` dial and after the change is written
> ([§ Review nodes](./.claude/skills/adversarial-review/SKILL.md#review-nodes));
> its inputs — the test file, the stub or types being tested, related existing
> tests, the peer DOCS.md data flow diagram — are in
> [`.claude/agents/reviewer.md`](./.claude/agents/reviewer.md#checklist-3-skipped-test-files).
> Nothing fires from this section any more.

Focus areas: in the
[`adversarial-review` skill](./.claude/skills/adversarial-review/SKILL.md#test-strategy-challenge).

### AR-4: Implementation Audit

> **Superseded wherever a function has a Phase 0 suite** in its Trigger: such a
> function's implementation is reviewed at step 9's review node of
> [the `one-shot` skill's cluster](./.claude/skills/one-shot/SKILL.md#the-cluster),
> on [checklist 4](./.claude/skills/adversarial-review/checklists.md#4-code).
> **For all work** outside Phase 0 too: a change's code is read by checklist 4
> in the commit's own review, at its `review` dial
> ([§ Review nodes](./.claude/skills/adversarial-review/SKILL.md#review-nodes));
> its inputs — the implementation file, its test file, the types, the DOCS.md
> sketch with its data flow diagram, any utilities used — are in
> [`.claude/agents/reviewer.md`](./.claude/agents/reviewer.md#checklist-4-code).
> Nothing fires from this section any more.

Focus areas: in the
[`adversarial-review` skill](./.claude/skills/adversarial-review/SKILL.md#implementation-audit).

### AR-5: Pre-Merge Review

> **Superseded for all work** in its Skip's account of the level-keyed disjunct:
> that disjunct is struck from AR-1's, AR-3's and AR-4's Skip lines, retired
> with [`ceremony`](#ceremony), so no AR's Skip keys on a level, and this one's
> stays the human's explicit opt-out alone. It runs as
> [the full review](./.claude/skills/adversarial-review/SKILL.md#the-full-review),
> on
> [checklist 8](./.claude/skills/adversarial-review/checklists.md#8-the-full-review),
> after the session's security review; its Trigger is stated in
> [that section](./.claude/skills/adversarial-review/SKILL.md#the-full-review),
> its Skip and Provide lines below are the full review's, and its inputs are in
> [`.claude/agents/reviewer.md`](./.claude/agents/reviewer.md#checklist-8-the-full-review).

**Skip:** Only when the human explicitly opts out. The second disjunct AR-1,
AR-3 and AR-4 carried before it was struck — "when the declared ceremony level
does not include this review" — **could never be true here**:
[§ ceremony](#ceremony) states that **no value removes AR-5**. An agent reading
only this section's Skip line must not find a ceremony-shaped escape hatch on
the one review that has none.

Focus areas: in the
[`adversarial-review` skill](./.claude/skills/adversarial-review/SKILL.md#pre-merge-review).

**Provide to agent:** the baseline SHA (recorded at plan approval via
`git rev-parse HEAD`) and the modified file paths — the reviewer runs
`git diff <baseline>..HEAD` itself, from `<wt>` in an agent worktree
(`git -C '<wt>' diff <baseline>..HEAD`, `HEAD` the branch's — after a base
merge, `<base tip>..<branch tip>` and the `--first-parent` SHA list, as
[§ Shared-worktree git mechanics](#shared-worktree-git-mechanics) gives), and
before a merge also the merged state's inputs
([the full review](./.claude/skills/adversarial-review/SKILL.md#the-full-review))
— plus the original task description, the session plan's lists of what was
dropped and its ledger, and the **Phase 0 spec paths** for modified modules:
`README.md`, `types.ts`, `DOCS.md` where one is owed
([the `phase-0` skill § 0.3](./.claude/skills/phase-0/SKILL.md#03-the-types-the-docsmd-sketch-and-the-tests)),
**and every twin document the value names** — at `twin-doc: none` there is none,
and the commit body's settings line is what discharges 0.2. **Not `DOCS.md`
alone** — the spec is those artifacts read together, so a reviewer handed one of
them runs its scope-vs-spec check against a fraction of the spec. Pass paths,
not pasted contents: the reviewer has Read and Bash — `git grep` covers search —
and pulls its own inputs.

## Linting Conventions

Code quality runs through five tools:

- **`npm run lint`** is a four-step compound over three linters: **ESLint** (two
  passes — logic and patterns on `.ts`/`.js`, and `.mdx`), **markdownlint-cli2**
  (`.md`), **ls-lint** (file names)
- **Prettier** — formatting (spaces, quotes, line length)
- **TypeScript** — types via `tsc`

### Running the Tools

```bash
# Check for violations
npm run lint           # eslint + markdownlint + mdx-eslint + ls-lint
npm run format:check   # Prettier
npm run typecheck      # TypeScript

# Auto-format
npm run format         # Prettier

# Run all checks at once
npm run validate       # typecheck + governance check + hook tests + format check + test + lint
```

Per-file checkpoints — the compound script does not forward file arguments, so
use the underlying tools directly:

| File type          | Command                                                         |
| ------------------ | --------------------------------------------------------------- |
| `.ts` `.js` `.mdx` | `npx eslint <file>`                                             |
| `.md`              | `npx markdownlint-cli2 --no-globs "<file>"`                     |
| any file           | `npx prettier --check --ignore-unknown <file>` (fix: `--write`) |

### Pre-commit Hooks

Husky runs one checker automatically: the staged-format checker before each
commit and each merge commit (`.husky/pre-commit`, `.husky/pre-merge-commit`);
no hook checks the commit message, the human's rule; its bypass is the human's,
never an agent's
([scripts/README.md § Staged-format checker](./scripts/README.md#staged-format-checker),
"the bypass"):

- `node scripts/check-staged-format.mjs` — a prettier check of each file the
  commit adds or changes that prettier infers a parser for and does not ignore;
  it blocks on one that is unformatted or unparseable, and writes nothing,
  stashes nothing
  ([scripts/README.md § Staged-format checker](./scripts/README.md#staged-format-checker))

Of what the commit changes, style is checked only as formatting at commit time,
and nothing is fixed there: the committer formats their own files first (the
prettier row of the per-file checkpoints above). **Linters do not run in the
hook** — `--fix` applies fixers regardless of severity (warn-level autofixes
land as readily as errors), so lint violations are caught by the per-file
checkpoints and `npm run validate`, never by the hook.

### Enforced Conventions

The conventions lint enforces, and in which trees, are mapped in
[the `conventions` skill § What lint enforces, and where](./.claude/skills/conventions/SKILL.md#what-lint-enforces-and-where)
— the one copy.
[§ 11](./.claude/skills/conventions/codebase-conventions.md#11-imports-types-comments)'s
import example carries its `DOCS-FLAG` there.

**`DOCS-FLAG` — what the marker means.** It records a **known documentation
drift** that is genuinely outside the current change and **names its fix**. It
is **not a loophole and not a code deferral**, and it **does not travel into
source** — a `DOCS-FLAG` in a `.ts` file is a `TODO` wearing a different name.
Use it only where the drift is real, already understood, and out of the current
scope; anything you could fix now is not a `DOCS-FLAG`.

_(This definition is the surviving content of a retired skill, which was the
only document in the repository that defined a marker this file already used. It
was carried here on the rule that **a retirement may not leave undefined a
convention `DEV.md` already uses** — the rule this paragraph exists to satisfy,
and the one a later retirement should check itself against.)_

### TypeScript Strict Mode

All TypeScript strict checks are enabled. Run `npm run typecheck` to verify.

### Manual Review Conventions

The conventions no lint rule checks are listed in
[the `conventions` skill § What lint enforces, and where](./.claude/skills/conventions/SKILL.md#what-lint-enforces-and-where);
these particular rules require human code review — ESLint cannot check them. One
more, not a code convention: `README.md` updated in every modified directory
([Conventions Checklist](#3-conventions-checklist)) — superseded for all work: a
`README.md` is a
[folder signal](./.claude/skills/conventions/codebase-conventions.md#folder-signals-and-the-index-door),
kept current where the folder has one.

### Teaching Moments for Linting Errors

When linting errors occur, treat them as teaching opportunities — explain WHAT
and WHY, not just how to fix.

| Rule                             | Concept to Teach                                                                |
| -------------------------------- | ------------------------------------------------------------------------------- |
| `unicorn/no-array-for-each`      | Imperative vs functional: use `for-of` for side effects, methods for transforms |
| `prefer-template`                | Keep `+` for math only. Template literals prevent type coercion bugs.           |
| `arrow-body-style`               | Implicit returns signal "pure transform"; braces signal "does more."            |
| `func-names`                     | Named functions improve stack traces and enable hoisting.                       |
| `functional/no-this-expressions` | `this` binding changes based on call-site. Closures are explicit.               |
| `sonarjs/cognitive-complexity`   | Too many nested conditions/loops. Break into smaller named functions.           |
| `sonarjs/no-duplicate-string`    | Magic strings → named constants for searchability and refactoring.              |

## Module Boundaries

Import boundaries are enforced via `eslint-plugin-import`'s
`import/no-restricted-paths` rule, scoped to
`src/lib/study-lenses/**/*.{ts,tsx}` — the one architectural boundary this
codebase currently tracks by tooling. Narrow by design: this is the pattern
already in use, not a speculative full dependency graph.

Note: `eslint-plugin-boundaries` is imported and registered in
`eslint.config.mjs` but has no configured `boundaries/*` rules — it is not the
active enforcement mechanism. Adding a `boundaries/elements` config will not do
anything unless a matching rule is added too.

### The tracked rule: study-lenses region boundaries, in two tiers

The package's regions are `contracts/`, `lenses/`, `languages/<id>/` (one per
language — `js`, `scm`), `orchestrate/`, the generic shelf `lib/` (the layout
the package README's § The shape of the package and the container READMEs state)
and the package's shared-component shelf `components/`, a region before its
first member.

**The shelf rule is up-or-across** (the package README's glossary states it —
**shelf**, **up-or-across**, **shared component**). A shelf is a `lib/` or a
`components/`, the shared machinery of the directory that holds it; any
directory but the axis `languages/` may hold one. An importer takes from its own
and every enclosing directory's shelves, or from a sibling's public surface, and
never from a sibling's shelf; a shared thing may sit on any shelf every importer
reaches, the lowest not required. A `lib/` holds plain TypeScript and no React;
a shared React component lives in a `components/` with its core logic in plain
TypeScript tested apart from its view. The zones below see reaches between
regions only; `eslint-rules/tests/study-lenses-shelves.test.ts` (the shelf test)
checks every import in the package against the rule, reaches inside one region
included, and `eslint-rules/tests/study-lenses-zones.test.ts` (the zone test)
lints fixtures against the live zones.

1. **A region may depend on a sibling's public surface (`index.ts`/`types.ts`)
   but never reach into its `lib/` internals — nor into any `lib/` or
   `components/` nested inside it, at any depth.** Generated as one
   `import/no-restricted-paths` zone per (target, from) pair over the
   `STUDY_LENSES_REGIONS` array in `eslint.config.mjs`, each zone's `from`
   listing every shelf inside the region. The generic shelf `lib/` and the
   package's `components/` are shelves at their top: their leaves are public by
   definition to the regions that may import them, and only a member's own
   nested shelf is private (the cross product also yields zones for a shelf a
   region does not hold today, `contracts/` for one — forward protection at no
   cost). A language's `lib/` is that language's, so this tier is also what
   keeps `languages/js/lib/**` private to `languages/js/` — with dated
   exceptions listed in `STUDY_LENSES_LIB_EXCEPTIONS`, keyed by leaf and naming
   the regions permitted to consume it (today `distilling/` for `orchestrate/`
   and the level contract, `screening/` for the level contract; ledger rows 56
   and 114); every other region is held to the rule on those leaves too. A
   region is dropped from a leaf's list the day its import goes, and the rule
   closes over that pair.
2. **A language never imports another language.** One zone per ordered pair over
   `STUDY_LENSES_LANGUAGES` — `languages/js/**` and `languages/scm/**` never
   import each other, at any depth. What two languages both need is generic and
   lives in `lib/`, or is a contract and lives in `contracts/`.

**The package's `components/` edges** are three more zones: `contracts/` and
`lib/` never import `components/` — `contracts/` imports only `contracts/`, and
a `lib/` holds no React — and `components/` imports only `lib/` and
`contracts/`, since a component the orchestrator and the lenses share knows no
language and no lens. Until a member exists the zone test holds these three by
their shape on the live object.

**The third tier is stated and not yet encoded:** `contracts/**` imports only
`contracts/**` — all contracts should be language-agnostic. Three edges still
run from `contracts/` into `languages/js/` — the lens and evaluator contracts'
`Facts` import, the level contract's `distilling`/`screening` types (ledger rows
112–114) — and each contract's Phase 0 (U3, U4, U5) retires its own. Encode the
tier when the last of them is gone; encoding it earlier would only be a standing
red gate. The `execution-handle/` and `environment-refusal/` leaves, now in
`languages/js/evaluators/lib/`, import the evaluator contract's types
(type-only) from `contracts/` — a language-to-contract edge tier 1 already
allows, so nothing is left there for U4 to settle.

### Updating boundaries

When the region list changes:

1. Add/remove the region in the `STUDY_LENSES_REGIONS` array (and, for a new
   language, in `STUDY_LENSES_LANGUAGES`) in `eslint.config.mjs` — those arrays
   are the source of truth, not restated here
2. Add or remove a leaf in `STUDY_LENSES_LIB_EXCEPTIONS` only together with the
   ledger row that dates it
3. A change to the package `components/` edges goes in
   `STUDY_LENSES_COMPONENTS_REFUSED_TO` (the regions that never import it) or
   `STUDY_LENSES_COMPONENTS_REFUSES` (the directories it never imports — each
   entry refuses its whole subtree, so the entry `languages` covers every
   language region); the shelf names are `STUDY_LENSES_SHELVES`. Run
   `eslint-rules/` tests: the shelf test and the zone test read these lists live
4. Run `npm run lint` to verify no new violations
5. Update this section only if the _rule mechanism itself_ changes

## Code Quality Anti-Patterns

> **Superseded wherever a function has a Phase 0 suite** in its step-12 cadence:
> a function's self-review is the worker's own run of
> [checklist 4](./.claude/skills/adversarial-review/checklists.md#4-code) at
> step 9 of
> [the `one-shot` skill's cluster](./.claude/skills/one-shot/SKILL.md#the-cluster).

The self-review anti-pattern table and pre-proposal checklist live in
[the `conventions` skill's self-review.md](./.claude/skills/conventions/self-review.md),
where they fire at step 12 of every change outside Phase 0 — one canonical copy,
not duplicated here.

## VS Code Setup

The `.vscode/` directory provides workspace configuration for consistent
development:

- **settings.json** — Format-on-save, ESLint auto-fix, word wrap at 100 chars,
  `.js` import extensions
- **extensions.json** — Recommended extensions (ESLint, Prettier, EditorConfig,
  Vitest, spell checker, pretty TS errors)
- **launch.json** — Debug configurations for tests and scripts

Open VS Code → install recommended extensions when prompted → editor is
configured.

<strong>Debug configurations:</strong>

- **Debug Current Test File** — open a `.test.ts` file, press F5
- **Debug All Tests** — run full suite with breakpoints
- **Debug Current Script** — debug any `.ts`/`.js` file directly
