# Developer Guide

Internal architecture, conventions, and implementation details for contributors.
Worked readability examples live in the `conventions` skill
([readability.md](./.claude/skills/conventions/readability.md)). A section earns
its own `DEV-*.md` companion only when it is ≥150 lines, dominated by worked
before/after code examples (not a rules list), and already headline-summarized
in every governance file that cites it (so no citation loses its target); don't
split without meeting that bar.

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
- [Prose](#prose) — (core — how module docs and governance are written: sentence
  length, the claim first, one term per concept, the `(planned)` marker)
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
  dispatch. The protocol's mechanics — how to run a review, verdicts, resolution
  rules, the review nodes and their checklists — are in the `adversarial-review`
  skill and bind you.)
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

#### Module Load: Nothing Executes

[`conventions` § Module Load: Nothing Executes](./.claude/skills/conventions/codebase-conventions.md#module-load-nothing-executes).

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

What each documentation file holds, where a folder has one. Whether one is owed
is not set by what the folder is — `README.md` and `DOCS.md` are
[folder signals](./.claude/skills/conventions/codebase-conventions.md#folder-signals-and-the-index-door)
— but by Phase 0: at `ddd: on` it writes or updates the README at
[step 0.1](./.claude/skills/phase-0/SKILL.md#01-readmemd--and-the-ubiquitous-language-inside-it)
and a `DOCS.md` where
[§ 0.3](./.claude/skills/phase-0/SKILL.md#03-the-types-the-docsmd-sketch-and-the-tests)
owes one, else the README's no-DOCS line, and the lite path writes neither
([the `phase-0` skill § Paths A, B and lite](./.claude/skills/phase-0/SKILL.md#paths-a-b-and-lite)).

| Content                                             | Where                      | Audience     |
| --------------------------------------------------- | -------------------------- | ------------ |
| API reference (signatures, params, returns, throws) | JSDoc/TSDoc in source      | Consumers    |
| Consumer-facing "why" context                       | TSDoc `@remarks` in source | Consumers    |
| What this module does, how to navigate it           | a folder's `README.md`     | Contributors |
| Architecture, design decisions, why this approach   | a folder's `DOCS.md`       | Developers   |
| Non-obvious implementation detail                   | Inline `//` comment        | Code readers |

<strong>Rules:</strong>

- A **container directory** — one that holds modules and no machinery of its own
  — has its `README.md`, where it has one, written for a cold start, detailed
  enough to carry context for a cold-start agent, not just stubby-stubs: which
  decisions shaped the directory and why each is the right choice; what its
  members are and why each is here; where a reader goes next.
- A `lib/` whose entries are files rather than module directories is its
  enclosing module's machinery, documented by that module's `DOCS.md` where it
  has one. A shelf outside any module — a `lib/` directly under a container
  directory, or a directory on the package's shelf — whose entries are
  single-file leaves documents each leaf in its `README.md`, where it has one.
- `DOCS.md` captures the "why" — tradeoffs, alternatives considered,
  constraints, and the **data flow diagram**
  ([its rules](./.claude/skills/phase-0/docs-sketch.md#data-flow-diagram)) for
  this directory's abstraction level. It is NOT an API reference — JSDoc handles
  that. Hand-maintained: fix it or delete it if it goes stale — a stale passage,
  that is, and either takes the human's approval, as every update to an owed
  `DOCS.md` does; the file a module has counts as owed
  ([§ 0.3](./.claude/skills/phase-0/SKILL.md#03-the-types-the-docsmd-sketch-and-the-tests))
  and stays unless the human rules it no longer owed
  ([AGENTS.md § Two-Tier Autonomy](./AGENTS.md#two-tier-autonomy)).
- For **new modules**, a `DOCS.md`, where
  [§ 0.3](./.claude/skills/phase-0/SKILL.md#03-the-types-the-docsmd-sketch-and-the-tests)
  owes one, is written inside Phase 0 step 0.3 as an **architectural sketch**,
  before any implementation exists, and is held against each function's
  implementation. See
  [the `phase-0` skill's docs-sketch.md](./.claude/skills/phase-0/docs-sketch.md)
  for the format.
- Where folders have a `README.md`, the READMEs are cross-referenced: parent
  links down, child links up, siblings link to each other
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
`DOCS.md` and type files inside source directories. **Governance docs**
(`AGENTS.md`, `CLAUDE.md`, `HUMANS.md`, this file, `CONTRIBUTING.md`,
`CODE-OF-CONDUCT.md`) describe process AS their end-state contract — workflow
rules, review nodes, plan discipline — and are out of scope.

Within scope, four kinds of documentation, with strict separation:

- **End-state docs** (a folder's `README.md` and `DOCS.md` where it has them —
  [§ Directory Documentation Convention](#directory-documentation-convention) —
  and the types
  [`conventions` § 2](./.claude/skills/conventions/codebase-conventions.md#2-type-location-convention)
  places): describe the **intended end state** of the package/module. What it
  IS, not where the work CURRENTLY STANDS.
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
    `(deprecated)`, `(internal)` — labels that classify what the API IS). The
    marker `(planned)` beside a member not yet built is allowed too
    ([§ Prose](#prose)).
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
  live at `~/.claude/plans/*.md`, other tools use their own location): the state
  of the work, not its history — the human's rule: the RESUMPTION POINT, the
  open items and readings, the rulings on the work, the ledger — SHAs, one
  verdict line per review, pass lines, base tips and lists of what was dropped,
  which the reviews read — a trial's owed record, and the fan-out's signal tally
  and lessons line, which later briefs and sensor proposals read; no histories,
  tallies or lessons blocks beyond those, git keeping what was done. Ephemeral;
  deleted or archived when the task lands, pruned as it goes
  ([HUMANS.md § Plan-clutter discipline](./HUMANS.md#plan-clutter-discipline)
  covers the pruning). The rulings include the standing rulings: the human's
  answers to asks that recur, carried into each new plan file
  ([the `handoff` skill § 1](./.claude/skills/handoff/SKILL.md#1-update-the-plan-files-resumption-point)).
  Under each review line, each point gets one short line ("changed X",
  "wording", "declined: why")
  ([`adversarial-review` § Review nodes](./.claude/skills/adversarial-review/SKILL.md#review-nodes)).
  A section of a plan rewritten rather than edited line by line is checked for
  loss before it is accepted (the `handoff` skill § 1).
- **Handoff files** (`*-HANDOFF.md` at repo or directory root,
  `.planning-handoffs/*.md` including per-stream `*-notes.md`): per-migration
  coordination scaffolding. Process info, ordered steps, phase splits, status
  snapshots, cross-stream coordination all live here. Handoffs are transitional
  scaffolding, deleted when their migration completes (git history retains
  them); they are never a durable source of truth — the end-state docs are.
  `.planning-handoffs/RESUME.md` is the one index of open threads, pointers only
  — the human's rule: each entry names its thread, the file and section to
  resume from and what the thread is, its status living in that file; a session
  edits it only when it opens or closes a thread.
- **Git history** (commit messages, `git log`, PR descriptions): what was
  changed and why, captured at commit time. Review history, rejected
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

In the
[`lossless-editing` skill](./.claude/skills/lossless-editing/SKILL.md#large-task-discipline).

#### Pivot, not summary

In the
[`lossless-editing` skill](./.claude/skills/lossless-editing/SKILL.md#pivot-not-summary).

### Test Organization

[`conventions` § Test Organization](./.claude/skills/conventions/testing.md#test-organization).

## Prose

Module docs and governance are written so a human reads them in one pass. This
section is the rule. `npm run lint:prose` holds its length, and a reviewer holds
the rest.

It binds a module's README, DOCS, twins and doc comments, and the governance
documents: `AGENTS*.md`, `CLAUDE.md`, this file, `HUMANS.md`, and the skills and
agent definitions. Plans, handoffs, curriculum under `spiralearn/`, `.mdx` files
and frontmatter are outside it. The lint runs only on the files this section
binds.

- **About 30 words a sentence.** The lint warns on an added sentence over 30
  words and blocks one over 45
  ([scripts/README.md § Prose lint](./scripts/README.md#prose-lint)). It runs in
  the static gate:
  [`phase-0` § The static gate](./.claude/skills/phase-0/SKILL.md#the-static-gate).
- **The claim first, then why.** A sentence states what holds. Its reason
  follows, in the same sentence or the next.
- **One term per concept, defined once.** The glossary, or the section that owns
  the concept, defines it. Every other sentence uses the term as spelled.
- **The domain's word before a coined one.** Research the domain's own term
  first. A coined term goes to the human once per campaign
  ([`phase-0` § Asks before the Phase-0 one-shot](./.claude/skills/phase-0/SKILL.md#asks-before-the-phase-0-one-shot)).
- **No provenance inside a rule.** A ruling's id, its date and the human's words
  go to its HUMANS.md entry or to git; the sign "the human's" stays beside the
  rule ([§ Ruling provenance](#ruling-provenance)).
- **Present tense.** A document says what is true now.
- **Unbuilt parts are marked.** A README or DOCS that describes a target writes
  `(planned)` beside each member not yet built: a heading, a table row or a list
  item. The session that builds the member removes the marker, in a docs commit
  once its last function is committed. A member whose stub still throws is not
  built. Removing the marker from a `DOCS.md` is an edit that makes it true to
  its code ([AGENTS.md § Two-Tier Autonomy](./AGENTS.md#two-tier-autonomy)). In
  a fan-out the orchestrator removes it, in a docs commit, once the member's
  last function is DONE.
- **Structure carries nuance.** A table, a list, an example, or an exception on
  its own line keeps a long condition readable. A paragraph becomes a list only
  where every sentence survives and the items are parallel.
- **Length is set by this rule, never by an effort dial.**

**Rewrite on touch.** An existing document meets the rule where a change touches
it. Each sentence a change adds or edits meets it, and the lint judges exactly
those sentences. No document is rewritten in bulk; an untouched sentence waits
for the change that reaches it.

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
| same-document | `[§ Ruling provenance](#ruling-provenance)`                                                      |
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
fastest-rotting form there is: one session's edits shift every line after them.

### Sourced claims

**Every repo-state claim in a plan, a handoff or a review report carries its
source** — the human's scope: a module's docs, the governance documents, a
commit body and chat owe no tags. A statement about what a file says, what a
command outputs, what was ruled, or what a subagent found is never made bare. It
carries one of three tags, and the tag carries its evidence:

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

**Two rules for a claim that publishes its own command.** A published command
can be correct as reasoned and wrong as published; running the artifact catches
it, and reading it does not.

1. **Derive the number by running the string you are publishing, extracted from
   the file after the file is written.** Not by running a command and then
   writing one down: those are two different acts, and the failure lives in the
   gap. Extract with `sed -n` or `awk`, never by retyping, and run under
   `env -i LC_ALL=C PATH=/usr/bin:/bin` — the shell's `grep` here is **ugrep**,
   which decodes UTF-8 regardless of locale and will hide a bracket-expression
   defect that BSD grep exposes. A multibyte character inside `[...]` is the
   specific trap; take the separator as an alternation instead.
2. **A command that searches the corpus for a string this document publishes is
   self-poisoning.** It will match its own documentation, and it fails silently
   and late — a count true when written turns false, or grows a false positive,
   once someone writes about it. Exclude the documenting commits, state the
   claim structurally, or publish no number. A commit's settings line wraps — a
   long one is hard-wrapped in the body — so a single-line `grep` for its keys
   counts too few.

**Flattening a body to defeat the wrap needs its spaces squeezed.** `proseWrap`
indents a continuation, so `tr '\n' ' '` alone leaves two spaces where the
pattern has one, and a search still misses. `tr '\n' ' ' | tr -s ' '` is the
form.

The three written surfaces where this is auditable are **plan files, review
reports and handoffs**. The repository's documents owe no tags — they say what
is true now, and a number they publish carries its command under the two rules
above; a commit body owes none either, and chat is not required to carry them —
the human's exemptions; chat is not auditable and never will be.

### Ruling provenance

**A ruling is cited or it does not exist.** Before asserting that the human, a
review, or a prior decision settled anything, produce the record. The citation
is the ruling's existence proof, not its footnote — a ruling you cannot locate
in one command is one you are inventing. Say so and ask.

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

  **A governance document states each rule's current form only** — no campaign,
  session or module-in-progress specifics, no rule history, no dated measurement
  and no example path beyond the repository's standing layout; git keeps the
  history — the human's rule.

  **A governance document other than HUMANS.md carries no inline citation of a
  human ruling** — `(human ruling YYYY-MM-DD)` or a ruling id such as `(S1-R1)`,
  in any of its forms: plural, several dates, a date alone, the human's words or
  the ruling's history beside it; the citation is all a parenthetical says about
  the ruling, and a pointer or a record that is not a ruling stays. One that
  still holds one sheds it, with every other in the file, in the next commit
  that changes the file's content — the human's accepted risk: each reason
  stays, in the present tense and in its own words where they stand alone; words
  that already say whose decision a rule is ("the human's", "an agent never …")
  stay too, as
  [§ No task references in module docs or code](#no-task-references-in-module-docs-or-code)
  keeps them. **A shed leaves "the human's" beside a rule that lightens, skips
  or switches off a gate, a check or a review, exempts something from one, or
  accepts a risk, where the citation was that rule's only sign in the file**, in
  one form — undated, beside the rule: the human's setting, rule, choice,
  exemption or accepted risk — and a rule of that kind written from `25a2cd92`
  on carries the same sign. The sign is written only with its ruling found — the
  citation the shed removes, or the ruling's id and label in the rule's
  HUMANS.md entry; an older rule without one is not thereby an agent's, and is
  never signed on an agent's reading. Where the change is in
  [`lossless-editing` § Scope](./.claude/skills/lossless-editing/SKILL.md#scope),
  the plan file lists the removals once per file, as a class — the rule
  requiring them and the file — as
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

A module's documentation — the `README.md`, `DOCS.md`, twins, a notional
machine's own `notional-machine.md` and `types.ts` of any directory that holds
code: under `src/`, `scripts/`, `eslint-rules/` and `.claude/hooks/`, and the
repository root's `README.md` — and all code, its comments and test titles
included (JSDoc, line and block comments, `#` comments, `describe` and `it`
names), say the way things are and why that is the right choice. They name no
task: no review or finding (`full review BLOCKER 1`), no ruling, ruling id or
ruling date (`(human ruling …)`, `R-8`), no campaign, increment, wave, ledger
row, plan or handoff, no sourced-claim tag (`[measured: …]` and its kin, which
plans, handoffs and review reports carry) and no stale status (`not yet built`,
`coming soon`, `when it lands`). The marker `(planned)` beside a member not yet
built is not stale status: it is [§ Prose](#prose)'s status marker, removed once
the member is built. `npm run check:provenance` lists the ones a pattern finds —
a ruling with a date beside it, a `[measured:` tag, those status phrases — in
every file this rule binds, and `check:merge` refuses them in a file the branch
touches; the rule binds the rest too, which no check finds. That history is not
kept, but for a commit made before `9487853f`, in its body: in a module's docs
or code it is bloat and a drift risk.

The rule binds **on touch, per file**: a commit that changes such a file's
content — a fix, a link or import re-point, a reflow — leaves the whole file
with no task reference; a rename or move that leaves the content unchanged is
not a touch. Each reason a reference carried stays, in the present tense and in
its own words where they stand alone; the who, the when and the task go. Whose
decision a thing is — "the human's", "an agent never …" — is a standing rule,
not history, and stays. A file nobody touches keeps its references until someone
does — the human's accepted risk. Where the change is in
[`lossless-editing` § Scope](./.claude/skills/lossless-editing/SKILL.md#scope),
the plan file lists the removals once per file, as a class — the rule requiring
them and the file — and the diff is the item list
([its § Large-task discipline](./.claude/skills/lossless-editing/SKILL.md#large-task-discipline));
an ordinary edit lists nothing; the `-G` lookup in
[§ Ruling provenance](#ruling-provenance) finds the commits behind a line, and
`git log --follow -p -S 'human ruling' -- <file>` lists every commit that added
or removed a citation in the file.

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

Two questions govern every piece of work here: **what kind of work is this**,
and **how heavily is it reviewed**. They are separate questions with separate
answers, and neither implies the other.

**The default, which is what almost all work is in** — every key at its default,
recorded on every commit
([the `commit` skill § The settings line](./.claude/skills/commit/SKILL.md#the-settings-line)):

```text
work: software · twin-doc: none · ddd: on · tests: full · review: <the session's alias> · security: off · batch: function · batch-review: function · worker: sonnet · worker-review: <the session's alias> · plan: <the session's alias> · prospective
```

Unnamed paths are software work. Nothing about that default is a lapse — it is a
declared position, and the declaration is what makes it one.

> **Both horns of the curriculum's own claim, because governance does not get to
> quote the flattering half.**
> `spiralearn/frogramming-and-vibetoading/ontology.md` § 4 says **"Strict
> process _with_ strong twinning is itself a failure mode"** — processes are
> descriptive, and a practitioner who treats them as composition rules "loses
> the responsiveness their twin and automated experience provide". That is why
> the dials are adjustable at all rather than fixed. But the same section also
> says twin-less processes "have evolved as effective guardrails … they **carry
> accumulated wisdom against well-known failure patterns** … they aren't
> worthless without it either". That is the argument **against** a leaner dial
> where no twin is held. Read together: **the dials' weight and `twin-doc` move
> inversely.** A leaner dial is earned by a strong twin, not by a missing one.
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

### The dials

The dials name **how heavily work is designed, tested and reviewed** — `ddd`,
`tests`, `review`, `security`, `batch`, `batch-review`, `worker`,
`worker-review`, `plan`, their values and defaults in
[the `commit` skill § The settings line](./.claude/skills/commit/SKILL.md#the-settings-line).
They are a separate question from `twin-doc` and from the kind of work. No dial
removes a review node: each review fires at its node or as the full review
([the `adversarial-review` skill § Review nodes](./.claude/skills/adversarial-review/SKILL.md#review-nodes)),
the `security` dial adding the security review beside them, and **no dial
removes the full review** — when it fires is stated once, in
[the `adversarial-review` skill § The full review](./.claude/skills/adversarial-review/SKILL.md#the-full-review).

**The dials are the human's to set, per increment or per campaign — the agent
never sets one, never lowers one, and never proposes a per-review opt-out, the
full review's included.** A dial applies to every increment under it, equally:
the agent classifies no increment "mechanical" to thin its reviews
([AGENTS.md § Execution mechanics](./AGENTS.md#execution-mechanics), "No
agent-side lightening", says why).

**How a dial interacts with the per-review opt-out.** They are separate
mechanisms
([the `adversarial-review` skill § Adversarial Review Protocol](./.claude/skills/adversarial-review/SKILL.md#adversarial-review-protocol))
and both are the human's, so an agent needs a rule for what to do when both are
in play. Three, and no others:

- **The narrower scope wins for the increment it names, and leaves the setting
  standing afterwards.** Scope beats value; increment beats campaign; later
  beats earlier. A per-increment opt-out does not lower the campaign's dials.
- **The per-review opt-out only ever subtracts.** There is no "add checklist 4
  this commit": what a commit's review runs is set by its node and the dials,
  and a dial set for one increment applies to that increment alone, after which
  the campaign's setting resumes.
- **"No dial removes the full review" is a statement about _dials_.** The
  human's explicit per-review opt-out still reaches the full review; no dial
  does. An agent never proposes that one, and nothing mechanical catches it.

The phrases that set a dial, and the per-review opt-out's, are
[HUMANS.md § Override grammar](./HUMANS.md#override-grammar).

**Two known gaps, recorded so they are not rediscovered as defects:**

- **No re-review trigger exists for work that landed at a leaner dial and later
  became load-bearing.** A dial chosen while a module was peripheral keeps
  applying silently once it is not. A trigger is not the cheap fix it looks
  like: a condition broad enough to be true fires the moment the module is used,
  one narrow enough not to fire is decoration, and nothing at write time tells
  the two apart.
- **Nothing records the GROUND for a leaner dial.**
  [§ Work routing and ceremony](#work-routing-and-ceremony)'s lead says a leaner
  dial "is earned by a strong twin" — a claim no artifact can support or refute,
  since no `twin-doc` value asserts that anyone holds a twin. As written it is
  aspirational, not checkable.

### Prospective and retrospective documentation

**`prospective`** — the default — means the 0.1–0.3 artifacts are written
**before** the code and constrain it, and that 0.2's answer is settled before
types lock even where it produces no file. The word is already this repo's, for
the DOCS.md sketch "written prospectively in Phase 0"; using it for the whole
artifact set is a deliberate **widening** of its extension, stated here rather
than assumed.

**`retrospective`** means the documentation is produced after the code exists.

> ⛔ **`retrospective` is blocked and may not be used.** Under it, 0.1, 0.2 and
> the DOCS half of 0.3 all defer, so **the Phase-0 node's checklist 1 has no
> inputs at all** — not the README, and not the twin where one is owed — and
> Phase 0 reduces to types plus tests, which collides with the
> Phase-0-before-Phase-1 invariant. (That is a different condition from the
> ordinary `twin-doc: none` path, where checklist 1 has the README and the twin
> is not owed; a review with one input is a review, a review with none is a
> scheduling error.) Resolving that collision needs a human ruling that has not
> been made. **Its price, whatever the resolution: each function's
> implementation loses its structural target**, because there is no sketch to
> hold the implementation against. Saying that plainly is what lets the
> documentation be asked for without pretending the design discipline happened.

### Who decides, and where the answers are recorded

**Who:** four kinds of answer — the kind of work, the direction, the dials and
`twin-doc` — and three kinds of owner.

- **The agent states two of them** — the kind of work (derived from the path)
  and prospective/retrospective — because each has a safe default, and a
  question whose answer is almost always the default is friction on a path that
  should have none.
- **The human sets the dials**, and the agent never sets or lowers one; at Phase
  0 the agent asks for each dial not set, recommending its default
  ([the `phase-0` skill § Asks before the Phase-0 one-shot](./.claude/skills/phase-0/SKILL.md#asks-before-the-phase-0-one-shot)),
  and an unset dial is recorded at its default
  ([the `commit` skill § The settings line](./.claude/skills/commit/SKILL.md#the-settings-line)).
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

**Why `twin-doc` is asked, given the friction argument above.** That argument
still holds and is the reason the other two are stated — so the twin ask is
shaped to owe almost nothing: it fires **once per Phase-0 increment, not once
per commit**; the near-universal answer is one word; and silence resolves to the
same default the agent would have supplied anyway. What it buys for that price
is that the default becomes a **recorded answer** instead of an assumption
nobody was ever asked to confirm.

**Where:** the commit body — its form, and every key the line can carry, are in
[the `commit` skill](./.claude/skills/commit/SKILL.md#the-settings-line).

**An answered ask is not put again, but for the twin ask.** The standing rulings
in the plan hold the answers to asks that recur, and the agent reads them before
an ask
([the `phase-0` skill § Asks before the Phase-0 one-shot](./.claude/skills/phase-0/SKILL.md#asks-before-the-phase-0-one-shot)).

### ceremony

A `ceremony` key in an older commit's settings line, written before the dials,
reads by this table: its AR-1 to AR-4 name the reviews checklists 1 to 4 run at
the review nodes, and its AR-5 the full review
([the `adversarial-review` skill § Review nodes](./.claude/skills/adversarial-review/SKILL.md#review-nodes)).

| Value                         | Fires                                                                    |
| ----------------------------- | ------------------------------------------------------------------------ |
| `full`                        | AR-1 · AR-2 · AR-3 · AR-4 · AR-5                                         |
| `medium` _(the default then)_ | AR-1 · AR-3 · AR-5 — the design gate, the test challenge, the drift read |
| `light`                       | AR-5 only                                                                |

## Development Workflow

### Shared-worktree git mechanics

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
  [measured: prettier 3.8.1, a scratch repository]; every other path in the
  repository a tool reads or writes, but for the shared-tree class's — Read,
  Grep, Glob, Edit and Write, and every shell command but git's and the
  subshell's, the session's and every spawn's — is `<wt>/<path>`, a path a brief
  or prompt hands relative to `<wt>` included, and every brief and review prompt
  names `<wt>`. A bare `HEAD` in a command run from the shared tree names the
  base, and run under `-C '<wt>'` the branch: the governance's commands keep
  their `HEAD` and are read through this rule. **The shared-tree class** stays
  in the shared tree, never under `-C '<wt>'`: `npm run worktree:make` and
  `npm run worktree:remove`, the merge gate and the merge into the base,
  `git branch -d`, an abandoned worktree's
  `git worktree unlock .worktrees/<own>`,
  `git worktree remove [--force] .worktrees/<own>` and `git branch -D <own>`,
  `npm run check:push-coverage`, the measured-facts oracle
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
  starting — a session started from a handoff adopting its predecessor's where
  [the `handoff` skill § Cold-start handoffs](./.claude/skills/handoff/SKILL.md#cold-start-handoffs)
  gives, the human's rule — and — under fan-out — bake the numbers into every
  worker brief. The bar, for a function the one-shot cluster implements: the
  function's own files, not the worker's directory
  ([the `one-shot` skill § The quality bar](./.claude/skills/one-shot/SKILL.md#the-quality-bar)).
  For other work: your own directory's test run fully green (show the three
  vitest summary lines), and zero NEW failures outside the named baseline paths.
  Whole-repo green is not the gate — peers hold deliberately-red tests
  mid-increment.
- **A review's changeset is a SHA list, not `baseline..HEAD`.** Foreign commits
  land between a session's own commits faster than any range survives. So the
  dispatching agent hands the reviewer **the session's own SHAs** and states
  that the range form is overridden **in the prompt** — the human's choice; the
  full review's inputs in
  [`.claude/agents/reviewer.md` § Checklist 8](./.claude/agents/reviewer.md#checklist-8-the-full-review)
  keep the range as the fallback where no SHA list is named. Per commit,
  `git show -M <sha>` carries the body, the rename similarity indices and the
  patch together — the three things the full review's settings-line check, the
  rename post-condition and the Loss lens respectively need.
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

All non-trivial changes follow
[§ Incremental Development Workflow](#incremental-development-workflow) below.
For quick reference:

1. Work on your session's own branch, in its own agent worktree — atomic commits
   per increment, the branch merged into its base behind the merge gate (agents
   create branches only through the worktree command or on the human's explicit
   instruction, and no session commits on `main`, which the governance guard
   denies; see [AGENTS.md § Git Policy](./AGENTS.md#git-policy))
2. Follow Phase 0, by its path
   ([the `phase-0` skill § Paths A, B and lite](./.claude/skills/phase-0/SKILL.md#paths-a-b-and-lite))
   → Phase 1 — each function with a Phase 0 suite implemented whole by
   [the `one-shot` skill](./.claude/skills/one-shot/SKILL.md#the-cluster), any
   other change per increment → Phase 2 (see below)
3. Keep the `README.md` current in each affected directory that has one
4. Run quality checks before each commit — scoped to what you changed;
   `check:merge` and CI run `npm run lint` blocking, `lint:js`'s ESLint warnings
   capped (`--max-warnings`) at the count the tree held when lint became
   blocking:

```bash
npx eslint <changed files>                        # code + .mdx
npx markdownlint-cli2 --no-globs "<changed .md>"
npm run lint:prose -- "<changed .md § Prose binds>" # blocks an added sentence over 45 words (DEV.md § Prose)
npx prettier --check --ignore-unknown <changed files>  # the pre-commit hook blocks what this flags; fix with --write
npx tsc --noEmit                                  # stays at the measured baseline
npm run typecheck:scripts                         # when you changed a file under scripts/; stays at the measured baseline — the root tsc checks src/** only
./node_modules/.bin/vitest run --project unit <changed test paths>
```

`npm run validate` (typecheck + governance check + hook tests + format check +
test + lint, lint last; it omits `typecheck:scripts` and the build) runs those
checks repo-wide, the browser test project included; `check:merge` runs CI's
steps, the build among them, and is the merge's gate.

### 3. Conventions Checklist

- [ ] Named function/const, then `export default` at bottom
- [ ] Direct imports from source files (no barrels), always with `.js` extension
- [ ] Named `function` declarations (arrows only for inline callbacks)
- [ ] No `this` keyword, no mutable closures
- [ ] Default empty object `= {}` on all destructured parameters
- [ ] Verb-first naming; predicates prefixed with `is`/`has`/`can`/`should`
- [ ] Types where
      [`conventions` § 2](./.claude/skills/conventions/codebase-conventions.md#2-type-location-convention)
      puts them; prefer `type` over `interface`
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
- [ ] `README.md` current in every modified directory that has one
- [ ] Phase 0 step 0.2 discharged and recorded: the commit body carries the
      work-routing settings line, and at any `twin-doc` other than `none` every
      named twin document exists and is current
- [ ] `DOCS.md`, where one is owed, written at step 0.3 (new module) or updated
      on a structural change, with the human's approval
      ([AGENTS.md § Two-Tier Autonomy](./AGENTS.md#two-tier-autonomy)); reflects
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

#### Triangulation

[`phase-0` § Triangulation](./.claude/skills/phase-0/SKILL.md#triangulation).

#### Dependency-order coverage

[`conventions` § Dependency-order coverage](./.claude/skills/conventions/testing.md#dependency-order-coverage).

#### ZOMBIES Sequencing

[`phase-0` § ZOMBIES Sequencing](./.claude/skills/phase-0/SKILL.md#zombies-sequencing).

#### Fake It (Till You Make It)

**Fake It** means returning a hardcoded value to pass a function's first test in
a code change outside Phase 0, where tests are written one at a time
([§ Phase 1](#phase-1-tdd-implementation)). It is a legitimate and intentional
TDD move — not a shortcut. It gives you a Red → Green cycle with near-zero
implementation risk, confirming the test harness works before writing real
logic. A function with a Phase 0 suite has that suite whole before its code is
written
([the `one-shot` skill](./.claude/skills/one-shot/SKILL.md#the-cluster)), so
Fake It is no move there; a hardcoded value that passes such a suite is the
residue [checklist 4](./.claude/skills/adversarial-review/checklists.md#4-code)
looks for.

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

A code change outside Phase 0
([the `phase-0` skill § Paths A, B and lite](./.claude/skills/phase-0/SKILL.md#paths-a-b-and-lite))
uses TDD with atomic increments: one unit test = one increment of work. A
function with a Phase 0 suite is implemented whole against that suite instead,
and committed once
([the `one-shot` skill](./.claude/skills/one-shot/SKILL.md#the-cluster)).

### Phase 0: Documentation Specification (before any code)

In
[the `phase-0` skill](./.claude/skills/phase-0/SKILL.md#phase-0-documentation-specification-before-any-code).

### Phase 1: TDD Implementation

For each behavioral increment of a code change outside Phase 0 (a function with
a Phase 0 suite is implemented whole against that suite by a fresh worker
instead —
[the `one-shot` skill § The cluster](./.claude/skills/one-shot/SKILL.md#the-cluster)):

1. **JSDoc/TSDoc** — document the behavioral contract (with `@remarks` for
   consumer-facing "why")
2. **Stub function** — create function with stub body
3. **Placeholder types** — `any`/`unknown` to unblock; tighten later
4. **Lint checkpoint 1** — `npx eslint <new-file>`. Fix violations.
5. **Unit test** — write ONE failing test, in ZOMBIES order; exactly one test
   goes red per increment. Start with the degenerate case (Zero) if this is the
   first for this function. Then ask: _could this be passed by returning a
   hardcoded value?_ If yes, note what the second test will be — the one that
   makes hardcoding impossible — before moving on.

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
     its triggers, its extraction rule and the DOCS contract live there. Inside
     a one-shot cluster the same triggers bind the worker: one that fires is its
     FLAG
     ([the `one-shot` skill § Reports](./.claude/skills/one-shot/SKILL.md#reports)).

10. **Lint checkpoint 4** — final `npx eslint` on modified files (plus
    `npx markdownlint-cli2 --no-globs` for any modified `.md`, and
    `npm run lint:prose --` for those [§ Prose](#prose) binds). Should be clean.
11. **Update types** — finalize based on actual implementation
12. **Self-review** — simplest solution? only what requested?
    junior-maintainable?
13. **Quality checks** — scoped to the increment: `npx tsc --noEmit` and, for a
    file under `scripts/`, `npm run typecheck:scripts` (each baseline-delta; the
    root `tsc` checks `src/**` only), the unit project for this module
    (`./node_modules/.bin/vitest run --project unit <paths>`), and the per-file
    lint checkpoints from steps 4/6/8/10. Repo-wide `npm run lint` blocks at
    `check:merge` and in CI; the per-file checkpoints catch a file's lint first.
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

Tests verify behavioral correctness; only a human eye at a running dev server
catches layout shift, flicker, focus behavior, keyboard feel, accessibility
regressions, and visual polish. **When a TDD increment of a code change outside
Phase 0 adds a user-observable change** (a new UI element, a new button, a new
behavior visible in the browser), a **🔍 Sandbox checkpoint** step is inserted
into its cycle **between step g (quality checks green) and step h (the commit's
own review)**; the cycle below, the checkpoint's steps and its redirect policy
apply to such an increment. Inside a one-shot cluster, a user-visible change is
the worker's FLAG
([the `one-shot` skill § Reports](./.claude/skills/one-shot/SKILL.md#reports)),
observed and recorded by the orchestrator before step 9 of
[its cluster](./.claude/skills/one-shot/SKILL.md#the-cluster), and put to the
human as that section gives.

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
   per-file lint checkpoints clean on every changed file. `check:merge` then
   runs repo-wide lint, blocking.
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
exists so a reader who arrives at it is sent somewhere real.

### Atomic Commits

Each passing TDD cycle of a code change outside Phase 0 = one atomic commit; a
function with a Phase 0 suite is committed once, whole
([the `one-shot` skill](./.claude/skills/one-shot/SKILL.md#the-cluster)):

- One behavior or milestone per commit
- Descriptive message: `add: createConfig expands boolean shorthand`
- Commits go to the session's own branch, in its worktree, and reach the base
  through the merge gate — never directly to the shared tree's branch (on `main`
  the governance guard denies it); any other branch only when the human
  explicitly instructs ([AGENTS.md § Git Policy](./AGENTS.md#git-policy))
- **A rule amendment ships as its own commit**, but for the human's exemption
  the `commit` skill gives — see
  [the `commit` skill](./.claude/skills/commit/SKILL.md#messages-and-bodies).
- **The body follows one contract** — see
  [the `commit` skill](./.claude/skills/commit/SKILL.md#messages-and-bodies).

### What NOT to Do

- In a code change outside Phase 0, no implementing multiple behaviors before
  testing
- In a code change outside Phase 0, no skipping the refactor step
- No skipping doc updates ("I'll do it at the end")
- Each edit should do exactly one thing
- **No full implementations in plans** — plans describe BEHAVIOR and INTENT, not
  code. Pseudocode is allowed when describing a proposed strategy.
- **No regenerating a document you were asked to edit** — edit it in place,
  sentence by sentence; a section you re-draft is in
  [`lossless-editing` § Scope](./.claude/skills/lossless-editing/SKILL.md#scope)
  and is pivoted
  ([its § Pivot, not summary](./.claude/skills/lossless-editing/SKILL.md#pivot-not-summary)).

## Adversarial Review Protocol

Each review but the security review runs at a node of
[the `adversarial-review` skill § Review nodes](./.claude/skills/adversarial-review/SKILL.md#review-nodes),
or as
[its full review](./.claude/skills/adversarial-review/SKILL.md#the-full-review),
on the registered `reviewer`, spawned with the `review` dial's model; each
review's inputs are in
[`.claude/agents/reviewer.md`](./.claude/agents/reviewer.md), passed as paths,
not pasted contents: the reviewer has Read and Bash — `git grep` covers search —
and pulls its own inputs
([AGENTS.md § Adversarial Review Protocol](./AGENTS.md#adversarial-review-protocol)).
Step 9's review is spawned with the `worker-review` dial's model
([§ Sub-model dispatch](#sub-model-dispatch)). The protocol — how to run a
review
([§ How to Run an Adversarial Review](./.claude/skills/adversarial-review/SKILL.md#how-to-run-an-adversarial-review)),
the
[agent prompt structure](./.claude/skills/adversarial-review/SKILL.md#agent-prompt-structure),
the
[verdict definitions](./.claude/skills/adversarial-review/SKILL.md#verdict-definitions)
and the
[resolution rules](./.claude/skills/adversarial-review/SKILL.md#resolution-rules)
—, the focus areas of the design challenge, the architectural sketch challenge,
the test strategy challenge, the implementation audit and the pre-merge review,
and the levelled security review are in the
[`adversarial-review` skill](./.claude/skills/adversarial-review/SKILL.md#adversarial-review-protocol).
When you dispatch a security review, read its § When it runs, § Built-in review
commands and § Fixes and record yourself
([the skill's § Security review](./.claude/skills/adversarial-review/SKILL.md#security-review)).
[§ Sub-model dispatch](#sub-model-dispatch) stays here.

### Sub-model dispatch

Model selection for a spawn follows one mechanism: an explicit `model` parameter
overrides the agent definition's frontmatter, which overrides inheriting the
spawning session's model. Every review an agent spawns runs on the registered
`reviewer`, which carries no model pin
([`.claude/agents/reviewer.md` § Report](./.claude/agents/reviewer.md#report)) —
the roster check fails a `model:` line in it other than `inherit`
([scripts/README.md § Scope of each check](./scripts/README.md#scope-of-each-check)).
**Pass the `review` dial's model as the `model` parameter when spawning a
review** — the human's dial, set per piece of work; the reasoning from "this
commit is small" to a cheaper one is the human's, never yours (below), and the
settings line records it
([the `adversarial-review` skill § Review nodes](./.claude/skills/adversarial-review/SKILL.md#review-nodes)).
At its default the dial is the model of the session the human launched, its
current model as the agent last knows it, passed as its alias — the full review
a downgrade fires excepted (below) — so a review's model follows the session's
only through the dial's default, and naming a cheaper session names cheaper
reviews too
([the `handoff` skill § 4](./.claude/skills/handoff/SKILL.md#4-hand-the-swap-to-the-human--an-agent-never-hands-itself-off)).
Step 9's review gets the `worker-review` dial's model instead, the human's dial.
Unset, it is the `review` value, so at its default it follows `review`. A small
path-B change's merged review and step 9 where the security trigger fired stay
on `review`
([the `adversarial-review` skill § Review nodes](./.claude/skills/adversarial-review/SKILL.md#review-nodes)).
The `fanout` skill § 4 launch check
([the `fanout` skill § 4](./.claude/skills/fanout/SKILL.md#4-validate-the-decomposition-context-free-mandatory)),
or a checker a brief adds before a review, and the Plan-agent pass get the
`plan` dial's model as their `model` parameter — the human's dial, by default
the session's model, which they then inherit with no parameter. The handoff's
context-free check is a review node, on the dial's model
([the `handoff` skill § 3](./.claude/skills/handoff/SKILL.md#3-validate-context-free-mandatory)).
The worker's model is the `worker` dial's — the human's, by default `sonnet`,
which the registered `tdd-worker` pins in its frontmatter; at another value the
spawner passes it as the `model` parameter, and the settings line records it. A
one-shot is bounded by its Phase 0 suite, its coverage gate, at `tests: full`,
Stryker, and a checklist 4 review on the `review` dial's model — so a weaker
worker shows up as rerolls and BLOCKED reports, a cost; what no review at step 9
reads is a point the worker declines, which the full review reads from the
ledger. A spawner passes a worker no `model` but the dial's
([the `one-shot` skill § Who runs it](./.claude/skills/one-shot/SKILL.md#who-runs-it)).
That checklist 4 review runs on the `worker-review` dial's model, the `review`
value unless the human sets it. The session's own model — the orchestrator's,
and the Phase 0 it writes — is the one the human launches it on; an Opus Phase 0
under a Fable orchestrator is the human's `/model` switch at the Phase-0 gate,
the rule below for a mid-session switch applying.

Reasoning: a review should track or exceed the authoring model's tier — a
reviewer below the author's tier is the most likely to rubber-stamp the author's
subtle drift — and at its default the dial keeps reviews at the session's tier.
Tier choices are a directional cost/quality trade, not a measured optimization.
A `worker-review` value below the `worker` dial's reviews each function below
its author's tier, the human's call; what still reads that code at the `review`
tier is the full review's checklist 8 over the session's commits, not a second
checklist 4.

**At the dial's default, that tracking is narrower than it reads.** Inside one
session it is automatic — the spawning session _is_ the authoring session.
Across a boundary it survives only because the full review also runs _"at the
last commit before a handoff, whichever comes first"_
([the `adversarial-review` skill § The full review](./.claude/skills/adversarial-review/SKILL.md#the-full-review)),
and what that buys is **one at-tier full review per stretch of work** — not an
at-tier _last_ one: where a handoff falls mid-branch, the merging session's full
review reads the whole branch's diff, a predecessor session's commits included,
below the tier that wrote them after a downgrade at that handoff; and after a
mid-session downgrade, the session's last full review reads the work before the
switch below the tier that wrote it, that work's at-tier read being the full
review the switch fired (below). Weaken the handoff trigger and even the
per-stretch coverage goes, silently.

**The Phase-0 node's review has no equivalent trigger.** Two human-facing
defaults keep it near the authoring tier and neither is a guarantee: Phase 0
design work is assigned to the strongest tier
([HUMANS.md § Model selection rules](./HUMANS.md#model-selection-rules)), and
Phase 0 defaults to one session
([HUMANS.md § Session sizing rules](./HUMANS.md#session-sizing-rules)). Both
speak to session boundaries; neither speaks to a tier change inside one. At the
dial's default, a Phase 0 that crosses a downgrade gets its artifacts challenged
below the tier that wrote them; the full review the switch fires reads that work
at its tier, but with the full review's checklist, not the Phase-0 node's.

**A mid-session tier downgrade is the same discontinuity as a handoff**, so
[the full review](./.claude/skills/adversarial-review/SKILL.md#the-full-review)
runs on it — while obliging none of a handoff's other artifacts. You cannot
detect the switch yourself: the environment block goes stale at exactly this
event, so you learn it when the human says so, or when an unpinned subagent
reports a tier you did not expect. The governance that binds you does not change
with the tier: `AGENTS.md` binds every agent. A `worker-review` value the human
set keeps its model across the switch; at its default it follows `review`. A
`review` value the human set keeps its model across the switch; at the dial's
default the reviews move with the session's own work and its validators, from
when you learn of the switch — so an upgrade needs none of this. At the dial's
default the full review a downgrade fires runs on the pre-switch alias, the
human's rule, so the at-tier full review above holds across the switch; where it
runs lower — the human names a tier for it, as under a usage cap — the limit
stands, it reads the work from below, and the agent says so to the human, in the
plan file and in the handoff where one follows; where the spawn on the
pre-switch alias fails and the human has named no tier, the agent asks the human
and never passes a lower alias itself. The human's half — reaching a clean
boundary before switching — is
[HUMANS.md § Model selection rules](./HUMANS.md#model-selection-rules).

**A downgrade recommendation is permitted; a silent one is not.** Proposing a
cheaper session model proposes cheaper reviews — at the `review` and
`worker-review` dials' defaults every one, its handoff and full reviews
included, but for the full review a mid-session switch fires (above) — say so in
the same breath. No gate is removed, so this is not the agent-side lightening
[AGENTS.md § Execution mechanics](./AGENTS.md#execution-mechanics) forbids; what
drops is the tier the gates run at, and nobody consents to a cost that was never
named. Every reviewer opens its report with the tier it ran as, so the drop is
visible even when no one announced it.

**The line under all of it: you may state anything whose worst case is more
expense, and never anything whose worst case is fewer gates** — but for the
human's exemption [AGENTS.md § Communication](./AGENTS.md#communication) states.
That is why a session's model is yours to name and a dial is not — a wrong tier
costs money, a wrong dial can cost a gate that never fired. Naming a model is
therefore a resource call, required at a handoff
(`.claude/skills/handoff/SKILL.md` step 4) and permitted any time. What stays
forbidden is the route, not the destination: **you never reason from _"this
increment is mechanical"_ to a cheaper anything**, because that classification
is the move [AGENTS.md § Execution mechanics](./AGENTS.md#execution-mechanics)
forbids, whatever it is then used to justify. Reasoning effort is the human's
too. One rule sets it, the human's: a parent sets each session it started to
`high` effort while it plans and `medium` while it executes, since planning
wants the deeper pass and execution runs against an approved plan —
`set_session_effort` when it starts the session and after it approves the
session's plan, the app asking the human where it does; a plan the human
approves, or a re-entry into plan mode, the human sets in the app. A subagent's
effort is not set: whether a spawn inherits it is unmeasured
([HUMANS.md § Model selection rules](./HUMANS.md#model-selection-rules)).

## Linting Conventions

Code quality runs through six tools:

- **`npm run lint`** is a four-step compound over three linters: **ESLint** (two
  passes — logic and patterns on `.ts`/`.js`, and `.mdx`), **markdownlint-cli2**
  (`.md`), **ls-lint** (file names)
- **`npm run lint:prose`** — the length of each sentence a change adds to an
  `.md` file ([§ Prose](#prose)); outside `npm run lint`, `check:merge` and CI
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
npm run validate       # typecheck + governance check + hook tests + format check + test + lint (not typecheck:scripts)
```

Per-file checkpoints — the compound script does not forward file arguments, so
use the underlying tools directly:

| File type          | Command                                                                                                               |
| ------------------ | --------------------------------------------------------------------------------------------------------------------- |
| `.ts` `.js` `.mdx` | `npx eslint <file>`                                                                                                   |
| `.md`              | `npx markdownlint-cli2 --no-globs "<file>"`, then, where [§ Prose](#prose) binds it, `npm run lint:prose -- "<file>"` |
| any file           | `npx prettier --check --ignore-unknown <file>` (fix: `--write`)                                                       |

### Pre-commit Hooks

Husky runs one checker automatically: the staged-format checker before each
commit and each merge commit (`.husky/pre-commit`, `.husky/pre-merge-commit`),
in the shared tree and in an agent worktree `worktree:make` made, which gets a
copy of `.husky/_`; no hook checks the commit message, the human's rule; its
bypass is the human's, never an agent's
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
checkpoints and, blocking, by `check:merge` and CI, never by the hook.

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

**A retirement may not leave undefined a convention `DEV.md` uses.**

### TypeScript Strict Mode

All TypeScript strict checks are enabled. Run `npm run typecheck` to verify.

### Manual Review Conventions

The conventions no lint rule checks are listed in
[the `conventions` skill § What lint enforces, and where](./.claude/skills/conventions/SKILL.md#what-lint-enforces-and-where);
these particular rules require human code review — ESLint cannot check them. One
more, not a code convention: `README.md` kept current in every modified
directory that has one ([Conventions Checklist](#3-conventions-checklist)).

### Teaching Moments for Linting Errors

When linting errors occur, treat them as teaching opportunities — explain WHAT
and WHY, not just how to fix.

| Rule                             | Concept to Teach                                                      |
| -------------------------------- | --------------------------------------------------------------------- |
| `prefer-template`                | Keep `+` for math only. Template literals prevent type coercion bugs. |
| `arrow-body-style`               | Implicit returns signal "pure transform"; braces signal "does more."  |
| `functional/no-this-expressions` | `this` binding changes based on call-site. Closures are explicit.     |
| `sonarjs/no-duplicate-string`    | Magic strings → named constants for searchability and refactoring.    |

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

### The tracked rule: study-lenses region boundaries, in three tiers

The package's regions are `contracts/`; `lenses/`; one per language — a
directory under the axis `evaluators/`, named in full, or under `languages/`,
which the axes `evaluators/` and `embodiments/` together replace, while a
language is left there; one per notation — an embodiment module's directory,
inside its language's folder under the axis `embodiments/`, whose path there,
its folders joined by `:`, is the module's id; `orchestrate/`; the generic shelf
`lib/` (the layout the package README's § The shape of the package and the
container READMEs state); and the package's shared-component shelf
`components/`.

**The shelf rule is up-or-across** (the package README's glossary states it —
**shelf**, **up-or-across**, **shared component**). A shelf is a `lib/` or a
`components/`, the shared machinery of the directory that holds it; any
directory but an axis — `evaluators/`, `embodiments/` or `languages/` — may hold
one. An importer takes from its own and every enclosing directory's shelves, or
from a sibling's public surface, and never from a sibling's shelf; a shared
thing may sit on any shelf every importer reaches, the lowest not required. A
`lib/` holds plain TypeScript and no React; a shared React component lives in a
`components/` with its core logic in plain TypeScript tested apart from its
view. The zones below see reaches between regions only;
`eslint-rules/tests/study-lenses-shelves.test.ts` (the shelf test) checks every
import in the package against the rule, reaches inside one region included, and
`eslint-rules/tests/study-lenses-zones.test.ts` (the zone test) lints fixtures
against the live zones.

1. **A region may depend on a sibling's public surface (its `index.ts`, its
   `types.ts` or a file of its `types/`) but never reach into its `lib/`
   internals — nor into any `lib/` or `components/` nested inside it, at any
   depth.** Generated as one `import/no-restricted-paths` zone per (target,
   from) pair over the `STUDY_LENSES_REGIONS` array in `eslint.config.mjs`, each
   zone's `from` listing every shelf inside the region. The generic shelf `lib/`
   and the package's `components/` are shelves at their top: their leaves are
   public by definition to the regions that may import them, and only a member's
   own nested shelf is private (the cross product also yields zones for a shelf
   a region does not hold, `contracts/` for one — forward protection at no
   cost). A language's `lib/` is that language's, so this tier is also what
   keeps it private to its language — the only zone between two languages under
   `evaluators/` — and `languages/js/lib/**` private to `languages/js/`, with
   exceptions listed in `STUDY_LENSES_LIB_EXCEPTIONS`, keyed by leaf and naming
   the regions permitted to consume it; every other region is held to the rule
   on those leaves too. A region is dropped from a leaf's list the day its
   import goes, and the rule closes over that pair.
2. **A language left under `languages/` never imports another language, nor
   another it.** One zone per ordered pair over `STUDY_LENSES_LANGUAGES` with a
   `languages/` region on either side, at any depth. Two languages under
   `evaluators/` are held by tier 1 alone: an evaluator imports any evaluator,
   of any language and at any depth, by its public surface, and never a shelf
   inside another language. A leaf another language needs is not reached where
   it sits: a leaf that knows no language moves to the package's `lib/`, and one
   that knows its language is published on that language's public surface and
   imported across; what is a contract lives in `contracts/`.
3. **`contracts/` imports only `contracts/`, and no framework** — all contracts
   are language-agnostic. One zone refuses `contracts/` every other region's
   top-level directory — all but `evaluators-deprecated/`, which no zone names —
   listed in `STUDY_LENSES_OUTSIDE_CONTRACTS`; a `no-restricted-imports` block
   refuses it `react` and `react-dom`, since a zone cannot refuse a package. A
   kind's conformance factory, under its `tests/`, is a contract file like any
   other, and a member's own tests import it. A language's import of a
   contract's types runs the other way, a language-to-contract edge tier 1
   already allows.

**The package's `components/` edges** are three more zones: `contracts/` and
`lib/` never import `components/` — `contracts/` imports only `contracts/`, and
a `lib/` holds no React — and `components/` imports only `lib/` and
`contracts/`, since a component the orchestrator and the lenses share knows no
language and no lens.

**One more edge** is a zone: a language under `evaluators/` never imports a
lens. A lens of the `evaluators/` layout lives under `lenses/`, at the package
root. Of the two axes, it imports only the embodiment modules it reads or
translates into and the notional machines it draws, and no evaluator — a clause
no lint holds.

**The notation edges** follow a program's data, from its text to its embodiment
to the rest: what reads a text is a notation, and what a program means — its
program type, its analysis, its evaluators and their machines — is its
language's. The edges:

- A notation, and what a language's folder under `embodiments/` shares among its
  modules (its `types/` and its `catalogs/`), imports any notation, shared
  folder or language under `evaluators/`. It does so for any language and at any
  depth, by public surface, and never takes a sibling's shelf (up-or-across).
- A language under `evaluators/` never imports a notation, nor anything else
  under `embodiments/`.
- A notation never imports a lens.
- A language left under `languages/` imports nothing on either axis.

So a notation that extends another's reading imports the pieces that notation
publishes on its public surface. The rule names no language or notation. Once
wired, `eslint-rules/study-lenses-axes/` judges an import by the first folder of
each of its two paths and by the shelf rule. Once wired, it also refuses what an
axis's rule does not allow, and `import/no-cycle` then runs on both axes.

Until then, zones hold the older, closed rule:

- Each notation is listed in `STUDY_LENSES_NOTATIONS` with its module's id and
  its path under `embodiments/` (its language's folder, then its own). The entry
  also names the languages under `evaluators/` whose programs it produces and,
  by id, the notations it has a declared edge to.
- A notation imports those and no other language under `evaluators/` or
  notation: one zone per refused pair.
- No other language's notation imports what a folder shares, the names listed in
  `STUDY_LENSES_LANGUAGE_FOLDER_SHARED`. What it shares imports no language but
  its own, no notation and no shelf inside another region.
- A language under `evaluators/` refusing `embodiments/`, and either axis
  refusing a lens, are a zone each.
- A language left under `languages/` meets a notation through tier 1 alone.

Tier 1 holds between a notation and every other region, its language included.
No zone sits on `contracts/pack/`: a pack's seam is who reads inside a pack,
which an import zone cannot state.

A region may be listed before its directory holds a file: the zone test holds
such a region by its shape on the live object, and lints fixtures against every
region that has a member.

### Updating boundaries

When the region list changes:

1. Add/remove the region in the `STUDY_LENSES_REGIONS` array in
   `eslint.config.mjs`. A new language joins `STUDY_LENSES_LANGUAGES` too. A new
   notation is an entry of `STUDY_LENSES_NOTATIONS`, with its path, its
   languages and its declared edges, and is a region by that entry. Those arrays
   are the source of truth, not restated here. Once
   `eslint-rules/study-lenses-axes/` is wired, a language or a notation added
   under `evaluators/` or `embodiments/` needs no entry: its folder is its place
2. Add or remove a leaf in `STUDY_LENSES_LIB_EXCEPTIONS`; a new top-level
   directory of the package joins `STUDY_LENSES_OUTSIDE_CONTRACTS`
3. A change to the package `components/` edges goes in
   `STUDY_LENSES_COMPONENTS_REFUSED_TO` (the regions that never import it) or
   `STUDY_LENSES_COMPONENTS_REFUSES` (the directories it never imports — each
   entry refuses its whole subtree, so the entries `languages`, `evaluators` and
   `embodiments` cover every language and notation region); the shelf names are
   `STUDY_LENSES_SHELVES`. Run `eslint-rules/` tests: the shelf test and the
   zone test read these lists live
4. Run `npm run lint` to verify no new violations
5. Update this section only if the _rule mechanism itself_ changes

## Code Quality Anti-Patterns

The self-review anti-pattern table and pre-proposal checklist live in
[the `conventions` skill's self-review.md](./.claude/skills/conventions/self-review.md),
where they fire at step 12 of every code change outside Phase 0 — one canonical
copy, not duplicated here. For a function with a Phase 0 suite, the self-review
is the worker's own run of
[checklist 4](./.claude/skills/adversarial-review/checklists.md#4-code) at step
9 of
[the `one-shot` skill's cluster](./.claude/skills/one-shot/SKILL.md#the-cluster).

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
