# HUMANS.md — Operating Manual for the Human in the Loop

> **Audience: you, the human collaborator.** This file is your protocol; the
> agent's is in `AGENTS.md` (agents and tools not on the principal-agent list)
> and `AGENTS.principal.md` (principal agents — models with the capacity to
> manage context over long sessions, reason strategically/architecturally, and
> delegate effectively; see `CLAUDE.md` for the qualifying list); your style
> across all projects is in `~/.claude/CLAUDE.md`; the contributor conventions
> are in `DEV.md`. Three doors out, one door in: this is your door. It captures
> _your end of the bargain_ — protocols you follow, when to /clear, when to
> commit, how to coach the agent, and how to override its safety rails when you
> need to.

## Why this file exists

The 5-hour Opus limit ran out faster than expected. Long sessions accumulate
context cruft (rejected alternatives in plan files, stale handoff folders, agent
self-reports of relevance that aren't reliable signals). Subagent spawns are
intended to reload the matching governance doc as fresh context per spawn, but a
harness reliably doing so for every spawn path isn't something this repo can
verify — see
[AGENTS.md § Orchestrated delegation](./AGENTS.md#orchestrated-delegation), or
[AGENTS.principal.md § Orchestrated delegation](./AGENTS.principal.md#orchestrated-delegation)
if that is the file `CLAUDE.md` routed you to, for the explicit-read backstop
that doesn't depend on it. Opus on max for everything (including AR-3/AR-4
reviewers that don't need it) burns tokens that Sonnet would handle
indistinguishably.

This file's protocols are the discipline that recovers session efficiency
without sacrificing the rigor that makes the work hold up.

---

## Contents

- [Session sizing rules](#session-sizing-rules)
- [Model selection rules](#model-selection-rules)
- [Plan-clutter discipline](#plan-clutter-discipline)
- [Coaching contract](#coaching-contract)
- [Override grammar](#override-grammar)
- [Tool inventory](#tool-inventory)
- [Verification rituals](#verification-rituals)
- [Field protocols](#field-protocols)
- [Anti-protocol — patterns to catch yourself in](#anti-protocol--patterns-to-catch-yourself-in)
- [What NOT to delegate to the agent](#what-not-to-delegate-to-the-agent)
- [Working with the agent — quick habits](#working-with-the-agent--quick-habits)
- [Governance rationale](#governance-rationale)
- [Update triggers](#update-triggers)

---

## Session sizing rules

Long sessions decay. Plan for it.

**Default to one Phase 0 increment per session, then `/clear`.** Phase 0 (DDD:
0.1 the README, with the ubiquitous-language glossary inside it → 0.2 the twin,
asked for and produced only where one is owed → AR-1, on the README and any twin
owed → 0.3 types.ts + the DOCS.md sketch + the ZOMBIES suite, written for real
and committed skipped → AR-2 → review, resolve, commit → your gate) is heavy
context — the suite at 0.3 makes it heavier than the step count suggests. Phase
0 + Phase 1 in one session is where context decay starts to bite. After Phase 0
commits land, the natural break point is now. The agent should remind you of
this when Phase 0 finishes; you decide whether to push through.

**Commit between increments, not at session end.** Each passing TDD cycle is one
atomic commit. If you finish three increments before committing, you have three
commits to write at once with stale context — that's the recipe for sloppy
commit messages and skipped doc updates.

**`/clear` after milestone, not on the wall.** The 5-hour limit sneaks up. By
the time you notice you're at 80% context, you're already paying compaction tax
(Anthropic team's own data: ~90% code quality drop, per `~/.claude/CLAUDE.md`
Anthropic-tips section). Stop at ~75% context, not 80% — the last 20% is
compaction-tax territory. Better cadence: after every committed milestone (Phase
0 done, increment shipped, AR-5 closed), check in with yourself — does this
session need to continue, or is now the natural break?

**Don't trust the agent's self-report on context state.** When you ask "how much
context do you have left?" the answer is a confident guess, not a measurement.
Trust the statusline (configured to show context %, current model, time
remaining in 5-hour window) over the agent's introspection.

**Handoff folders cost setup time.** `.handoff*/` folders work, but the overhead
of writing them and resuming from them is substantial. Reserve handoffs for
genuinely unfinished multi-session work. For routine Phase 1 increments, the
plan file + git history is sufficient handoff.

---

## Model selection rules

You're on the Max plan. Opus is the default. Reserve Sonnet for tasks where the
quality cliff is small or absent.

**Use Opus for:**

- Phase 0 design work — the DDD thinking, across all three steps: the README and
  the ubiquitous-language glossary inside it; the twin ask, and the twin itself
  wherever one is owed; and types.ts with the architectural sketch in DOCS.md
  **and the ZOMBIES suite** — 0.3 is three artifacts, and the suite is the one
  that makes it expensive
  ([the `phase-0` skill](./.claude/skills/phase-0/SKILL.md#phase-0-documentation-specification-before-any-code))
- AR-1 (Design Challenge) — drift / cross-cutting (the one pinned judgment
  review; AR-2 and AR-5 are deliberately NOT pinned — they inherit the session's
  model so they track the authoring tier, see
  [DEV.md § Sub-model dispatch](./DEV.md#sub-model-dispatch))
- Plan authoring, especially in plan mode
- Hard refactors where the structural target is unclear
- Cross-cutting changes that touch multiple modules

**Use Sonnet for:**

- AR-3 (Test Strategy Challenge) — implementation correctness
- AR-4 (Implementation Audit) — implementation correctness
- Post-gate TDD increment work (the phase boundary, not a judgment about how
  clear the path looks — that judgment is the self-classification
  [DEV.md § ceremony](./DEV.md#ceremony) distrusts)
- Lint / format cleanup
- Single-file fixes
- Routine doc edits inside an established structure
- Researching files (Explore subagent — most reads don't need Opus reasoning)

**Use Haiku for:**

- File moves / renames
- Format-only changes
- Commit message proposals (when the changeset is small)
- Trivial subagent reads that need only "find this and report it"

**Sub-model dispatch when spawning subagents:**

AR-1/AR-3/AR-4 pin their model via the registered `ar-N` agent definitions'
frontmatter (opus/sonnet/sonnet); AR-2/AR-5 inherit the spawning session's
model. Never pass a `model` parameter when spawning an AR — it would silently
override the configured roster. The authoritative table lives in
[DEV.md § Sub-model dispatch](./DEV.md#sub-model-dispatch); if the agent doesn't
follow it without prompting, point it there.

You can also set per-agent default models in `.claude/agents/<name>.md`
frontmatter (`model: sonnet`) for any reusable agent definition — the registered
reviewers live in this repo's `.claude/agents/`, not the global
`~/.claude/agents/`.

**Switching tier mid-session — let the agent reach a clean commit boundary
first.** Otherwise expect an AR-5 at the switch, which is what
[DEV.md § AR-5](./DEV.md#ar-5-pre-merge-review) now obliges: AR-2 and AR-5
inherit your tier, so a downgrade with work still standing leaves that work
reviewed below the tier that wrote it. Two things the agent cannot do for you
here. It **cannot detect the switch** — its environment block goes stale at
exactly that event, so it learns your new tier only when you say so or when an
unpinned subagent reports one it did not expect; tell it. And a downgrade can
move the session **off `CLAUDE.md`'s qualifying list**, so a different
governance file binds it than the one it read at session start — say so, and it
re-runs the router. An upgrade needs neither: the next review is stronger.

**Reasoning effort is a separate dial from the tier, and it is also yours.**
Nothing in the roster models it — the dispatch mechanism is the `model:`
frontmatter key and nothing else — and **whether a spawned subagent inherits
your effort setting has never been measured here**. Until `harness-probe` is
extended to report it, treat effort as not modeled: no rule in this corpus keys
off it, and none should until there is a measurement to key off.

---

## Plan-clutter discipline

Plan files grow rejected alternatives, "how we got here" history, and "what we
considered" footnotes. Over time, you can't tell live decisions from rejected
ones. The plan stops being a checklist and becomes archaeology.

**Live plan ≠ history book.** When a decision lands, prune. Rejected
alternatives go to git history (the commit message can summarize), not the live
plan file. The plan represents _what we are doing now_, not _what we
considered_.

**On resume after compaction or a fresh session:** read the plan file once and
ask yourself: "If a new agent picked this up cold, would the plan tell them what
to do, or would they have to read between the lines?" If the latter, prune
before continuing.

**The agent should help you prune, not generate clutter.** When the agent
proposes plan updates that include "considered alternatives", "previous
attempts", or "context for why we're not doing X", redirect: _"Drop the history.
Keep only what's still live."_

The mirror rule for end-state docs (READMEs, DOCSes, types.ts) is in
[`DEV.md` § What goes in docs vs. plans vs. handoffs](./DEV.md#what-goes-in-docs-vs-plans-vs-handoffs):
process talk that belongs in plan files MUST NOT appear in end-state docs.
Plan-clutter discipline prunes the plan; the docs rule keeps process out of the
contract entirely.

---

## Coaching contract

You and the agent each have responsibilities. Yours, in priority order:

**Push back when the agent is being lossy.** Multi-file refactors, cleanups,
"simplifications", architectural changes — these are exactly the patterns where
the agent has historically broken working systems. AGENTS.md has the warnings.
For any commit that moves, restructures, or trims documentation, **demand the
list of what was dropped, and on a large task the task inventory**
([the `lossless-editing` skill](./.claude/skills/lossless-editing/SKILL.md#large-task-discipline)):
every omission listed with its reason. "Cleaner" is not a justification, and an
empty mechanical listing does not discharge the list — your refusal to accept
unlisted loss is the enforcement half of that rule. When you read a "Mandatory
user warning" from the agent, read it seriously. The fact that it fired means
the agent is in the danger zone, not that it's being overcautious.

**Insist on plan mode for non-trivial work.** Even when the agent is confident.
Especially when the agent is confident. The plan mode discipline catches
misunderstandings before code is written.

**Respond to AR verdicts.** PROCEED, you continue. CONSIDER, the agent should
already be addressing the concerns; verify it actually did, not just claimed it
did. PAUSE means stop and decide together — never let an agent override a PAUSE.

**Verify the Always Works™ checks.** When the agent says "ready for review,"
ask: did you run the code? did you trigger the exact feature? did you observe
the result? Untested code is a guess, not a solution.

**The agent's responsibilities back to you live in `AGENTS.md`** (Risk
Assessment warnings, AR mandatoriness, context-capacity surfacing, Phase 0
non-negotiable invariant) **and `~/.claude/CLAUDE.md`** (certainty
quantification, no marketing speak, leading with risks). When you notice the
agent failing to fulfill one of those, name the missing behavior — that's
coaching.

**ARs are mandatory and not skippable by the agent.** Non-negotiable. The whole
reason ARs exist is that the agent cannot be trusted to assess whether risks are
present in _this particular case_. The agent must NEVER propose skipping an AR
on its own assessment. You are the only one who can override, and you do it via
the override grammar below.

---

## Override grammar

**Only the human uses these phrases.** The agent never proposes them, never asks
"should we skip AR-3 this increment?", never preemptively offers "trivial fix
mode" as a shortcut. If the agent finds itself drafting any of these phrases,
that is the signal it is rationalizing skipping ceremony and must instead
surface the friction explicitly. ARs are mandatory; only the human's explicit
invocation flips that.

**Two things the agent may ask you, and only these** (the second added
2026-08-13) — read them as the "surface the friction explicitly" half of the
rule above rather than an exception to it.

**The ceremony ask.** When a record is about to claim you chose a ceremony level
and you never set one, the agent asks instead of supplying a value. **Your
silence answers for the work, not for the record:** say nothing and the work
runs at `medium`, and the agent must not interrupt you to confirm that — but a
level in a commit body is a ruling, and a ruling nobody made is not one. The
mechanics, including what the agent writes if you don't answer, are canonical in
[DEV.md § ceremony](./DEV.md#ceremony).

**The twin ask.** At Phase 0 step 0.2 the agent asks whether any twin docs are
required, and on "yes" asks **which model** — one or more, recorded as a `+`
list in the canonical order. **Here your silence answers for the record too:**
say nothing and it records `twin-doc: none`, which is the same value it would
otherwise have supplied — so a non-answer costs you nothing and blocks nothing.
That is the opposite of the ceremony rule above, deliberately; the two axes
differ in who owns them, not in whether they have a safe default. Canonical in
[the `phase-0` skill § 0.2](./.claude/skills/phase-0/SKILL.md#02-the-twin--and-the-twin-ask-that-settles-whether-one-is-owed)'s
twin ask.

**What is yours here is telling a permitted ask from a banned one**, because
that judgement is coaching and nothing mechanical makes it. The contrast pair:
_"you haven't set a ceremony level for this campaign — what should the commit
body say?"_ is permitted; _"shall we run this one light?"_ is not, and the only
difference is that the second named a value. An agent that proposes a level,
argues one is appropriate here, or offers you a menu is drafting your phrase —
**push back on that one; answer the other.**

**The one carve-out, so the test above does not misfire.** Offering you a menu
is part of the banned pattern **for ceremony** and is exactly right **for the
twin ask's second question**, which offers `machine` · `user` · `data` for
software work and `learner` · `teacher` for curriculum work, any combination
being recordable as a `+` list. The difference is that those are the axis's
whole closed value set, fixed in `DEV.md` and selected by a path the agent does
not choose — so it is reading you the options, not drafting your answer. **The
set is closed, not frozen**: it gained `data` on 2026-09-01, and the carve-out
survives a widening only because the agent still does not pick which values to
put in front of you. If you are ever offered a subset, that is drafting. A
ceremony menu is drafting, because the agent picks which levels to put in front
of you.

**Phrases below are listed verbatim.** The agent should accept close paraphrases
("skip the alignment check" for "skip alignment check") but reject
reinterpretations ("let's just go" is NOT "skip plan mode").

Sometimes you genuinely need to override the agent's defaults. Use these phrases
— they are recognizable signals to the agent that you have made an explicit,
considered choice:

- **"skip plan mode"** — proceed directly to execution. Agent confirms it heard
  you and proceeds.
- **"skip alignment check"** — bypass the Belgian-flavored alignment checkpoint
  from `~/.claude/CLAUDE.md`.
- **"skip AR-3 this increment, my call"** (or AR-1/2/4/5) — override a specific
  AR. Agent notes the override in the commit/conversation. ARs default to
  mandatory; this is the only legitimate way to skip.
- **"ceremony: full this campaign, my call"** — set the review level. Two slots,
  both closed: swap the value for `medium` or `light`, and `this campaign` for
  `this increment` to scope it to one — so **"ceremony: light this increment, my
  call"** is the other end of the grammar, written out here because this list
  promises literals. `full` fires AR-1 · AR-2 · AR-3 · AR-4 · AR-5; `medium`
  fires AR-1, AR-3 and AR-5; `light` fires AR-5; AR-2 fires on any `types.ts`
  change whatever the level, and at `full` on a `DOCS.md` sketch change too;
  **no level removes AR-5** ([DEV.md § ceremony](./DEV.md#ceremony)). Both
  directions are yours: `medium` is the default, so `full` is a level someone
  has to ask for, and the agent may not pick one, raise one, or lower one. Say
  nothing and the work runs at `medium` — a declared position, not a lapse — but
  see the ask above before that silence reaches a commit body.
- **"override and proceed"** — when the agent has flagged a risk and you
  acknowledge it. Agent proceeds with the risk noted.
- **"trivial fix mode"** — for typo fixes, lint cleanup, format-only changes, or
  other edits that touch a single file with no public-API surface. Phase 0 is
  **not bypassed** — Phase 0 governs _new module establishment work_: the README
  with the ubiquitous-language glossary inside it, the twin ask and the twin
  wherever one is owed, and types.ts with the DOCS.md sketch and the test suite
  ([the `phase-0` skill](./.claude/skills/phase-0/SKILL.md#phase-0-documentation-specification-before-any-code)).
  Trivial fixes aren't Phase 0 work in the first place. If the change touches a
  public type, an exported function signature, a peer-file contract, or a
  `DOCS.md` data flow, **trivial fix mode does NOT apply** and the agent must
  refuse this label. Always Works™ verification still applies in all cases.
- **"meta mode"** — non-code work (planning conversations, reading sessions,
  refactor design). Agent skips test-writing and code-output expectations.
- **"explore only, no edits"** — research session. Agent reads and reports; must
  not produce code changes.
- **"script fan-out, my call"** — authorize a script-driven fan-out, which is
  otherwise blocked pending measurement ([§ Tool inventory](#tool-inventory)).
  The first such launch is a probe run — no real work — because two of its five
  unmeasured preconditions can only be measured from inside the mode. This
  phrase does not lift the block; it authorizes the run that produces the
  measurement that lifts it.

If you find yourself needing an override phrase that isn't here, it's worth
adding to this file rather than improvising — the agent doesn't recognize ad-hoc
phrases reliably.

**The level and the per-AR skip are two separate mechanisms, and both are
yours.** The level declares the gate set for a scope; the per-AR phrase is a
one-off opt-out from whatever gate set is already standing. How they interact
when both are in play — the narrower scope wins and leaves the level standing,
the per-AR phrase only ever subtracts, and **`skip AR-5 …, my call` is legal,
because "no level removes AR-5" is a statement about _levels_** — is canonical
in [DEV.md § ceremony](./DEV.md#ceremony), which binds every agent and tool, and
is not restated here. The one consequence that is yours rather than the agent's:
**nothing mechanical catches an AR-5 skip**, which is why
[§ Anti-protocol](#anti-protocol--patterns-to-catch-yourself-in) names it as a
pattern to catch yourself in.

**Ceremony's record has a narrower home than the other overrides.** The closing
rule below accepts a conversation, a commit message, or a plan-file note. For a
ceremony level a plan-file note is **not enough**: the level is a ruling, and
rulings live in the commit body that carries the work
([DEV.md § Ruling provenance](./DEV.md#ruling-provenance)). A module's own docs
carry no dated ruling line
([DEV.md § No task references in module docs or code](./DEV.md#no-task-references-in-module-docs-or-code)),
so where the level governs a module's ongoing practice a later reader reads it
from the settings lines of that module's own commits,
`git log --format=%B -- <module directory>` (a commit run as a trial of the
drafted governance carries the dials instead). A level that reached no commit
body is not set. This campaign learned that the expensive way — seven increments
shipped carrying a ceremony value no ruling recorded.

**Override is not skip-with-no-record.** Every override should be visible: in
the conversation, in the commit message, or in a plan-file note. Future-you
needs to see "this AR was skipped on 2026-04-28 because [reason]" so the audit
trail isn't broken.

---

## Tool inventory

Quick reference for the tools you can fire (or that I can fire on your behalf).

**Local-session tools (burn 5-hour limit):**

- **`/security-review`** — built-in skill. Reviews the branch against origin's
  default branch, so it fails until `refs/remotes/origin/HEAD` is set
  (`git remote set-head origin main`; the agent may run that for it — why, under
  [§ Governance rationale](#governance-rationale)) and then covers every
  unpushed commit, not one session's. The levelled security review in the
  [`adversarial-review` skill](./.claude/skills/adversarial-review/SKILL.md#security-review)
  adds its findings only when that scope is the session's own SHAs.
- **Local AR-5 via Agent tool** — what the AR Protocol describes
  ([DEV.md § Sub-model dispatch](./DEV.md#sub-model-dispatch)). AR-1/3/4 pin
  opus/sonnet/sonnet via their agent definitions; AR-2/5 inherit. Never pass a
  `model` parameter.
- **Script-driven fan-out ("ultracode")** — a deterministic script spawns and
  sequences the workers instead of the agent. **Blocked pending measurement**,
  and the agent's answer is no until then; ordinary fan-out is unaffected and
  stays the agent's default. Five preconditions are unmeasured and
  `harness-probe` measures none of them today — the block lifts when the probe
  is _extended_ and run, and the first script-driven launch is that probe.
  Details, and why each precondition matters:
  [AGENTS.principal.md § Execution mechanics](./AGENTS.principal.md#execution-mechanics),
  or [AGENTS.md § Orchestrated delegation](./AGENTS.md#orchestrated-delegation)
  for the copy an agent off the qualifying list reads. Whether this mode is even
  available on your plan is not something this repo can verify — check before
  spending a session on it.

**Remote tools (don't burn 5-hour limit, run in cloud):**

- **`/schedule`** — cron remote agents. Useful for nightly doc audits, scheduled
  branch reviews, or "remind me to check X tomorrow." Runs against committed
  state only — no in-flight work visibility.
- **`/code-review ultra`** — multi-agent cloud review of the current branch, or
  of a GitHub PR with `/code-review ultra <PR#>`. `/ultrareview` is a deprecated
  alias for the same command. **Available to you, and billed.** The no-argument
  form bundles the local branch and needs no GitHub remote, but it does need a
  git repository. **You fire it; the agent cannot** — it is user-triggered, so
  an agent that offers to run one is offering something it has no way to do.
  Workable as an AR-5 substitute if you want one: commit the final increment →
  fire it → walk away → read the report next session.

**Configuration (skills + agents):**

- **`statusline-setup`** — Agent type, invoked via the Agent tool (NOT a slash
  command). Configures `~/.claude/settings.json` to display tokens used, context
  %, current model, time-remaining. Run once; persists across sessions.
- **`/fewer-permission-prompts`** — Skill that auto-generates an allowlist for
  common read-only Bash and MCP calls. Reduces interruption density.
- **`/update-config`** — Skill for `settings.json` edits via the harness. Use
  for hooks, permissions, env vars.

**Tracked project guardrails (in-repo, reach every session and checkout):**

- **`.claude/settings.json`** — shared permissions (read-only verification
  allowlist, write-flag denies, and ask rules that prompt you before an agent's
  file-tool edit to governance surface — approve only an edit you instructed in
  that conversation; a foreground subagent's edit prompts too, live-fired
  2026-10-02 [relayed: the human]; headless and `dontAsk` runs deny it, and a
  session launched below the repo root may not be covered — not yet measured)
  and the tool-hook registrations, and an `env` key that switches off the
  security-guidance plugin's model reviews (`ENABLE_CODE_SECURITY_REVIEW=0`);
  the levelled security review takes their place — until the cutover, only where
  you set a level other than `off` — so until then, work with no level gets no
  model security review beyond AR-4's and AR-5's security bullets where those
  fire. Nothing mechanical checks that a levelled review ran — ask for its
  review line in the campaign's next commit. `settings.local.json` stays
  personal and untracked. **Propagation caveat:** whether a settings/hook change
  binds at session start or hot-reloads has varied across observations
  (bind-at-start measured 2026-07-29 morning; hot-reload live-fired the same
  day) — treat it as version-dependent: verify with a cheap probe after a change
  lands, or restart at the next clean boundary (peers too).
- **`.claude/hooks/`** — two occupants. The governance-guard (denies bad command
  shapes: pathspec commits, autofix, markdownlint form, write-flags,
  `git stash`, index sweeps, git-hook bypasses — so a stash check is yours to
  run; it binds only a session whose project directory is this repository's
  root, not one rooted elsewhere, even with this repository as an additional
  working directory, since a session rooted elsewhere does not load this
  repository's project settings — measured 2026-09-29). The governance-advisory
  (after an agent edits a governance doc, it relays the checker's findings into
  that agent's context — invisible to you, never blocking). After ANY hook edit:
  `npm run test:hooks` — the suites are the layer's only behavioral contract.
- **`.husky/`** — the git hooks. Pre-commit and pre-merge-commit block a commit
  recording a file prettier would reformat or cannot parse; commit-msg blocks a
  body without its settings line, and a commit that removes a
  `// PINNED(<the rule>)` marker unless its body carries
  `pin-change: <your sign-off, cited>`; merges and reverts pass both checks. The
  agent writes that line, so each one is a claim of YOUR sign-off; list them
  with `git log -E --grep='^[[:space:]]*pin-change:'`. Tested by
  `npm run test:unit scripts/` (unit and temp-repo integration suites).
- **`/btw` (`Cmd+;`)** — side-question overlay that does NOT enter the
  conversation context; use it for questions that don't need to steer the
  running task.
- **Plugin choices (2026-07-29 survey):** LSP is native in the VS Code extension
  (no plugin needed);
  `claude plugin install security-guidance@claude-plugins-official` from a
  terminal if wanted; keep MCP servers ≤3-4 and verify `/context` shows their
  tools "deferred".

**NOT a substitute for AR-5:**

- `/review` — now an alias of the built-in `/code-review` (Claude Code 2.1.285,
  2026-10-02), which reviews a diff, PR, branch or path for correctness bugs.
  Its findings can add to a review's inputs; they never replace one.

---

## Verification rituals

After each phase or substantial change, run through this list yourself. The
agent claims things are done; you verify they actually are.

**After a Phase 0 (new module):**

- Read README.md, types.ts, and DOCS.md together. Can you predict what the
  implementation will do?
- **Find the glossary inside the README.** The ubiquitous language is step 0.1's
  own content, not a separate deliverable — a README with no glossary is an
  incomplete 0.1, not a complete step with another one still to come.
- **Find step 0.2 — in the conversation first, then in the commit body**
  (changed 2026-08-13; before that it was a `## Epistemology` block in the
  README). **Were you actually asked?** If no question about twin docs ever
  reached you, 0.2 was skipped, and a `twin-doc: none` on the settings line is
  recording an answer nobody gave. **You are the only check on this** — a
  skipped ask and an unanswered one are identical in the record, so nothing
  downstream can catch it. Then: if you said yes, **every** document the
  recorded value names exists — a value may name more than one, written as a `+`
  list, so count them against the value — and this is where you read them. A
  value naming a document that is not in the tree is a defect, not a silence:
  the step that owed it did not produce it. If you said no — **or said nothing,
  which records `none`** — the recorded answer on the settings line **is** the
  whole of step 0.2 and **there is nothing in the working tree to look for**; an
  absent artifact here is not a skipped step. Last, check a settings line is
  present at all: an increment that ships without one ships without it forever,
  since amend is forbidden.
- **Verify the ARs your ceremony level actually fires** (check for the spawned
  agents in conversation history). AR-2 fires at every level, because 0.3 writes
  `types.ts`; AR-1 fires at `full` and at `medium` — the default; at `light` it
  does not, and a missing AR-1 there is correct, not a lapse. Check the level
  before you check the agents, or you will flag a compliant agent for skipping a
  review its level never asked for.
- Whichever fired, verify **AR-1 was handed every twin the value names, as well
  as the README** — it challenges them together, so at any `twin-doc` other than
  `none` an AR-1 that saw only the README, or only some of the twins, reviewed a
  fraction of what it is for. Count the names in the value; a `+` list names
  more than one. At `twin-doc: none` there is no twin to hand over and the
  README **is** its complete input; do not flag that as a half-fed review.
- **Ask to see the skipped test suite.** The full ZOMBIES suite is written for
  real at 0.3 and committed in a skipped state; Phase 1 un-skips one at a time.
  The tests should report as skipped, not as absent — a Phase 0 with no suite
  has pushed the test-writing into Phase 1, where the AR-3 cadence assumes it is
  already there.
- Check that the commit message describes the artifacts
  (`docs: establish [module] domain model and architectural sketch`)
- **Check the commit BODY, not just the subject, for the work-routing line** —
  `work: … · twin-doc: … · ceremony: … · prospective`
  ([DEV.md § Work routing and ceremony](./DEV.md#work-routing-and-ceremony)).
  The body is the only durable record of the level you set, and amend is
  forbidden, so a body that ships without it ships without it forever. This is
  the check that would have caught the seven increments counted above.

**After a Phase 1 increment:**

- Pull the file. Did the agent actually run the tests, or just claim it did?
  `npm run test path/to/test` is one command.
- Read the diff. Is the change _only_ what was specified, or did scope-creep
  sneak in?
- Verify the commit message describes the behavior, not the mechanical change

**After a refactor:**

- `git diff` between base and HEAD; for each file, ask: did any _behavior_
  change, or only structure?
- `npm run test` (full suite, not just affected); zero failures, no skips that
  weren't skipped before
- Open the relevant `DOCS.md` sketch; for each module touched, name the named
  phases the sketch lists, then grep the source for those names. If a phase from
  the sketch is missing in the source, the refactor drifted and you have
  follow-up work.

**After a sandbox checkpoint:**

- Actually exercise the feature in the browser. Did you see what the agent said
  you'd see? If the agent said "tabs / single quotes / semicolons / 80-col wrap"
  and you see four-space indents, the test was wrong.

**In any message, at any time:**

- **Ask the agent to re-run every command its documents publish — extracted from
  the file, in one turn, including ones it did not touch this session.** Cheap,
  mechanical, and the only instrument in the 2026-09-01 twin-doc campaign that
  caught anything by itself: four published commands did not return the number
  printed beside them, and each was found by running it, never by reading it.
- **A repo-state claim with no command behind it is the tell — ask for the
  command.** When the agent says what a file contains, what a command outputs,
  or what was ruled, it owes you the command on request, and in anything written
  other than a commit body or chat the `[measured:]`, `[read:]` or `[relayed:]`
  tag itself ([DEV.md § Sourced claims](./DEV.md#sourced-claims)). The dangerous
  ones do not sound uncertain; they sound settled. "Which command?" costs you
  four words.
- **"You ruled X" with no citation is the other tell.** Rulings live in
  `PINNED(...)` beside the assertion they settle — the rule there, its sign-off
  in the commits that wrote that line — or in the commit body that applied a
  rule — in a module's docs or code, or in a skill or an agent definition (whose
  reason is under [§ Governance rationale](#governance-rationale)) — or in a
  dated `(human ruling YYYY-MM-DD)` line in the other governance documents
  ([DEV.md § Ruling provenance](./DEV.md#ruling-provenance)). Two greps find the
  working-tree ones, `git grep -n 'human ruling'` and `git grep -n 'PINNED('`;
  `git log --follow -G '<a few words of the rule, from one line, with no quote mark or regex metacharacter>' -p -- <file>`
  finds the commits behind the rest;
  `git log -F --grep '<a fragment of your words, from one body line, with no quote mark>'`
  finds a commit body by your words; and
  `git log -G '<a few words of an entry, from one line, with no quote mark or regex metacharacter>' -p -- HUMANS.md`
  shows what [§ Governance rationale](#governance-rationale) once cited for it.
  An agent has invented one before. Ask where it is written.
- **A rewritten document that reads cleaner is the tell.** Shorter and fluent is
  what the loss looks like. Ask for the baseline floors (words, links, terms,
  citations per passage), the word-diff account and the two cold-reader reports
  ([the `lossless-editing` skill](./.claude/skills/lossless-editing/SKILL.md#pivot-not-summary)).
  A rewrite without them was regenerated, not pivoted.

**Citation and claim conventions (human ruling 2026-07-30 — re-decide any
time):** the tag rule is canonical in `DEV.md` with a short invariant in both
AGENTS files pointing in; `§` citations are links with a fragment, swept across
the corpus, with the fragment carrying identity and qualifiers left outside the
link; `AGENTS.principal.md` carries its own cold-start-handoff heading; the
` ```quote ` fence pilot is deferred to the session that builds its checker.

**Standing accepted risks (your rulings, 2026-07-29 — re-decide any time):**

- `~/.claude/settings.json` still auto-approves `git push`/`git rebase`/
  `git pull`, held back only by a fail-open hook. You ruled the purge out of
  scope; the repo-tracked guard covers commit shapes but cannot cover these.
- `.vscode/settings.json` keeps `source.fixAll.eslint` armed on every human save
  — the severity-blind autofix landmine (crater `0e05c5ac`). The
  governance-guard closes only the agent/Bash path.

**After an orchestrated fan-out:**

- The orchestrator surfaces a **per-subtree ledger** — each worker's commits
  (SHA + message), ordered by subtree, not interleaved by wall-clock. Read it
  subtree by subtree. If commits from different subtrees are interleaved, or a
  worker reported only "cluster done" without per-commit SHAs, the audit channel
  collapsed — push back.
- **The safe revert unit is the subtree, not the individual commit.**
  Cross-worker commits within a subtree can depend on one another; backing one
  out mid-history is human-only surgery (the agent is barred from it). To drop a
  subtree, revert its commit range yourself.
- Spot-check a **seam**: pick a DAG join where one subtree's output feeds
  another and read the committed contract on both sides. Two individually-green
  functions can integrate wrong — that's what the orchestrator's seam reads
  guard, and what you're double-checking.

---

## Field protocols

Quick rules for situations the file's other sections don't cover.

**Slot-machine reroll threshold.** Per the Anthropic team, ~33% of one-shot
attempts work. If the agent's third attempt at the same fix doesn't work,
`/clear` and restart with fresh context — don't iterate further. Fixing broken
context with more context is not a recovery path.

**Confidence-conflict resolution.** When the agent disagrees confidently with
you and you can't tell who's right: ask for the agent's reasoning chain in
writing, then verify a specific claim with a single command (test run, grep,
file read). The agent claims confidence; you confirm reality.

**Statusline thresholds.** Stop at ~75% context, not 80%. If you see a 5-hour
timer under 30 minutes, finish your current commit and stop — starting a new
increment under that timer means rushing into compaction.

**Watch your OWN model indicator; it is your only detector for a tier change.**
The agent cannot see one — its environment block goes stale at exactly that
event — so if the statusline changes and you do not say so, nothing in the
system notices ([§ Model selection rules](#model-selection-rules) has what to
tell it, and why).

**What a SUBAGENT's indicator is and is not telling you.** A subagent showing
the parent's model is usually **correct**: AR-2 and AR-5 inherit by design, and
so does anything else with no `model:` line
([DEV.md § Sub-model dispatch](./DEV.md#sub-model-dispatch)). The tell worth
chasing is the opposite one — a **pinned** reviewer running off its pin (ar-1
not on opus, ar-3 or ar-4 not on sonnet), which means the pin did not take and
the roster is describing something that is not happening. Each reviewer now
opens its report with the tier it ran as, so you can read that off the report
instead of the statusline.

**VSCode explorer suddenly empty + agent reporting EPERM in Documents.** That is
a macOS TCC revocation, not data loss (metadata still stats; files are intact).
Fix: System Settings → Privacy & Security → Files and Folders → Visual Studio
Code → re-enable Documents Folder (or grant Full Disk Access), then FULLY quit
(⌘Q) and relaunch VSCode — the grant applies at process launch. Diagnosed and
paid for on 2026-07-29.

**Onboarding sequence (future-self or new collaborator).** Read this file first;
then your governance file per `CLAUDE.md`'s router (`AGENTS.md` or
`AGENTS.principal.md`); then the `conventions` skill for code-level conventions,
and `DEV.md` for what has not moved into a skill yet. `~/.claude/CLAUDE.md` is
personal — don't assume a new collaborator has your style preferences.

**Lesson routing — where does a new lesson go?**

| Lesson is about...                                                              | Goes in...                                                                                                                                                                                                                  |
| ------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| A rule that binds **every** agent and tool, whichever governance file routed it | The skill that owns that kind of work (`.claude/skills/<name>/SKILL.md`), or `DEV.md` where no skill owns it yet — one copy, both `AGENTS*.md` point in (the [§ Sub-model dispatch](./DEV.md#sub-model-dispatch) precedent) |
| A this-project workflow detail specific to one agent tier                       | The matching `AGENTS.md` / `AGENTS.principal.md` — and say which                                                                                                                                                            |
| A this-project human discipline                                                 | `HUMANS.md` (this file)                                                                                                                                                                                                     |
| A cross-project personal style                                                  | `~/.claude/CLAUDE.md`                                                                                                                                                                                                       |
| A specific feedback pattern that should fire across sessions                    | Memory file (project-scoped)                                                                                                                                                                                                |

When a lesson could go in multiple places, pick the most-narrowly-scoped home;
the broader docs reference it if needed.

## Anti-protocol — patterns to catch yourself in

Things to NOT do, mirroring the AGENTS.md "destructive patterns" structure but
applied to the human side:

- **Asking the agent "is this Phase 0 work?"** The agent's answer is unreliable.
  You decide based on AGENTS.md's invariant: Phase 0 governs new-module
  establishment work; you know whether you're establishing one.
- **Accepting "tests pass" without running them yourself.** Trust but verify.
  The agent's claim is a hypothesis until you've seen the green.
- **Letting "trivial fix mode" expand session over session.** If you're invoking
  it more than once a session, audit whether the changes really meet the
  trivial-fix criteria, or whether you're using it as a Phase 0 bypass.
- **Adding override phrases mid-session instead of after.** New override phrases
  belong in this file's grammar list, not improvised in chat. If you find
  yourself wanting one, finish the session first, then add it.
- **Skipping AR-5 because "the increment was small."** Size doesn't predict
  drift. AR-5 catches cross-file consistency, scope creep, and documentation
  desync — those don't track increment size.
- **Trusting the agent's introspection on context state.** The agent's answer is
  a confident guess, not a measurement. The statusline is the truth.

## What NOT to delegate to the agent

Some things are yours to do. Don't outsource these:

- **Final architectural decisions on multi-module changes.** The agent gives you
  tradeoffs; you pick. Don't ask "which is better?" — ask "what are the
  implications of A vs B?" then decide.
- **Approving the `types.ts` contract at the Phase-0 gate — it _is_ the DAG.**
  Under default [orchestrated delegation](./AGENTS.md#orchestrated-delegation)
  (or the fuller mechanics under
  [AGENTS.principal.md § Orchestrated delegation](./AGENTS.principal.md#orchestrated-delegation)
  when on the qualifying list) the agent fans workers out across the
  _type-defined_ dependency graph automatically, so `types.ts` approval at the
  Phase-0 → Phase-1 gate is where your architectural control is
  **front-loaded**: it defines what gets parallelized. That makes it your
  _primary_ control surface, **not your only one** — the multi-module decision
  right above persists _during_ execution (a worker FLAGs any inter-file /
  `types.ts` / `DOCS.md` change up to you; the emergency brake still fires).
  Approve the DAG deliberately; don't wave `types.ts` through as "just types."
- **The merge of `*.DRAFT.md` files for governance docs.** The drafts-only
  pattern exists because multi-file governance refactors are where the agent has
  historically broken things. Verify the diff yourself before merging (or asking
  the agent to merge with explicit one-shot approval).
- **Commit-and-push.** The agent proposes commits; you commit. The agent never
  pushes. Both are safety rails worth keeping.
- **Pruning plan-file clutter.** The agent generates the clutter; you prune it.
  The agent's pruning bias is to keep "for context" — yours should be to keep
  only what's live.
- **Deciding what a billed run is worth.** `/code-review ultra` is available and
  billed, and firing it is yours alone — the agent cannot trigger one
  ([§ Tool inventory](#tool-inventory)). It can describe what the run would
  cover; it cannot decide whether this changeset is worth the spend, and under
  [DEV.md § Sub-model dispatch](./DEV.md#sub-model-dispatch) it may name the
  cost but never argue you into fewer gates.
- **Memory file curation.** The agent writes memory entries; you periodically
  review them for staleness. Memories about file paths, function names, or
  architectural decisions decay as the codebase evolves. Prune annually.

---

## Working with the agent — quick habits

(Relocated from AGENTS.md — these are your habits, not agent instructions.)

- Treat the agent as an iterative partner, not a one-shot solution
- Save your state (git commit) before letting it make large changes
- Core business logic needs close human oversight; peripheral features can run
  more autonomously

---

## Governance rationale

Why the rules that live in skills and agent definitions are the way they are,
and how you work with each: which dial or gate is yours (where there is one),
what to ask for, what to check at a gate. This file is, in your words, "meant
for humans to learn why this repository's workflows & conventions are the way
they are (not the history that got here!) and help them work agentially within
this codebase." Each rule binds from the skill or agent definition it links to;
nothing here is an agent instruction, and "not yet ruled:" marks the agent's own
readings. Who ruled a rule, when and in what words is in the commit that landed
it, not here; until an entry is next edited it may still carry its ruling, its
history and an older marker for the agent's readings ("The agent's readings, not
ruled:"). This section is the third home
[DEV.md § Ruling provenance](./DEV.md#ruling-provenance) names, and that section
gives the lookups.

### lossless-editing

- [Large-task discipline](./.claude/skills/lossless-editing/SKILL.md#large-task-discipline):
  content goes missing in a large task without anyone deciding it should. The
  rule is "about more than docs, it's about migrating or updating or other large
  refactory tasks that risk llm-ification. compression or just are prone to gaps
  because of the task size", and large "is relative to how much that unit is
  changing, not the number of commits" — so a one-commit rewrite of a long
  section is large, and a long campaign that changes each unit a little is not.
  A drop is listed because silent loss leaves nothing wrong in the diff to see;
  the body lists only what was dropped, and merges and rewords go to the
  reviewer in the plan's word-diff account. How you work with it: read the list
  of what was dropped in a commit body, and ask about a move or rewrite that
  lists none; on a large task, ask for the task inventory in the plan — one line
  per item, each with a disposition — and check that every line has one at the
  end. An empty mechanical listing never discharges the list: listers cannot see
  prose-level loss.
- [Large-task discipline](./.claude/skills/lossless-editing/SKILL.md#large-task-discipline),
  what a drop may cite: in your words, "don't fall into the LLM failure-mode of
  clinging to arbiratry wordings becasue they are there. think of what adds
  value for a lean agent getting a narrow job done with lots of automated
  guardrails like we're building" — so a drop may rest on the wording's having
  no value to a lean agent. "Cleaner" alone is still not a reason. How you work
  with it: each drop in a body names its reason; challenge one that gives none.
- [Pivot, not summary](./.claude/skills/lossless-editing/SKILL.md#pivot-not-summary):
  the failure it names recurs, and does not feel like a failure while it
  happens. The rule exists so that a rewrite makes its change "_without losing
  nuance or otherwise LLMcrapifyingcompressifying what's there_" — rewritten
  documents "should be pivoted, not summarized! if anything, they should be more
  human-approachable than before your rewrite".

  **The failure mode, named.** An agent asked to update a document re-generates
  the passage from its understanding of the document instead of editing the
  passage that is there. The result is fluent, shorter, and correct on the point
  it was asked to change, and it has silently lost the author's specifics: the
  example, the aside that carried the reason, the quoted ruling, the concrete
  path, the sentence that answered a question nobody re-asked. Every sentence in
  the result is true, so nothing in the diff looks wrong; the loss is visible
  only against the baseline, and only to a reader who asks the questions the old
  text answered.

  How you work with it: a rewrite that reads cleaner is the tell
  ([§ Verification rituals](#verification-rituals)); ask for the floors, the
  word-diff account and both cold-reader reports, and expect the reviewer's
  blind seam test in its report.

- [Large-task discipline](./.claude/skills/lossless-editing/SKILL.md#large-task-discipline)
  and
  [Pivot, not summary](./.claude/skills/lossless-editing/SKILL.md#pivot-not-summary),
  mechanism 2: the task references
  [DEV.md § No task references in module docs or code](./DEV.md#no-task-references-in-module-docs-or-code)
  removes from a touched module doc or code file, and the rulings and history
  [DEV.md § Ruling provenance](./DEV.md#ruling-provenance) sends from an entry
  here to git, are listed once per file as a class, and no floor holds for those
  runs — a floor meant to catch accidental loss would otherwise block the
  removal a rule asks for; what must survive is each reason. In a commit body,
  expect one class line per file naming the rule (for rulings and history, also
  the commits that put them there); the diff is the item list, so ask for it
  when you want the items.

### adversarial-review

- [Adversarial Review Protocol](./.claude/skills/adversarial-review/SKILL.md#adversarial-review-protocol),
  why reviewers source their own claims: a review's authority comes from
  independence, and a relayed claim has none — a claim relayed out of a review
  report and repeated downstream reads as verified when nobody verified it. How
  you work with it: a review report's claims carry `[measured:]`, `[read:]` or
  `[relayed:]`; a bare count in one is worth "which command?".
- [Resolution Rules](./.claude/skills/adversarial-review/SKILL.md#resolution-rules),
  why the default after an AR-4 PAUSE on an increment not yet committed is
  discard-and-retry: nothing is lost by discarding since nothing is committed,
  and patching a wrongly-shaped implementation into shape typically costs more
  than a clean second attempt. The retry is a new implementation, not a fix, so
  it gets a full AR-4 rather than a fix round. How you work with it: the agent
  presents the PAUSE to you with the reviewer's concerns and proposes
  discard-and-retry; the call is yours, and you may choose to patch instead.
- [Resolution Rules](./.claude/skills/adversarial-review/SKILL.md#resolution-rules),
  fix rounds: a fix round goes back to the reviewer instance that raised the
  findings because that instance re-reads the fix with its own context, so it
  checks its own concern rather than reviewing afresh; only where it cannot be
  resumed does a fresh instance run, handed the earlier report. A new full round
  runs only when you ask for one or when the fix grows past what was reviewed,
  and it is always a fresh instance, because an instance that has already judged
  the change is no longer independent of it. How you work with it: you may ask
  for a full round at any time; each review that fired has its line in the
  commit body.
- [Security review](./.claude/skills/adversarial-review/SKILL.md#security-review):
  it exists because "there's still room for an agent-based security review
  _after_ all automated checks have run, similar to how the one-shot workflow is
  structured. that review can be of different levels too". Its threat models —
  three, each for the paths it names, and a path none names falls to the
  developer and agent environment's — are written down so the review checks
  named assets, untrusted inputs and trust boundaries rather than a generic
  list. `/security-review` and `/code-review` are extras only — "I might rather
  not rely on them" — so their findings only add to the checklist's and nothing
  depends on a command the reviewer cannot run. The agent may set `origin/HEAD`
  for `/security-review` because `git remote set-head origin main` writes only a
  local ref. How you work with it: the level is yours, set for the work — `off`,
  `diff` or `trace`. In trial work silence takes `trace`; other work gets no
  security review until you set a level, and from the cutover silence takes
  `trace` everywhere. The review runs once per session, after the deterministic
  checks and before the full review, always by a fresh reviewer — the `review`
  dial does not reach it — and its prompt pastes each deterministic check with
  its exit code: a check not pasted did not run. At `diff` a finding may say
  "source not traced"; at `trace` every hop has its file and line, and the
  report names the sources it looked for. `/security-review` runs only when
  `origin/HEAD..HEAD` holds just the session's own commits, so it is skipped
  while other work is unpushed.
- [AR-4: Implementation Audit](./.claude/skills/adversarial-review/SKILL.md#ar-4-implementation-audit),
  why twin-doc conformance is checked and what it cannot reach: a correct change
  and a change that fits the module's model are different things, and tests
  cannot tell them apart: a desired modification can usually be realized several
  ways, all correct, some extending the model and some patching around it. _This
  check reaches inconsistency with the **written** model only._ Whether a change
  fits the model nobody wrote down is not automatable and is what the human gate
  is for; treating this bullet as if it covered that is the
  ceremony-without-twin failure
  [the `phase-0` skill's twins.md § The twin-doc value](./.claude/skills/phase-0/twins.md#the-twin-doc-value)
  names. How you work with it: a divergence between a change and its twin comes
  to you as a FLAG, and which of the two is wrong is your call.

### reviewer

- [`.claude/agents/reviewer.md`](./.claude/agents/reviewer.md) carries no
  `model:` line [measured: `grep -c '^model:' .claude/agents/reviewer.md`], so
  it runs at the spawning session's tier — its report section says "This review
  carries no model pin" — because a judgment-heavy review should run at least at
  the authoring model's tier
  ([DEV.md § Sub-model dispatch](./DEV.md#sub-model-dispatch)), and inheriting
  the session's tier is how it does. How you work with it: the model you pick
  for a session is the tier the `reviewer` runs at — every security review, and
  until the cutover an AR only where you name the `reviewer` for it, AR-1, AR-3
  and AR-4 otherwise running at their `ar-N` pins; from the cutover, every
  review. Every report opens with a `Reviewed as:` line that shows the tier.

### commit

- [Messages and bodies](./.claude/skills/commit/SKILL.md#messages-and-bodies):
  the body follows one contract because it is the one durable record of the
  commit, and immutable once written; a rule amendment ships as its own commit
  because an amendment buried inside a batch is invisible to
  `git log --oneline`, which is where a later reader looks for when a rule
  changed and why. How you work with it: read a body's settings line, its review
  lines, its rulings and what it dropped; a commit that changes a rule its
  subject does not name is the one to flag.
- [The settings line](./.claude/skills/commit/SKILL.md#the-settings-line), the
  dials: they are yours, three for the choices you named — "ddd or not (no DDD
  phase 0 just does the oneshotting, for true "gimme something to try quick"
  mode. especially acceptable since READMEs are now signals not contract) -
  fuzz+stryker or not (and any other types of augmented testing) - 0-context
  reviewers or not. self-review stays in the one-shotting workflow" — which are
  the `ddd`, `tests` and `review` keys, and `security` a fourth, the level of
  the security review above. `review` is `fresh` (a context-free reviewer) or
  `self` (the author). How you work with it: set them per piece of work.
- [The settings line](./.claude/skills/commit/SKILL.md#the-settings-line),
  `ddd: off`: the lite path still writes the tests and the shared data types,
  because on a path with no README, no DOCS and no human gate, the tests and the
  stubs' JSDoc are the only statement of what the code must do, and the shared
  types are what other code builds against. How you work with it: at `ddd: off`
  no gate stops for you, so what you read, if anything, is the stubs, their
  JSDoc and the tests.
- [The settings line](./.claude/skills/commit/SKILL.md#the-settings-line), the
  `tests` levels: properties are in `tests: base` because a few properties catch
  wrong implementations that pass every example, and a function with no property
  worth stating says why in its stub's JSDoc
  (`@remarks No property tests: <reason>.`). Stryker and the fuzz step are the
  augmented testing the second dial switches on, and the slowest steps, so they
  are in `full`: Stryker with the dial as its opt-out — work not worth it is set
  to `base` — and the fuzz step with a JSDoc opt-out per unit, once Jazzer.js
  and a long fast-check script are in `package.json`; until then `full` is
  `base` plus Stryker [measured: `grep -ci jazzer package.json`]. How you work
  with it: the review reads each opt-out's reason, and where a human gate
  follows so do you; nothing checks them mechanically —
  `git grep -nE 'No (property tests|fuzz harness)' -- scripts eslint-rules .husky .claude/hooks`
  finds nothing.
- [The settings line](./.claude/skills/commit/SKILL.md#the-settings-line), the
  defaults and their scope: `ddd: on`, `tests: full`, `review: fresh`,
  `security: trace`, which wait on the trial's data. How you work with it: in
  trial work the agent asks, before the Phase-0 one-shot, for each dial you have
  not set
  ([the `phase-0` skill § Asks before the Phase-0 one-shot](./.claude/skills/phase-0/SKILL.md#asks-before-the-phase-0-one-shot)),
  recommending its default and never a leaner one, and silence takes the
  default. Trial work records every dial, an unset one at its default, whether
  or not Phase 0 ran; outside the trial, until the cutover, a dial applies only
  where you set it, and `ceremony` stays yours; from the cutover every dial is
  recorded, an unset one at its default. The gate set the implementation after
  Phase 0 runs under is yours to name and has no default: unanswered, that work
  waits.
- [The settings line](./.claude/skills/commit/SKILL.md#the-settings-line), trial
  work: it carries every dial and no `ceremony` because the trial runs the
  drafted rules as written, so its records carry what those rules record. How
  you work with it: work is trial work only where you put it there in the
  current conversation; a settings line in history neither puts work into the
  trial nor sets a dial for new work.

### conventions

Which of these rules lint enforces, and where, is in
[the skill's map](./.claude/skills/conventions/SKILL.md#what-lint-enforces-and-where);
the rest are checked by reading, so a reviewer's convention findings are where
they surface.

- [1. Export Conventions](./.claude/skills/conventions/codebase-conventions.md#1-export-conventions)
  — default-only exports, and no barrel files — its reasons:

  **Rationale**:
  - Explicit dependency graph (no indirection)
  - Better tree-shaking
  - No circular dependency traps
  - IDE "go to definition" works directly
  - Tooling gets function names from declarations
  - Simpler mental model for contributors

- [2. Type Location Convention](./.claude/skills/conventions/codebase-conventions.md#2-type-location-convention),
  its reasons:

  <strong>Rationale:</strong>
  - Transparency: Types are discoverable where they're used
  - Portability: Renaming/moving folders doesn't break unrelated code
  - Consistency: Parallels `/src/index.ts` as entry point for code

- [3. Object-Threading Pattern](./.claude/skills/conventions/codebase-conventions.md#3-object-threading-pattern),
  its reasons:

  **Benefits**:
  - Explicit data flow
  - Easy debugging (inspect objects between stages)
  - Composable pipeline stages
  - No hidden state

- [Callbacks Longer Than a Quick Expression](./.claude/skills/conventions/codebase-conventions.md#callbacks-longer-than-a-quick-expression),
  its reasons:

  <strong>Why?</strong>
  - `users.filter(isActiveAdmin)` reads like English
  - Named functions show in stack traces
  - Extracted functions are independently testable
  - Forces naming, which clarifies intent

- [11. Imports, Types, Comments](./.claude/skills/conventions/codebase-conventions.md#11-imports-types-comments):
  comments name no task, and neither do a module's docs
  ([DEV.md § No task references in module docs or code](./DEV.md#no-task-references-in-module-docs-or-code)),
  because such references are "bloat and drift-risks" and "all docs should imo
  list the way things are and why thats the right choice, not the history or
  along-the-way hcoices." — "commit messages can store that". How you work with
  it: find the history of a line with `git log`
  ([DEV.md § Ruling provenance](./DEV.md#ruling-provenance) gives the lookups);
  a small fix to a file that still carries task references comes with the whole
  file's cleanup, listed in its body as one class line.

- [Drafted rules — trial work only](./.claude/skills/conventions/codebase-conventions.md#drafted-rules--trial-work-only):
  where a type lives follows your heuristic — "to me the code/data heuristic for
  types is whtether they are statically defined anywhere using TS, not if
  they're an object or a function" — so a type for code is derived from that
  code and only run-time data gets a file of its own in a types folder. The
  package's shelf of shared types, `src/lib/study-lenses/contracts/`, stays as
  it is, and whether its `types.ts` files split is not ruled; an existing
  `types.ts` outside it migrates on touch. Folders carry signals, not contracts
  — "where attributes are signals about what's in a folder, but not contracts.
  except maybe limiting imports to the index.ts file if it exists becaus that's
  the only public0-facing signature with a guarantee of stability?" — and a
  folder with an `index.*` keeps its main function there because "the name of
  the directory describes it"; tests are exempt from that door. Types come
  before main because a reader meets the shapes before the flow that moves them.
  The rules bind only trial work so that no rule is false on the day it lands:
  each replaces an in-force rule only where you have put work in the trial, and
  the in-force rules bind everything else until the cutover. How you work with
  it: they apply only to work you put in the trial. Not yet ruled: a plain shape
  bans only `Map`, `Set` and `Date`; the shelf rule and the `ddd` dial's Phase 0
  artifacts still bind trial work; migrating on touch means per file, when a
  commit changes it.

- [No Comments in Tests](./.claude/skills/conventions/testing.md#no-comments-in-tests):
  test names and describe blocks are the documentation, so the exceptions are
  the comments a test cannot replace — the `PINNED` marker the pin check counts,
  a hazard-context header recording why a file exists when its rows cannot say
  it, and a WHY comment carrying a constraint no assertion states. How you work
  with it: a comment in a test that is none of the three is a review finding.
- [One test file per test type — trial work only](./.claude/skills/conventions/testing.md#one-test-file-per-test-type--trial-work-only):
  one file per kind of test because, in your words, "this would make it easy to
  detect which level was used to build something". Once the fuzz step lands, the
  files present — with the stubs' opt-outs — show it; until then `base` and
  `full` write the same files, and the settings line is the record. Which
  `tests` level owes which file follows the dials under [§ commit](#commit)
  above: Stryker needs no file, the dial being its opt-out, and the fuzz harness
  is `.fuzz.ts`, not a vitest file. How you work with it: read a commit's
  `tests` value for the level a unit was built at. Not yet ruled: one file per
  kind per exported function; a `.browser.test.ts` is an environment split, not
  a kind.

### phase-0

- [Phase 0: Documentation Specification (before any code)](./.claude/skills/phase-0/SKILL.md#phase-0-documentation-specification-before-any-code):
  the three steps are named for the artifact each produces (human ruling
  2026-08-04, **narrowed** 2026-08-13) — but "a step number and a deliverable
  are the same thing" is false on the default path, and saying so is what keeps
  the rest of the sentence usable; the artifact order binds even where a step's
  deliverable is a recorded answer rather than a file (human ruling 2026-08-13).
- [0.1. README.md — and the ubiquitous language inside it](./.claude/skills/phase-0/SKILL.md#01-readmemd--and-the-ubiquitous-language-inside-it):
  the ubiquitous language is established inside 0.1 (human ruling 2026-08-04).
- [0.2. The twin — and the twin ask that settles whether one is owed](./.claude/skills/phase-0/SKILL.md#02-the-twin--and-the-twin-ask-that-settles-whether-one-is-owed):
  the twin ask (human ruling 2026-08-11, the epistemology strip); silence
  resolves to `none` (human ruling 2026-08-11), and two asymmetries make its
  divergence from `ceremony` correct, both checkable rather than asserted:
  1. **Record-default versus work-default.**
     [DEV.md § ceremony](./DEV.md#ceremony) separates them explicitly: silence
     answers for the _work_ (it runs at `medium`) but not for the _record_, so
     its record has no safe default and an honest greppable gap beats an
     invented value. `twin-doc`'s work-default and record-default are the same
     value, `none`, so recording it invents nothing.
  2. **The silence window differs by an order of magnitude.** The ceremony ask
     fires at the moment of recording, so its window is one turn. The twin ask
     fires at 0.2 and the record is written a step or two later, possibly across
     a session boundary. Two questions whose windows differ that much cannot
     resolve silence identically.

  Underneath both: `ceremony` is the human's **alone**, so filling it after
  silence would attribute to them a decision they never made. `twin-doc` has
  always been agent-statable at its default, and this ruling puts an ask in
  front of it **without transferring sole authority** — which is the only reason
  the same ruling can direct the agent to record `none` when nobody answered.

  The answer is re-asked, not remembered (human ruling 2026-08-13). The bound
  resolves per value, not per module (adopted 2026-09-01 under AR-1's challenge;
  not separately ruled); the partial state was already reachable at the retired
  `both`, where two documents were owed and one could be missing; the list form
  makes it expressible rather than creating it. Finding the twin is a lookup,
  not a search (human ruling 2026-08-13). (This closes a gap recorded earlier
  the same day, when nothing fixed a twin's location and the bound above was
  therefore inert. One row — `learner` and `teacher` — is still deliberately
  unnamed; the bound holds for every named row, which is `machine`, `data` and
  `user`. Only `machine` and `user` have ever been owed by a module [measured
  2026-09-01: `git log --all --format=%B | grep -c 'twin-doc: data'` → 0]. The
  enumeration in this parenthesis is a reading order; the canonical order binds
  the recorded value, not prose.)

  **The accepted cost, recorded so it is not rediscovered as a defect** (human
  ruling 2026-08-13). Four things are true and were in view when this was ruled:
  at `twin-doc: none` a deliberate "no" and an unanswered ask are
  **indistinguishable in the record**; so, for the same reason, are an ask that
  was put and one that was **never put at all**, which makes a skipped 0.2
  invisible to any check reading only the record — the human who was or was not
  asked is the observation channel that still discriminates, which is why
  [HUMANS.md § Verification rituals](#verification-rituals) asks them that
  first; the working tree carries **no artifact for the step at all**, so
  [DEV.md § Ruling provenance](./DEV.md#ruling-provenance)'s "the document
  states the rule, the body is its timestamp" bites here; and the stripped
  block's **Falsified if** field was this repo's only falsification-condition
  mechanism, so the vocabulary for "the condition under which a standing
  decision stops holding" leaves with it. None is re-opened by finding it again;
  re-opening takes a new ruling.

- [0.3. types.ts, the DOCS.md sketch, and the tests](./.claude/skills/phase-0/SKILL.md#03-typests-the-docsmd-sketch-and-the-tests):
  the tests are written for real and committed skipped (human ruling
  2026-08-04). This was chosen over a plan-only test list, which duplicates the
  thinking without banking it, and over a live red suite, which would expire
  Fake It immediately — see
  [DEV.md § Fake It (Till You Make It)](./DEV.md#fake-it-till-you-make-it).
- [Drafted paths — trial work only](./.claude/skills/phase-0/SKILL.md#drafted-paths--trial-work-only):
  the paths, their gates and fix-or-reroll come from the workflow the human
  adopted (human ruling 2026-10-02: "ok, make that our current working
  version."); tests first stays and the one-test-at-a-time cycle goes (human
  rulings 2026-10-01: "remove TDD entirely" and "Yes, tests-first stays"); the
  opt-out reasons, where they live and how they are checked (human rulings
  2026-10-02: "Named list + 'other: …' (Recommended)", "The stub's JSDoc
  (Recommended)" and "Reading only"); a fuzz harness or an opt-out for every
  unit at `tests: full` (human ruling 2026-10-02: "Every full unit, JSDoc
  opt-out (Recommended)"); no teeth check at `tests: base` (human ruling
  2026-10-02: "this is a 'yolo' mode for building fast and accepting the
  risks."); the asks before the one-shot (human ruling 2026-10-03: "should there
  be a phase 0 skill or agent that knows to ask things like that? then the dev
  just needs to quickly say what they mean if you find them?"). Path B and its
  human gate only on a contract change (human ruling 2026-10-01: "ok", on a
  delta Phase 0 for changes to existing code with a human gate only when a
  contract changed, with "let's revisit this after the trial using data from the
  run"); the twin ask unchanged (human ruling 2026-10-01: "yes to twins staying
  the same"). The agent's readings, not ruled: the Phase-0 review runs AR-1's,
  AR-2's and AR-3's focus areas as separate reviews until per-artifact
  checklists exist; a contract is the types, the DOCS data-flow diagram or a
  public signature; an unanswered ambiguity proceeds on its recommended answer
  only where a human gate follows, and on path B counts as a contract change; a
  dial is recommended at its default; on path B, tests already live stay live; a
  trivial fix stays outside Phase 0.
- [Twin documents](./.claude/skills/phase-0/twins.md), moved from DEV.md with
  their rulings and history:
  - [The twin-doc value](./.claude/skills/phase-0/twins.md#the-twin-doc-value):
    settled by asking (human ruling 2026-08-11, the epistemology strip); the `+`
    list (human ruling 2026-09-01); `data` a software value only (human ruling
    2026-09-01); the criterion for admitting a value (adopted 2026-09-01 under
    AR-1's challenge; not separately ruled). The history and evidence:

    **The ground for retiring it [`both`] is measured, not stylistic.**
    `git log --all --grep='twin-doc: machine'` returns 40 commits — 39 genuine
    settings-line records and one that only discusses the value in prose — and
    misses all 31 that record `twin-doc: both`, every one of which is
    `work: software` and so owed a machine twin [all measured 2026-09-01; the
    corpus moves, so re-measure rather than quoting these] — so the corpus
    under-reports machine twins by nearly half, and no quantifier value can
    repair that. Renaming it `all` was considered and rejected: it inherits the
    same blindness, and it re-runs the silent widening the first time a fourth
    value lands.

    **Three traps were found by mutation-testing this before publishing it, and
    each one shipped in a draft first** — the counts below are measured; the
    claim about drafts is this author's own record rather than a repo fact.
    Separating by _field_ rather than by record emits two lines per commit and
    leaves every match unattributed. An unanchored `twin-doc:.*machine` over a
    flattened body crosses into prose and reported **29** records of `data`, a
    value with **zero**. And putting `·` inside a bracket expression — `[-·]`,
    `[^·-]` — makes the command **locale-dependent**: under `LC_ALL=C` it
    returned 4 where it should return 39, because a multibyte character in a
    bracket expression is only well-defined under a UTF-8 locale. The form above
    [in twins.md] is ASCII-only inside its brackets and takes the separator as
    an alternation instead, so it gives the same answer under both. Its passing
    conditions: counts on ground truth, one line per commit, a fixture whose
    settings line breaks mid-list still matches, a value that is not first in
    its list still matches, and a prose-only body does not.

    **The hazard is latent, not yet realized** — no settings line in the corpus
    currently wraps inside `twin-doc` [measured 2026-09-01: **flattened minus
    anchored is empty** — every record the line-anchored
    `--grep='twin-doc: machine'` finds, the flattened pipeline finds too, and
    none is reachable only by flattening, which is what a wrap would produce.
    The two sets are **not** equal, and an earlier revision of this tag wrongly
    said they were: the anchored form returns more, because **every prose
    mention of the value is a false positive** — the case documented three
    paragraphs above [here, two: the ground for retiring `both`]. No count is
    given here on purpose: this document is itself one of the things that
    mention it], which is why the naive grep's error today is the `both`
    blindness rather than a wrap. It is written down now because the list form
    is what makes wrapping likely.

    Putting the newest value first in canonical order was considered as a
    cheaper mitigation and rejected: it reduces one value's exposure and leaves
    the form broken for the others.

    **The definition sentence changed, and the change is a correction rather
    than an accommodation** (human ruling 2026-09-01, at plan approval). It read
    "which **reader** this work owes a written account **to**" — false of every
    value the axis has ever had. A notional machine reads nothing, and the
    `user` twin is not written for users either, which was ruled when that
    directory was named `ux`: "user-docs reads as documentation _for_ users,
    which is close to the opposite of what a twin is"
    ([HUMANS.md § Governance rationale › phase-0](#phase-0), human ruling
    2026-08-14). Adding `data`, which reads nothing either, made a latent
    inaccuracy load-bearing.

    The criterion for admitting a value replaces the bound "reader" gave:
    "Reader" was false, but it was also **bounded** — it admitted only things
    that could be cast as audiences.

    The curriculum row: Phase 0's artifacts are a module `README.md`,
    `types.ts`, a `DOCS.md` sketch and a test suite, none of which a curriculum
    document has — and no commit has yet recorded `work: curriculum` on a
    settings line [measured 2026-09-01 structurally, over a settings-field parse
    of `git log --all --format=%B`] [two have since: 0e83953f and afffa140,
    measured 2026-10-04: `git log --all --format='%x00%h %B' | tr '\n' ' ' | tr
    -s ' ' | tr '\0' '\n' | grep -E 'work: curriculum (-|·) twin-doc:'`]. **The
    substring count this tag used to publish is now self-poisoned and returns
    3**: every hit is prose inside a commit body discussing this very command,
    one of which argues the substring form is wrap-immune — and writing that
    argument is one of the three strings that broke it. How curriculum work
    reaches the twin ask is therefore an open seam, recorded here rather than
    answered.

    **Why this claim carries no corpus size, deliberately.** Two drafts of this
    paragraph shipped a count of the settings lines and both were wrong, in
    opposite directions, because **a settings line wraps** — prettier breaks it
    mid-line, so every single-line `grep` for all four keys counts too few, and
    the "honest" four-key rewrite was further from the truth than the loose
    count it replaced. The claim above needs no denominator, and the substring
    it does use is wrap-immune. This is the hazard
    [DEV.md § Sourced claims](./DEV.md#sourced-claims) already names for tags;
    it applies to the settings line itself, and it is recorded here because it
    cost two corrections.

  - [Where twins live and what they are named](./.claude/skills/phase-0/twins.md#where-twins-live-and-what-they-are-named)
    (human ruling 2026-08-13). **This codifies what the repo already does rather
    than introducing anything** — the machine twin is already written as a
    notional-machine document beside its module's README and DOCS across the
    regions that hold one [measured 2026-09-22: `git ls-files | grep
    'notional-machine\.md'` → **12** files in 12 directories, eleven under
    `src/lib/study-lenses/` and one in the retired `src/lib/embody--deprecated/`
    tree; one also holds an `.svg`; the tree moves, so re-measure rather than
    quoting this]. All eleven under the package sit beside a `README.md`, a
    `DOCS.md` and a `types.ts`, and all eleven of those READMEs link to the twin
    [measured 2026-09-22: per-directory `test -f` and `grep -c` over `git
    ls-files src/lib/study-lenses | grep 'notional-machine.md' | xargs -n1
    dirname | sort -u`]. The one deviation the 2026-09-01 measurement found —
    the just-enough-javascript level without a `types.ts` — is gone:
    `languages/js/levels/jej/` holds one, so the lookup below [the twin lookup
    in the `phase-0` skill's § 0.2] is honoured on all three files.
  - [The machine twin](./.claude/skills/phase-0/twins.md#the-machine-twin):
    canon, lens and projection (human ruling 2026-09-21). Measured 2026-09-22:
    neither canon exists yet (`languages/js/notional-machine.md`,
    `languages/scm/notional-machine.md` — each is its language's Phase 0 to
    author, never a transport's to concatenate); eight modules under
    `languages/js/` hold their own and one under `languages/scm/` does [`git
    ls-files src/lib/study-lenses/languages | grep -c 'notional-machine.md'` →
    9]. Until a canon is written a module without its own document has nothing
    to inherit — the agent's reading of the rule, not a ruling; whether the
    canon is owed before the modules that inherit it is U0's question, the
    package-level Phase 0's.
  - [The user twin](./.claude/skills/phase-0/twins.md#the-user-twin): a
    directory (human ruling 2026-08-13, given the first time a `user` twin was
    owed — the `spellme` lens under the study-lenses region); its name is ux
    (human ruling 2026-08-14), superseding the user-docs name confirmed the day
    before. Two grounds, and the second is the general one: user-docs reads as
    documentation _for_ users, which is close to the opposite of what a twin is;
    and a wire-frame — one of the menu items below [twins.md's menu] — models
    the interface the user meets rather than the user, so no name claiming to be
    a model of the user is true of the whole directory. The menu, not a fixture
    (human ruling 2026-08-15, given when the lens-migration campaign owed eight
    at once — an earlier revision declined to name the menu at all, on the
    ground that pinning a set ahead of its second use invents the convention);
    the finished ux twin's two files [measured 2026-08-15: `wc -l` → 224 and
    186].
  - [The data twin](./.claude/skills/phase-0/twins.md#the-data-twin): one
    document (human ruling 2026-09-01); gate position alone not claimed to
    choose between the twin and a README section (human ruling 2026-09-01, on
    AR-1's challenge); where the machine twin ends and the data twin begins
    (adopted 2026-09-01 under AR-1's challenge; not separately ruled) and the
    tie-break where the module is the machine (adopted 2026-09-01 under AR-1's
    second challenge; not separately ruled); no format pinned (human ruling
    2026-09-01, at plan approval) — The ux menu was named only when a campaign
    owed eight at once, and the revision before it declined to name a menu at
    all on the ground that pinning a set ahead of its second use invents the
    convention — this document [the data twin] has no instances yet [measured
    2026-09-01: `git ls-files | grep -c data-model` → **0**]. `data`, not
    `state` (adopted 2026-09-01 under AR-1's challenge; not separately ruled):
    Five of the six sections the repo has written on this material are named for
    _state_ — `State slots` twice, `State design`, `State mutation model` and
    `State residency`; only `Ownership boundary` is not [measured 2026-09-01:
    `git grep -nE '^#{2,4} (State|Ownership) '`, discarding the three hits whose
    headings are about work status rather than data]. Why the row is named while
    `learner` and `teacher` stay unnamed (adopted 2026-09-01 under AR-1's
    challenge; not separately ruled); `embody` the designated first instance
    (human ruling 2026-09-01).
  - [Unnamed values, and the default](./.claude/skills/phase-0/twins.md#unnamed-values-and-the-default):
    `learner` and `teacher` never owed [measured 2026-08-13: no commit body
    records either value] — naming a document nobody has written yet is how a
    convention gets invented ahead of its use, which is precisely what the
    stripped `## Epistemology` block demonstrated, one instance and
    self-falsifying. No README block at `twin-doc: none` (human ruling
    2026-08-11, the epistemology strip): The `## Epistemology` block that used
    to sit here [in DEV.md § Directory Documentation Convention] — a fixed
    heading naming the twin not built, its delegate, and what would falsify that
    delegation — was removed, and the step it discharged is now
    [the `phase-0` skill § 0.2](./.claude/skills/phase-0/SKILL.md#02-the-twin--and-the-twin-ask-that-settles-whether-one-is-owed)'s
    twin ask. It had claimed to be "the one rule in § Work routing and ceremony
    that a check can find"; that was never true — nothing under `scripts/` ever
    looked for it [measured 2026-08-13: `grep -rIn "Epistem" scripts/
    .claude/hooks/` → no matches]. **So
    [§ Work routing and ceremony](./DEV.md#work-routing-and-ceremony) until the
    commit-msg hook landed (2026-09-25) contained no rule a check could find**,
    which was a description of the status quo and not a regression: building a
    checker for the settings line was new ground, not restored parity. That
    ground is now built — the commit-msg hook's settings-line check
    ([scripts/README.md § Commit-message checker](./scripts/README.md#commit-message-checker))
    finds the settings line's shape, not whether its values are true.

---

## Update triggers

New override phrase, retired tool, new AR type, **a workflow step changing shape
— renamed, renumbered, merged, reordered, or gaining or losing a gate**,
recurring coaching pattern (3+ sessions in a row), new collaborator joining, a
new model qualifies for principal governance (append its model-id substring to
CLAUDE.md's qualifying list — the list only, never rename `AGENTS.principal.md`
itself), a new tool hook or tracked-settings change lands (restart sessions, run
its live-fire probes, `npm run test:hooks`), **a closed value set gains or loses
a value**. Audit at ~400 lines.

**A step that keeps its number and changes its meaning is the dangerous case**,
because nothing fails loudly — every other kind of change leaves a dangling
reference that something eventually trips over. Watch for that one specifically.
**Step 0.2 has now done it twice** — it meant _README_ before 2026-08-04, then
_the twin or the block discharging it_, and since 2026-08-13 _the twin ask, and
the twin wherever one is owed_. Both changes kept the number.

**A closed value set gaining a value is the same hazard in different clothes,
and it is why that trigger was added** (2026-09-01, when `twin-doc` gained
`data`). Nothing is renamed, renumbered or reordered; every heading, anchor,
link and step number survives; `npm run check:governance` reports clean, because
no check in this repo reads a value set. Only the prose goes wrong — and it goes
wrong in the recitals that enumerate the set, which was three of the six listed
below. A widening slips past every other trigger on the list while doing exactly
the damage the list exists to catch.

**When a workflow step changes shape, this file recites that workflow in six
places and they are not next to each other.** That is why a stale recital
survives here: you fix the section you happened to be editing, and five others
keep teaching the old shape. Re-read all six against the changed step:

- the Phase 0 chain in [§ Session sizing rules](#session-sizing-rules);
- the Phase 0 bullet in [§ Model selection rules](#model-selection-rules);
- the "Phase 0 is not bypassed" clause inside "trivial fix mode" in
  [§ Override grammar](#override-grammar);
- **the twin ask, in the permitted-asks pair in
  [§ Override grammar](#override-grammar)** — a second, separate recital in the
  same section as the one above, added 2026-08-13; the carve-out about menus
  lives with it;
- the "After a Phase 0" checklist in
  [§ Verification rituals](#verification-rituals) — the one you actually run at
  the gate, and therefore the one where a stale recital costs the most;
- **the AR-1-was-handed-the-twin check**, a few bullets below that checklist in
  the same section — it states what AR-1's inputs are, so it goes stale whenever
  step 0.2 changes what exists to hand over.

The source of truth is
[the `phase-0` skill](./.claude/skills/phase-0/SKILL.md#phase-0-documentation-specification-before-any-code);
both AGENTS files carry a summary of it, so if the three disagree, one of them
is stale and you do not get to pick which. If you ever add a seventh recital,
add it to this list. (`npm run check:governance` verifies these links resolve,
so a renamed heading fails loudly — but it cannot tell you whether the prose
under them still says the right thing. That part is yours, and the last two
entries are here because a strip in 2026-08 found them by reading rather than by
grep.)

**The tier-per-phase mapping is the same hazard, in four places, and it had no
list until now.** "Design tracks the strongest tier, post-gate TDD runs on a
cheaper one" appears in:

- [§ Model selection rules](#model-selection-rules) — the copy that **owns** it;
  the other three must not disagree with this one;
- [AGENTS.principal.md § Handoff agency](./AGENTS.principal.md#handoff-agency--the-agent-owns-the-call),
  in the "operating instructions" clause;
- [.claude/skills/handoff/SKILL.md § 4. Hand the swap to the human](./.claude/skills/handoff/SKILL.md#4-hand-the-swap-to-the-human--an-agent-never-hands-itself-off),
  item 1 — the one an agent actually executes from, and therefore where a stale
  copy does the most damage;
- [DEV.md § Sub-model dispatch](./DEV.md#sub-model-dispatch) — **different in
  kind**: it recites the design half only, and _argues from_ it rather than
  instructing with it. The paragraph explaining why AR-2 has no boundary guard
  rests on "Phase 0 design work is assigned to the strongest tier". Change that
  and you do not stale a recital, you falsify an argument.

When you change which tier suits which phase, change all four. The checker
catches a renamed file or heading behind these links; it cannot tell you whether
the prose under them still agrees — that part is yours. The first time this list
was written, three of the four already disagreed: two recitals said the cheaper
tier was "proven" where this section claimed nothing of the sort, and this
section keyed on "where the path is clear" where they keyed on the phase
boundary. The list is worth having because that is what it found on day one.
