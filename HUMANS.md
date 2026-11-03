# HUMANS.md — Operating Manual for the Human in the Loop

> **Audience: you, the human collaborator.** This file is your protocol; the
> agent's is in `AGENTS.md`, one file for every agent and tool, which
> `CLAUDE.md` imports; your style across all projects is in
> `~/.claude/CLAUDE.md`; the contributor conventions are in `DEV.md`. Three
> doors out, one door in: this is your door. It captures _your end of the
> bargain_ — protocols you follow, when to /clear, when to commit, how to coach
> the agent, and how to override its safety rails when you need to.

## Why this file exists

The 5-hour Opus limit ran out faster than expected. Long sessions accumulate
context cruft (rejected alternatives in plan files, stale handoff folders, agent
self-reports of relevance that aren't reliable signals). Subagent spawns load
the governance through `CLAUDE.md`'s import — measured in a fresh session, with
the limit that a spawn carries the `CLAUDE.md` and `AGENTS.md` its session held
at launch, refreshed by your `/compact` for an `AGENTS.md` change (measured
once) ([AGENTS.md § AI Agent Context](./AGENTS.md#ai-agent-context)'s opening
paragraph), so after a governance change, start a fresh session — or, for an
`AGENTS.md` change, run `/compact` — before the next spawn. Opus on max for
everything burns tokens; reviews run on the session's model unless you set the
`review` dial, so a cheaper session means cheaper reviews — but for the full
review a downgrade fires ([§ Model selection rules](#model-selection-rules)).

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
the asks → the spike, where one is required → 0.1 the README, with the
ubiquitous-language glossary inside it → 0.2 the twin, asked for and produced
only where one is owed → 0.3 the types + the DOCS.md sketch where one is owed +
each function's stub → the review, one reviewer for the kinds written, at the
`review` dial → resolve, commit → your gate, on path A always and on path B when
its step 6 says → then, slice by slice, each stub's rules and its ZOMBIES suite,
written for real and committed skipped, before that slice's workers) is heavy
context — the suites make it heavier than the step count suggests. Phase 0 +
implementation in one session is where context decay starts to bite. After the
feature's gate, the natural break point is now: the slices and their workers run
in the next session. The agent should remind you of this when Phase 0 finishes;
you decide whether to push through.

**Commit between increments, not at session end.** Each passing TDD cycle is one
atomic commit. If you finish three increments before committing, you have three
commits to write at once with stale context — that's the recipe for sloppy
commit messages and skipped doc updates.

**`/clear` after milestone, not on the wall.** The 5-hour limit sneaks up. By
the time you notice you're at 80% context, you're already paying compaction tax.
Hand off past 500k context — half the 1M window these sessions run on [read:
~/.claude/plans/s7-trial/readout.md § Context, compactions and the
orchestrator's slips (item 6) — "Every long session ran its context to the 1M
window"], a bound stated for that window only, your rule — at the next clean
boundary, well before the window fills and the compaction tax starts. The agent
reads its own context from its session transcript at each reassessment moment —
a wave's close, a contract-changing round, a gate — and asks you for a
`/context` reading only where it cannot, your rule. Better cadence: after every
committed milestone (Phase 0 done, increment shipped, AR-5 closed), check in
with yourself — does this session need to continue, or is now the natural break?

**Don't trust the agent's self-report on context state.** When you ask "how much
context do you have left?" the answer is a confident guess unless it quotes the
agent's transcript reading — the `usage` sum, a lower bound a turn behind. Trust
the statusline (configured to show context %, current model, time remaining in
5-hour window) over the agent's introspection.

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
  wherever one is owed; and the types with the architectural sketch in DOCS.md
  where one is owed **and the ZOMBIES suite** — 0.3 is three artifacts, two
  where no DOCS is owed, and the suite is the one that makes it expensive
  ([the `phase-0` skill](./.claude/skills/phase-0/SKILL.md#phase-0-documentation-specification-before-any-code))
  — a slice's spike, rules and suite included: they are design work that comes
  after your gate, and the orchestrator writes them at the session's tier
  ([§ Slices](./.claude/skills/phase-0/SKILL.md#slices))
- Plan authoring, especially in plan mode
- Hard refactors where the structural target is unclear
- Cross-cutting changes that touch multiple modules

**Use Sonnet for:**

- Post-gate TDD increment work (the phase boundary, not a judgment about how
  clear the path looks — that judgment is the self-classification
  [DEV.md § ceremony](./DEV.md#ceremony) distrusts) — its workers, by the
  registered `tdd-worker`'s pin, your rule, and its reviews on your `review`
  dial's model; the session itself stays at the tier its own validators and, at
  the dial's default, its reviews are to run at — every validator it spawns
  inherits it — not a cheaper one for the workers' sake, which saves nothing on
  them
- Lint / format cleanup
- Single-file fixes
- Routine doc edits inside an established structure
- Researching files (Explore subagent — most reads don't need Opus reasoning)

**Use Haiku for:**

- File moves / renames
- Format-only changes
- Trivial subagent reads that need only "find this and report it"

**Sub-model dispatch when spawning subagents:**

Every review an agent spawns runs on the registered `reviewer`, which carries no
model pin, spawned with your `review` dial's model — by default the session's
own, as its alias, the full review a downgrade fires excepted (below), unless
you set another for the work, in your own message (a launch prompt or brief
carries it only quoted with its ruling id) — which the spawner passes and the
settings line records ([§ Governance rationale › reviewer](#reviewer)). The
`fanout` skill's launch check, or a checker a brief adds before a review, gets
no `model` parameter and inherits the session's model, while the handoff's
context-free check runs as a review node on the dial's model; so the model you
pick for a session is the tier all of them run at unless you set the dial. After
a mid-session switch the alias is the one the agent's stale environment still
names until you tell it. The reasoning lives in
[DEV.md § Sub-model dispatch](./DEV.md#sub-model-dispatch); if the agent doesn't
follow it without prompting, point it there.

You can also set per-agent default models in `.claude/agents/<name>.md`
frontmatter (`model: sonnet`) for any reusable agent definition — except the
registered `reviewer`, whose `model:` the roster check fails unless it is
`inherit`; it lives in this repo's `.claude/agents/`, not the global
`~/.claude/agents/`.

**Switching tier mid-session — let the agent reach a clean commit boundary
first.** Otherwise expect a full review at the switch, which is what
[the `adversarial-review` skill § The full review](./.claude/skills/adversarial-review/SKILL.md#the-full-review)
now obliges: a `review` value you set keeps its model, but at the dial's default
the reviews follow your tier with the session's own work and its validators, so
a downgrade with work still standing leaves the rest of that work, and its
reviews, below the tier its plan assumed. One thing the agent cannot do for you
here: it **cannot detect the switch** — its environment block goes stale at
exactly that event, so it learns your new tier only when you say so or when an
unpinned subagent reports one it did not expect; tell it. The governance that
binds it does not change with the tier — `AGENTS.md` binds every agent. An
upgrade needs no full review: the next validator is stronger, and a `review`
value you set keeps its model; at the default, tell the agent so its reviews
move up too. At the default the full review a downgrade fires runs on the
pre-switch model, your rule; name a tier for it if that model is out of reach (a
usage cap), and the agent tells you it read the work from below.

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

**The agent's responsibilities back to you live in `AGENTS.md`** (the Safety
Guardrails' risk warnings where they bind, review mandatoriness, the Phase 0
non-negotiable invariant), **the `handoff` skill** (context discipline and when
to hand off) **and `~/.claude/CLAUDE.md`** (certainty quantification, no
marketing speak, leading with risks). When you notice the agent failing to
fulfill one of those, name the missing behavior — that's coaching.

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

> **`ceremony` has retired, and the dials replace it.** Every commit's settings
> line records `ddd`, `tests`, `review` and `security`, an unset one at its
> default
> ([the `commit` skill § The settings line](./.claude/skills/commit/SKILL.md#the-settings-line)),
> and no level skips a review any more: each fires wherever its node or the full
> review puts it, unless you skip it. Read every mention of `ceremony` in this
> section with these equivalents, the twin ask's contrast with it included. The
> ceremony ask is now the agent's ask, before the Phase-0 one-shot, for each
> dial you have not set, recommending its default and never a leaner one
> ([the `phase-0` skill § Asks before the Phase-0 one-shot](./.claude/skills/phase-0/SKILL.md#asks-before-the-phase-0-one-shot)),
> and your silence takes the default for the work and the record alike, as at
> the twin ask. The test below for a banned ask changes with it: the agent's
> dial ask names a value, the default, so the banned ask is the one that names a
> value leaner than the default — _"shall we run this one at `review: sonnet`?"_
> is drafting your phrase. The level phrase becomes a dial's — **"tests:
> examples this campaign, my call"**, **"review: sonnet this increment, my
> call"** — and, each default but `security`'s and `review`'s being its dial's
> heaviest setting (`security` defaults to `off`, its lightest, your rule;
> `review`'s values are models, the session's own your default), `full`'s
> nearest equivalent is to set nothing but `security: trace`; a lighter gate set
> is a leaner dial or a per-AR skip phrase, each yours. A dial, like a level, is
> recorded only in the body of the commit that carries the work. Not yet ruled:
> the dial phrases' form, with the level phrase's two slots; whether reading out
> a dial's whole value set is a menu.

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
  mandatory; this is the only legitimate way to skip. Outside Phase 0 the AR-2,
  AR-3 and AR-4 it named run as the checklists 2, 3 and 4 a commit's own review
  adds, so naming the checklist and the commit reaches the same review there.
- **"ceremony: full this campaign, my call"** — set the review level. Two slots,
  both closed: swap the value for `medium` or `light`, and `this campaign` for
  `this increment` to scope it to one — so **"ceremony: light this increment, my
  call"** is the other end of the grammar, written out here because this list
  promises literals. `full` fires AR-1 · AR-2 · AR-3 · AR-4 · AR-5; `medium`
  fires AR-1, AR-3 and AR-5; `light` fires AR-5; **no level removes AR-5**
  ([DEV.md § ceremony](./DEV.md#ceremony)). Both directions are yours: `medium`
  is the default, so `full` is a level someone has to ask for, and the agent may
  not pick one, raise one, or lower one. Say nothing and the work runs at
  `medium` — a declared position, not a lapse — but see the ask above before
  that silence reaches a commit body.
- **"override and proceed"** — when the agent has flagged a risk and you
  acknowledge it. Agent proceeds with the risk noted.
- **"trivial fix mode"** — for typo fixes, lint cleanup, format-only changes, or
  other edits that touch a single file with no public-API surface. Phase 0 is
  **not bypassed** — Phase 0 governs _establishment work_, a new module or a
  change that reshapes an existing one: the README with the ubiquitous-language
  glossary inside it, the twin ask and the twin wherever one is owed, and the
  types with the DOCS.md sketch where one is owed and the test suite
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
ceremony level a plan-file note is **not enough**: the level is a ruling,
recorded on the settings line in the body of the commit that carries the work. A
module's own docs carry no dated ruling line
([DEV.md § No task references in module docs or code](./DEV.md#no-task-references-in-module-docs-or-code)),
so where the level governs a module's ongoing practice a later reader reads it
from the settings lines of that module's own commits,
`git log --format=%B -- <module directory>`. A level that reached no commit body
is not set. This campaign learned that the expensive way — seven increments
shipped carrying a ceremony value no ruling recorded.

**Override is not skip-with-no-record.** Every override should be visible: in
the conversation or in a plan-file note. Future-you needs to see "this AR was
skipped on 2026-04-28 because [reason]" so the audit trail isn't broken.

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
  ([DEV.md § Sub-model dispatch](./DEV.md#sub-model-dispatch)). Every review an
  agent spawns runs on the registered `reviewer`, which carries no model pin,
  spawned with your `review` dial's model as its `model` parameter.
- **Script-driven fan-out ("ultracode")** — a deterministic script spawns and
  sequences the workers instead of the agent. **Blocked pending measurement**,
  and the agent's answer is no until then; ordinary fan-out is unaffected and
  stays the agent's default. Five preconditions are unmeasured and
  `harness-probe` measures none of them today — the block lifts when the probe
  is _extended_ and run, and the first script-driven launch is that probe.
  Details, and why each precondition matters:
  [AGENTS.md § Execution mechanics](./AGENTS.md#execution-mechanics). Whether
  this mode is even available on your plan is not something this repo can verify
  — check before spending a session on it.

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
  the levelled security review takes their place, at the `security` dial's
  level: `off` where you set none — no model security review beyond the focus
  areas' security bullets, in the reviews that read them, where those fire — and
  `diff` or `trace` where you set one. Nothing mechanical checks that a levelled
  review ran — ask for its review line in the session plan's ledger.
  `settings.local.json` stays personal and untracked. **Propagation caveat:**
  whether a settings/hook change binds at session start or hot-reloads has
  varied across observations (bind-at-start measured 2026-07-29 morning;
  hot-reload live-fired the same day) — treat it as version-dependent: verify
  with a cheap probe after a change lands, or restart at the next clean boundary
  (peers too).
- **`.claude/hooks/`** — two occupants. The governance-guard (denies bad command
  shapes: pathspec commits, autofix, markdownlint form, write-flags,
  `git stash`, index sweeps, git-hook bypasses, invisible characters — so a
  stash check is yours to run; it binds only a session whose project directory
  is this repository's root, not one rooted elsewhere, even with this repository
  as an additional working directory, since a session rooted elsewhere does not
  load this repository's project settings — measured 2026-09-29). The
  governance-advisory (after an agent edits a governance doc, it relays the
  checker's findings into that agent's context, and after any Edit or Write it
  names the invisible characters in the file — invisible to you, never
  blocking). After ANY hook edit: `npm run test:hooks` — the suites are the
  layer's only behavioral contract.
- **`.husky/`** — the git hooks. Pre-commit and pre-merge-commit block a commit
  recording a file prettier would reformat or cannot parse; no hook checks the
  commit message, your rule; merges and reverts pass every check. Tested by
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

- Read README.md, the types, and DOCS.md together — or, where the README says no
  DOCS is owed, check that no function in one of the module's files calls one in
  another. Can you predict what the implementation will do?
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
- **Verify the review ran** — one fresh `reviewer` running together the
  checklists of the kinds the one-shot wrote — 1 and 2 at the feature, 2 and 3
  at each slice — or one per function group in a large context (check for the
  spawned agents in conversation history). The session plan's ledger says which
  ([the `phase-0` skill § What the review checks at Phase 0](./.claude/skills/phase-0/SKILL.md#what-the-review-checks-at-phase-0)).
- Verify **the run that reads checklist 1 was handed every twin the value names,
  as well as the README** — it challenges them together, so at any `twin-doc`
  other than `none` a run that saw only the README, or only some of the twins,
  reviewed a fraction of what it is for. Count the names in the value; a `+`
  list names more than one. At `twin-doc: none` there is no twin to hand over
  and the README **is** its complete input; do not flag that as a half-fed
  review.
- **Ask to see the stubs, and later the skipped test suite.** At your gate each
  function has its stub — its signature, its own types, a body that throws; its
  rules and its full ZOMBIES suite are written for real in its slice, after the
  gate, and committed in a skipped state; implementation un-skips each
  function's suite whole. A slice's tests should report as skipped, not as
  absent — a slice with no suite has pushed the test-writing into
  implementation, where the one-shot assumes it is already there.
- Check that the commit message describes the artifacts
  (`docs: establish [module] domain model and architectural sketch`)
- **Check the commit BODY, not just the subject, for the work-routing line** —
  `work: … · twin-doc: … · ddd: … · tests: … · review: … · security: … · prospective`
  ([the `commit` skill § The settings line](./.claude/skills/commit/SKILL.md#the-settings-line)).
  The body is the only durable record of the dials you set, and amend is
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
- Open the relevant `DOCS.md` sketch, where one is owed; for each module
  touched, name the named phases the sketch lists, then grep the source for
  those names. If a phase from the sketch is missing in the source, the refactor
  drifted and you have follow-up work.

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
- **"You ruled X" with no citation is the other tell.** Rulings live beside
  their rule's entry in [§ Governance rationale](#governance-rationale), for a
  rule in a governance document; a module rule's ruling is not recorded, so ask
  for the rule's own text
  ([DEV.md § Ruling provenance](./DEV.md#ruling-provenance)); a governance
  document other than this file sheds a dated `(human ruling YYYY-MM-DD)` line
  the next time a commit changes it. A grep finds the working-tree ones,
  `git grep -n 'human ruling'`, and
  `git grep -n -F '<a ruling's id>' -- HUMANS.md` a governance rule's ruling;
  `git log --follow -G '<a few words of the rule, from one line, with no quote mark or regex metacharacter>' -p -- <file>`
  finds the commits behind the rest;
  `git log -F --grep '<a ruling's id, or a fragment of its label from one body line, with no quote mark>'`
  finds an older commit whose body applied a ruling; and
  `git log -G '<a few words of an entry, from one line, with no quote mark or regex metacharacter>' -p -- HUMANS.md`
  shows what [§ Governance rationale](#governance-rationale) once cited for it.
  An agent has invented one before. Ask where it is written.
- **A rewritten document that reads cleaner is the tell.** Shorter and fluent is
  what the loss looks like. Ask for the baseline floors (words, links, terms,
  citations per passage), the word-diff account and the two cold-reader reports
  ([the `lossless-editing` skill](./.claude/skills/lossless-editing/SKILL.md#pivot-not-summary)).
  A rewrite without them was regenerated, not pivoted.

**Citation and claim conventions (human ruling 2026-07-30 — re-decide any
time):** the tag rule is canonical in `DEV.md` with a short invariant in
`AGENTS.md` pointing in; `§` citations are links with a fragment, swept across
the corpus, with the fragment carrying identity and qualifiers left outside the
link; the ` ```quote ` fence pilot is deferred to the session that builds its
checker.

**Standing accepted risks (your rulings, 2026-07-29 — re-decide any time):**

- `~/.claude/settings.json` still auto-approves `git push`/`git rebase`/
  `git pull`, held back only by a fail-open hook. You ruled the purge out of
  scope; the repo-tracked guard covers commit shapes but cannot cover these.
- `.vscode/settings.json` keeps `source.fixAll.eslint` armed on every human save
  — the severity-blind autofix landmine (crater `0e05c5ac`). The
  governance-guard closes only the agent/Bash path.
- (2026-10-07) An agent may revert its own uncommitted edits — the git policy's
  second exception — so a peer's hunks in the same file can go with them: in a
  shared tree its own edits cannot be told from a peer's file by file. Not yet
  ruled: the bounds the agent's text sets on "its own" — this session's
  edit-tool calls, text it still holds, hunk by hunk, never a subagent's, a
  peer's or an earlier session's hunk.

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

**Statusline thresholds.** Hand off past 500k context (half the 1M window [read:
~/.claude/plans/s7-trial/readout.md § Context, compactions and the
orchestrator's slips (item 6) — "Every long session ran its context to the 1M
window"], a bound for that window only — § Session sizing rules), at the next
clean boundary. If you see a 5-hour timer under 30 minutes, finish your current
commit and stop — starting a new increment under that timer means rushing into
compaction.

**Watch your OWN model indicator; it is your only detector for a tier change.**
The agent cannot see one — its environment block goes stale at exactly that
event — so if the statusline changes and you do not say so, nothing in the
system notices ([§ Model selection rules](#model-selection-rules) has what to
tell it, and why).

**What a SUBAGENT's indicator is and is not telling you.** A validator or
checker showing the parent's model is **correct**: anything with no `model:`
line and no `model` parameter inherits by design
([DEV.md § Sub-model dispatch](./DEV.md#sub-model-dispatch)). A reviewer should
show your `review` dial's model — the parent's, unless you set the dial — or,
for the full review a downgrade fires, the pre-switch model
([§ Model selection rules](#model-selection-rules)); the tell worth chasing is a
reviewer on any other model, which means the spawner passed the wrong one or
none, or a `model:` line the roster check should have failed. Each reviewer
opens its report with the model it ran as, so you can read that off the report
instead of the statusline.

**VSCode explorer suddenly empty + agent reporting EPERM in Documents.** That is
a macOS TCC revocation, not data loss (metadata still stats; files are intact).
Fix: System Settings → Privacy & Security → Files and Folders → Visual Studio
Code → re-enable Documents Folder (or grant Full Disk Access), then FULLY quit
(⌘Q) and relaunch VSCode — the grant applies at process launch. Diagnosed and
paid for on 2026-07-29.

**Onboarding sequence (future-self or new collaborator).** Read this file first;
then `AGENTS.md`, which `CLAUDE.md` imports; then the `conventions` skill for
code-level conventions, and `DEV.md` for what has not moved into a skill yet.
`~/.claude/CLAUDE.md` is personal — don't assume a new collaborator has your
style preferences.

**Lesson routing — where does a new lesson go?**

| Lesson is about...                                                                 | Goes in...                                                                                                                                                                                                |
| ---------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| A rule for one kind of work                                                        | Its skill (`.claude/skills/<name>/SKILL.md`), or `DEV.md` for a reference no skill owns yet — one copy, `AGENTS.md`'s index points in (the [§ Sub-model dispatch](./DEV.md#sub-model-dispatch) precedent) |
| A rule for all work, whatever its kind (an invariant, the git policy, a guardrail) | `AGENTS.md`                                                                                                                                                                                               |
| A this-project human discipline                                                    | `HUMANS.md` (this file)                                                                                                                                                                                   |
| A cross-project personal style                                                     | `~/.claude/CLAUDE.md`                                                                                                                                                                                     |
| A specific feedback pattern that should fire across sessions                       | Memory file (project-scoped)                                                                                                                                                                              |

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
  a confident guess unless it quotes its transcript reading; the statusline
  outranks either.

## What NOT to delegate to the agent

Some things are yours to do. Don't outsource these:

- **Final architectural decisions on multi-module changes.** The agent gives you
  tradeoffs; you pick. Don't ask "which is better?" — ask "what are the
  implications of A vs B?" then decide.
- **Approving the `types.ts` contract at the Phase-0 gate — it _is_ the DAG.**
  Under default [orchestrated delegation](./AGENTS.md#orchestrated-delegation)
  the agent fans workers out across the _type-defined_ dependency graph
  automatically, so `types.ts` approval at the Phase-0 → Phase-1 gate is where
  your architectural control is **front-loaded**: it defines what gets
  parallelized. That makes it your _primary_ control surface, **not your only
  one** — the multi-module decision right above persists _during_ execution (a
  worker FLAGs any inter-file / `types.ts` / `DOCS.md` change up to you; the
  emergency brake still fires). Approve the DAG deliberately; don't wave
  `types.ts` through as "just types."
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

Why the rules that live in skills, agent definitions and the other governance
documents are the way they are, and how you work with each: which dial or gate
is yours (where there is one), what to ask for, what to check at a gate. This
file is, in your words, "meant for humans to learn why this repository's
workflows & conventions are the way they are (not the history that got here!)
and help them work agentially within this codebase." Each rule binds from the
document it links to; nothing here is an agent instruction, and "not yet ruled:"
marks the agent's own readings. Which ruling a rule rests on is written here,
beside its entry — its id and label, your answer verbatim — so a ruling stays in
git once commit bodies no longer carry it: your rule, S4b-R336 "HUMANS.md, in
git". Only an entry whose rule lands or changes from `25a2cd92` on carries it;
an older entry's ruling is in the body of the commit that landed the rule, or,
for a rule moved into a skill from DEV.md, in DEV.md's history, or in an earlier
revision of this file. This section is the home
[DEV.md § Ruling provenance](./DEV.md#ruling-provenance) names for a governance
rule's ruling, and that section gives the lookups.

### lossless-editing

- [Large-task discipline](./.claude/skills/lossless-editing/SKILL.md#large-task-discipline):
  content goes missing in a large task without anyone deciding it should. The
  rule is "about more than docs, it's about migrating or updating or other large
  refactory tasks that risk llm-ification. compression or just are prone to gaps
  because of the task size", and large "is relative to how much that unit is
  changing, not the number of commits" — so a one-commit rewrite of a long
  section is large, and a long campaign that changes each unit a little is not.
  A drop is listed because silent loss leaves nothing wrong in the diff to see;
  the plan file lists what was dropped, and merges and rewords go to the
  reviewer in the plan's word-diff account. How you work with it: read the
  plan's list of what was dropped, and ask about a move or rewrite it lists
  nothing for; on a large task, ask for the task inventory in the plan — one
  line per item, each with a disposition — and check that every line has one at
  the end. An empty mechanical listing never discharges the list: listers cannot
  see prose-level loss.
- [Large-task discipline](./.claude/skills/lossless-editing/SKILL.md#large-task-discipline),
  what a drop may cite: in your words, "don't fall into the LLM failure-mode of
  clinging to arbiratry wordings becasue they are there. think of what adds
  value for a lean agent getting a narrow job done with lots of automated
  guardrails like we're building" — so a drop may rest on the wording's having
  no value to a lean agent. "Cleaner" alone is still not a reason. How you work
  with it: each drop in the plan's list names its reason; challenge one that
  gives none.
- [Large-task discipline](./.claude/skills/lossless-editing/SKILL.md#large-task-discipline),
  re-pointing inbound mentions: a move strands what pointed at the moved text —
  a link that now lands on the stub left behind, a quote of words its source no
  longer says, a home claim whose home only forwards — and reviewers had been
  finding those one at a time, in review [relayed: the stale-pointer prototype's
  report, `~/.claude/plans/stale-pointer-checker-report.md` § 8]. The checker
  now reports the precise ones — a link, a quote beside a link, a home claim, a
  "below" after a link — which were about 2 of the ~35 stale pointers reviewers
  had flagged; the rest (a bare `§` citation, a "→ DEV.md", a generic "above", a
  description gone false) need a reader [same source]. So a clean checker run
  does not discharge this rule: whether the new home still says what each
  mention claims of it stays the author's judgement, owed before review. How you
  work with it: after a move, ask whether the old heading's mentions were found
  and re-pointed.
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
  removes from a touched module doc or code file, the inline ruling citations
  [DEV.md § Ruling provenance](./DEV.md#ruling-provenance) sheds from a touched
  governance document, and the rulings and history it sends from an entry here
  to git, are listed once per file as a class, and no floor holds for those runs
  — a floor meant to catch accidental loss would otherwise block the removal a
  rule asks for; what must survive is each reason. In the plan file, expect one
  class line per file naming the rule that requires the removal (for an entry's
  rulings and history, also the commits that put them there); the diff is the
  item list, so ask for it when you want the items.

### adversarial-review

- [Adversarial Review Protocol](./.claude/skills/adversarial-review/SKILL.md#adversarial-review-protocol),
  why reviewers source their own claims: a review's authority comes from
  independence, and a relayed claim has none — a claim relayed out of a review
  report and repeated downstream reads as verified when nobody verified it. How
  you work with it: a review report's claims carry `[measured:]`, `[read:]` or
  `[relayed:]`; a bare count in one is worth "which command?".
- [Resolution Rules](./.claude/skills/adversarial-review/SKILL.md#resolution-rules),
  why the default after checklist 4's PAUSE on a change outside Phase 0 not yet
  committed is discard-and-retry: nothing committed is lost by discarding,
  though in a shared tree a peer's hunks in the same file can go with it (the
  git policy's second exception), and patching a wrongly-shaped implementation
  into shape typically costs more than a clean second attempt. The retry is a
  new implementation, not a fix, so it gets a full round of its commit's review
  rather than a fix round. How you work with it: the agent presents the PAUSE to
  you with the reviewer's concerns and proposes discard-and-retry; the call is
  yours, and you may choose to patch instead.
- [Resolution Rules](./.claude/skills/adversarial-review/SKILL.md#resolution-rules),
  fix rounds: a fix round goes back to the reviewer instance that raised the
  findings because that instance re-reads the fix with its own context, so it
  checks its own concern rather than reviewing afresh; only where it cannot be
  resumed does a fresh instance run, handed the earlier report. A new full round
  runs only when you ask for one or when the fix grows past what was reviewed,
  and it is always a fresh instance, because an instance that has already judged
  the change is no longer independent of it. An edit made after a reviewer's
  last verdict and before the commit goes back to that same instance too,
  because a verdict covers only the text it read, and a late edit is written
  with its attention on what it changes, so a new defect in it goes unseen by
  its author; one that reaches past what was reviewed gets a new full round. How
  you work with it: you may ask for a full round at any time; each review that
  fired has its line in the session plan's ledger. Not yet ruled: an edit going
  back after the last verdict whatever that verdict was, not only after a
  PROCEED.
- [Resolution Rules](./.claude/skills/adversarial-review/SKILL.md#resolution-rules),
  fix-only commits: a commit that only answers a review's findings is
  re-verified by the reviewer that raised them and gets no review node of its
  own, because that reviewer holds the findings' context and checks that each is
  answered, where a new node over the same few lines reviews them again at the
  cost of a spawn — your rule, a lightening of the node such a commit had. Its
  line names the re-verify, `re-verify of checklist 8, fresh: …`, so it never
  claims a review that did not run; on a governance document only the re-verify
  of checklist 6 or 8 stands in for checklist 6, and a security fix keeps its
  own review. How you work with it: the full review flags a fix-only commit made
  before it that changed more than its findings asked for, and after it the
  re-verifier's diff decides; the trial log counts the defects that escape
  fix-only commits — that is where to look when you re-evaluate. Not yet ruled:
  "a review already recorded" as the line between a fix round and a fix-only
  commit; the security exception, read from the re-verify line having no
  security form; at `diff` or `trace`, a fix-only governance commit's re-verify
  reading checklist 6's security item.
- [Resolution Rules](./.claude/skills/adversarial-review/SKILL.md#resolution-rules),
  rounds bounded for code and tests: after one fix round a MINOR point about
  code or a test goes to the worker that writes the function — in its brief at
  Phase 0, in the DONE report and the ledger the full review reads at its own
  review — and a MINOR security point with no realistic source becomes a stated
  limit, because the rounds after a first fix cost more than the defects they
  find: the cluster's coverage gate and, where it runs, Stryker demand such
  cases red-first anyway. It is a trial — in your words, "test it in the trial
  ubild, then reevaluate if necessary". How you work with it: the design's trial
  log records the rounds per commit and every escaped defect — a routed point no
  worker added, a stated limit that later mattered — and is where to look when
  you re-evaluate. Not yet ruled: the stated limit living in the artifact it
  concerns.
- [Resolution Rules](./.claude/skills/adversarial-review/SKILL.md#resolution-rules),
  batch-fix: the author fixes every concern of a verdict in the current commit
  by default, because the context it holds now is worth more than the context a
  later session would rebuild, and a deferred issue costs more than a fixed one.
  How you work with it: the agent recommends "fix all unless one is out of
  scope" rather than asking you to pick; a point it declines is in the plan
  file.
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
  local ref. A commit that fixes a security finding passes every gate the work
  gives such a commit, its own review and any human gate its path owes included,
  and, before it lands, the re-verify by the reviewer that raised the finding,
  because a fix is new text: its own review judges it on its own terms, and the
  re-verify checks that it answers the finding. How you work with it: a fix
  commit's review line and the security review's line are in the session plan's
  ledger; the level is yours, set for the work — `off`, `diff` or `trace` — and
  silence takes `off`, since every commit records every dial, an unset one at
  its default. `off` is the default because the automated reviews were, in your
  words, "burning a lot of tokens+time for little benefit. we could get the same
  wins after the thing is built if we accept some refactoring & such" — so a
  security review runs when you set a level for a commit, a session or a
  deliverable, or ask for one. Where you set one for the session, the review
  runs once per session, after the deterministic checks and before the full
  review, always by a fresh reviewer on the `review` dial's model — and its
  prompt pastes each deterministic check with its exit code: a check not pasted
  did not run. At `diff` a finding may say "source not traced"; at `trace` every
  hop has its file and line, and the report names the sources it looked for.
  `/security-review` runs only when `origin/HEAD..HEAD` holds just the session's
  own commits, so it is skipped while other work is unpushed. Not yet ruled: a
  security-fix commit's gates including any human gate its path owes, and the
  re-verify coming before the fix lands.
- [A pass per commit and a coverage check before a push](./.claude/skills/adversarial-review/SKILL.md#a-pass-per-commit-and-a-coverage-check-before-a-push),
  with the Phase 0 security question of the design and sketch challenges: a flaw
  that enters with one commit and is found only at the session's end can have
  been copied by then into the commits after it, so its fix touches more files
  over more rounds than it would have on the day it entered; a flaw in a design
  can cost more still, because the code is built on it. So the Phase 0 review of
  the README, and of the sketch where one is owed, types and stubs, asks where
  untrusted input crosses a boundary and meets a sink
  ([§ Design challenge](./.claude/skills/adversarial-review/SKILL.md#design-challenge),
  [§ Architectural sketch challenge](./.claude/skills/adversarial-review/SKILL.md#architectural-sketch-challenge));
  a commit that touches a configuration path, adds or renames an agent or a
  skill, changes a frontmatter key that grants or loads, touches a path git
  renders as binary, adds a sink or an untrusted source in code or in MDX, or
  adds a coverage or mutation directive under `src/`, gets, at `diff` or
  `trace`, a security pass of its own before it lands, a function's commit
  included, through step 9 of the one-shot cluster — read by the commit's own
  one fresh reviewer, with a second line in the session plan's ledger, your
  rule, so one reviewer reads both lenses where two did; at `off` no pass runs,
  though the trigger still runs on every commit, since only its run shows that
  none of its cases fires; a commit that touches a governance document and meets
  none of these gets checklist 6 in its place, by a fresh reviewer on the
  `review` dial's model, with its security item — your rule again; and before
  you are told a branch is ready to push, every commit in it whose settings line
  carries no `ceremony:` key has been read by a security review at the level its
  body records, or, at `off` — the level a body recording none is read as — is
  listed for you where the trigger fires on it. Where you set a level for the
  session, the session's review stays, because the trigger finds only what its
  lists name. A line the author reads as a trigger fires it even when the
  trigger is silent. A list here — of paths, keys, sinks or sources — gains an
  entry the first time such a file appears, not in advance, so a new entry
  stands for a file that exists; the entries already listed stay. How you work
  with it: the level is yours, and each pass runs at it; at `diff` or `trace` a
  commit whose change matches the trigger has its pass's line in the plan's
  ledger; before a push, ask for the coverage check — it lists as owed every
  one-parent commit whose settings line reads `diff` or `trace`, whose review
  the ledgers record (a commit before `9487853f` in its own body, read by hand —
  your rule, S4b-R339 "Old bodies stay the record (Recommended)"), and lists
  every merge, every unreadable settings line and every SHA at `off` the trigger
  fires on — and decide about every SHA it lists. No git hook re-runs the
  trigger or checks a body, your rule (S4b-R335 "ok to your recommendation. do
  the commit message simplification here"). A commit with no review node of its
  own gets a fresh reviewer for its pass alone, your rule. Not yet ruled: the
  sink, source, build and hint lists and the script that finds them; a coverage
  or mutation directive under `src/` as a trigger, judged as checklist 4's v8
  ignore pair item; the configuration paths beyond the threat models' own
  (`.mcp.json`, `tsconfig*.json`, the prettier, editorconfig, markdownlint,
  ls-lint and gitignore files) and `.claude/**` narrowed to its configuration
  paths; the frontmatter keys named; `src/plugins/**` counted as build-time
  code; the code it imports, and a repo module an MDX file requires, left to the
  session's review; `static/**` left to the session's review — at `off`, to the
  security review you ask for; a renamed or added agent or skill as a trigger; a
  line the author reads as a trigger firing the pass, and a reason the trigger
  script prints firing it even when judged harmless; the pass reading the staged
  diff before the commit, and `git diff --quiet` before the commit's `git add`;
  a worker staging its own existing paths at step 9, and the orchestrator
  running the trigger on the brief's paths as staged; `git diff --quiet` and an
  empty untracked list opening a commit; the gaps the skill lists as not yet
  closed, which the push coverage check closes none of; a path git renders as
  binary, and any `.gitattributes`, as triggers; `.claude/README.md` and
  HUMANS.md among the governance documents, though you run the commands
  HUMANS.md gives; checklist 6's security item as worded; a line below a SHA's
  recorded level covering it only where you changed the level, your ruling
  cited; the session's review, where you set a level, before the full review; a
  session's review naming its SHAs one by one, a range only where the range
  holds no other work's commits; a SHA checked as one whose settings line
  carries no `ceremony:` key, every commit since `ceremony` retired, or that a
  session run under the dials names in its SHA list, kept in the session's plan
  or handoff; an uncovered SHA reviewed at the level its own body records; a
  committed SHA's trigger run with `--sha <sha>`; the coverage verdict and its
  reviews' lines in the ready-to-push message and the session plan's ledger;
  until a pre-push check binds a pass's line to the content committed, nothing
  beyond `git diff --quiet`; where no DOCS is owed, the types and stubs carrying
  the Phase 0 question; the coverage check reviewing every SHA at `diff` or
  `trace` whose settings line carries no `ceremony:` key, and listing every
  other one for you — at `off`, only those the trigger fires on; the design
  challenge's form of the Phase 0 question, over the README; the focus areas'
  security bullets still running at `security: off`, in the reviews that read
  them; no general-purpose fallback for a security review.
- [Implementation audit](./.claude/skills/adversarial-review/SKILL.md#implementation-audit),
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
- [Review nodes](./.claude/skills/adversarial-review/SKILL.md#review-nodes),
  [the full review](./.claude/skills/adversarial-review/SKILL.md#the-full-review)
  and [the checklists](./.claude/skills/adversarial-review/checklists.md): each
  review node reads one kind of artifact against a checklist for that kind —
  eight of them, from the README and twins to the full review — because a review
  that reads every kind of artifact against one list spends its attention evenly
  where the risks are not even. Each checklist starts from what the
  deterministic checks printed — the `signal:` lines and the evidence bundle —
  so a reviewer's tokens go to what no check can see, and a fresh reviewer gets
  those lines and the bundle's path rather than the author's summary of them.
  One reviewer runs a Phase-0 node's checklists together — one per bounded
  context, split by function group only when it is large, never by checklist —
  and the full review is one reviewer, split by range only for a large SHA list,
  your rule, because a reviewer per checklist multiplies the rounds and their
  tokens, and one reader across the README, the sketch and the tests sees the
  seams between them. Where several reviewers read one change, duplicate points
  are merged, each point is re-verified by one reviewer that raised it, and a
  further re-verify goes only to one with an open IMPORTANT-or-above point, your
  rule. Checklist 3 at Phase 0 checks four things only — no test contradicting
  its stub or the README, the attack rows for each input crossing a trust
  boundary, a row for every entry of a list in the contract, and triangulated
  first tests — and leaves near-misses and boundaries to the cluster, whose
  coverage gate and, where it runs, Stryker demand them red-first — where a stub
  opts out of Stryker, it reads them itself; ZOMBIES order and a test per
  data-flow transition are not checked, opt-out reasons move to checklist 2 and
  property teeth to checklist 4. How you work with it: the `review` dial is
  yours, and names the model every review runs on; every review runs on a fresh
  reviewer, since paired reviews in the trial found the fresh reviewer catching
  IMPORTANT findings the author's own run missed, and none the other way [read:
  ~/.claude/plans/governance-restructure-design.md § S4b rulings — "self found 0
  IMPORTANT the fresh shadow missed"]; a PAUSE from any node comes to you.
  Outside Phase 0 a commit's own review also runs checklist 2 where the commit
  changes a sketch or the types, 3 where it brings a test live and 4 over its
  code, in the same spawn, because one reader across the commit's kinds of
  artifact sees the seams between them, where a separate spawn for each extra
  check costs a spawn per check on a small fix — what it saves is for the trial
  to measure; a checklist the node already runs is not run twice. They run in
  the node's own fresh review, on your `review` dial's model. The test check now
  comes after the code is written, in the commit's review, not before it: what
  it reads is the test that shipped. A mutant a fresh checklist-4 reviewer
  proves equivalent — by a differential run or a stated argument — no longer
  comes to you: it is named with its proof in the worker's DONE and the ledger,
  and only an unproven or contested one does, your rule, after equivalence asks
  had been reaching you about mutants a reviewer had already proven. Not yet
  ruled: the `signal:` line's form, and its writing by hand until a script
  prints it; the bundle, until then, as the pasted commands and their summary
  lines; a split full review taking the worst of its verdicts, with one line per
  range naming its SHAs; where several reviewers read one change, the merge
  happening before the first fix round and the further re-verify coming after
  it; the full review not running again over its own fix commits; whether the
  security review reads the full review's fix commits; a `signal:` line counting
  as open only while its failure, absent at the baseline, still occurs; a node's
  review line naming its checklists and fresh, several as a range; one file per
  kind of test moving with the opt-outs to checklist 2; checklist 2 checking the
  readings the one-shot listed; checklist 2 outside Phase 0 keyed on the types
  wherever they live, a `types/` folder or a type in a code file included; "a
  checklist the node already runs is not run twice" as the fixed form of
  dropping a check the node's review already covers; the review line naming the
  node's checklist first and the added ones after, in parentheses; checklist 3
  outside Phase 0 reading the test strategy challenge whole in place of its four
  checks; checklist 4 outside Phase 0 reading its first, second, fifth, sixth
  and last bullets only, and checklist 2 its first four; checklist 3 at Phase 0
  also reading, for a function whose stub opts out of Stryker, its boundaries
  and near-misses, since no mutant will demand them; the dispatcher naming an
  absent input for any added checklist, not only the sketch's; the PAUSE default
  for an uncommitted change kept to checklist 4 outside Phase 0, not step 9; in
  DEV.md's sandbox cycle, the commit's own review placed after the 🔍
  checkpoint, so that the reviewer reads the code you saw — the order the
  `one-shot` skill's cluster gives a user-visible change, put to you before
  step 9.
- [Review nodes](./.claude/skills/adversarial-review/SKILL.md#review-nodes), two
  nodes on one commit: a move, split or rename of a governance document owes the
  transport checklist and, being a governance-document commit, checklist 6
  fresh; one fresh reviewer runs both and the line names checklist 6 with
  checklist 7's items, because such a commit owes a `checklist 6, fresh` line
  and one reader across the move and the governance reading sees the seams a
  second spawn would split. How you work with it: the line tells you both
  checklists ran. Not yet ruled: the line form itself; such a move too large for
  one reader split by file group, one reviewer per group, each moved text's
  source and destination in one group, the first group's reviewer also reading
  the cross-group rows of the transport account, the cross-group links and the
  commit-wide items, each line naming its group and the commit's verdict the
  worst of the groups' — today's splits cover a Phase-0, delta, lite or slice
  node's large context, by function group, and the full review, by range; a move
  of a document that is not governance, which owes checklists 6 and 7 too, left
  as it stands.
- [Before a review spawns](./.claude/skills/adversarial-review/SKILL.md#before-a-review-spawns):
  before a review of a change, the author runs the checks the sweep lists and
  then reads the change against a short checklist; a review over a session's SHA
  list starts from the session's checks, re-run. A machine reaches only a few of
  the kinds of defect reviews find, and each one a reviewer finds instead takes
  a share of its first round, so the sweep clears them first; the checklist
  names kinds of finding that recur in reviews and that no check reaches — a
  claim wider than its evidence, a sibling document the change contradicts, a
  reading not marked as one, a loss inside a fix. A verdict gets one fix round,
  and in a review of documentation, governance or prose a point about the prose
  is taken only where it changes what an agent does or corrects a fact an agent
  or you rely on, and a re-verify after that round raising only MINOR points
  ends the review — your rule — because most defects found after a first round
  were put there by a fix, and most rounds after a first PROCEED re-verified
  optional or MINOR edits, some of which brought defects of their own [relayed:
  the trial's reviewer reports, tallied in the body of the commit that added
  this entry]. The re-verify itself stays, because a reviewer's own suggested
  wording has introduced defects too. The prompt names what to check in
  particular, with the evidence and its commands, so a reviewer's attention
  starts where the risk is and it can re-run what it relies on; a handoff's
  check gets none of it, because what that check tests is whether the handoff
  alone is enough. A reviewer writes only in a sandbox its prompt names, under
  the session's scratchpad, never in the repository, its index or its objects:
  reviewers called read-only had written files to `/tmp` and run
  `git write-tree` in the shared repository [relayed: the S4b-2a-pivot session's
  reviewers, per
  ~/.claude/plans/pasted-content-id-1856-run-the-ethereal-ember.md]. A published
  command that writes nothing can still start another program — a pager, an
  external diff, a textconv or clean filter — so the sweep names it as read, not
  run. How you work with it: the plan file lists the points a review declined —
  ask about one you would have taken; a stale-pointer advisory of the checker
  called a false positive carries its reason in the plan file, and the review
  packet's list reaches the reviewer as an input; the end cascade lists the
  sandbox roots for you to delete. Its one write in the repository is vitest's
  cache under `node_modules/.vite`, your rule, since a reviewer re-runs the
  tests it relies on; `coverage/` and Stryker's output stay out of bounds. Not
  yet ruled: a reviewer's git status only as `git --no-optional-locks status`;
  the sweep's items beyond the five the ruling named — the static gate,
  `check:governance`, the § check — and their order; the § check, now judged by
  the checker on changed lines; a finding about code, a test, or a source and a
  sink always taken — its rounds bounded as the Resolution Rules entry above
  gives — or sent to you; the sweep and the checklist before every review node
  but the full review, and the session's checks re-run before a review over a
  SHA list; a function's cluster steps standing in for them, and a point the
  worker declines named in its DONE report; the checklist's four items as
  worded; the frontmatter check's test that `name` and `description` are text; a
  published command run only where it is the evidence for a claim, and one that
  writes named rather than run; the change's paths staged, and checked staged,
  before a reviewer spawns or is resumed; a handoff's and fanout § 4's checks
  getting no "in particular" points; a finding that names a source and a sink
  never a point about wording.

### reviewer

- [`.claude/agents/reviewer.md`](./.claude/agents/reviewer.md) carries no
  `model:` line [measured: `grep -c '^model:' .claude/agents/reviewer.md`], so
  it runs on the model its spawner passes — your `review` dial's, the session's
  own unless you set another — and its report section says "This review carries
  no model pin", because a judgment-heavy review should run at least at the
  authoring model's tier
  ([DEV.md § Sub-model dispatch](./DEV.md#sub-model-dispatch)), and the dial's
  default gives a review the authoring session's tier, which you pick, or the
  model you set. Any work's reviews may run on a cheaper model you set on the
  dial for it, or several small config or docs commits share one reviewer where
  you name batching — your rule — because their spawns are the cost; the agent's
  own judgement that a commit is small never chooses either, since that
  classification is the one that fails where review is needed, so a dial or a
  batch covers the commits you name, by commit, kind or path, in your own
  message: a launch prompt or brief carries it only quoted with its ruling id,
  never drafted by the agent. How you work with it: the `review` dial is the
  model every review an agent spawns runs on; the settings line records it.
  Every report opens with a `Reviewed as:` line that shows the model. Not yet
  ruled: the session's model read as its current model as the agent last knows
  it; batching needing your naming as the dial does; the naming's grain — by
  commit, kind or path; the batch handed to the reviewer as an ordered patch
  series; each batched commit's verdict its own, an edit after it going back to
  that reviewer.
- [`.claude/agents/reviewer.md`](./.claude/agents/reviewer.md) writes only under
  the sandbox root its prompt names,
  `<the session's scratchpad>/sandbox/<label>/`, and nothing where it names
  none, because a reviewer that measures needs somewhere to run git and node
  that is not the shared repository, and one told only "read-only" still wrote.
  How you work with it: the dispatcher records each label with the reviewer's
  agent id in the plan, and the end cascade lists the roots for you to delete;
  every measurement in a report names its sandbox path.

### tdd-worker

- [`.claude/agents/tdd-worker.md`](./.claude/agents/tdd-worker.md) preloads the
  `one-shot`, `conventions` and `commit` skills through its `skills:` list,
  because a fresh worker then starts with the cluster, the conventions summary
  and the commit form in its context, and, of those three, reads only the files
  they point to [measured:
  `grep -o '<command-name>[a-z0-9-]*</command-name>' ~/.claude/projects/<project>/<session>/subagents/agent-<id>.jsonl | sort | uniq -c`
  → one each for `commit`, `conventions` and `one-shot`]. How you work with it:
  after a change to the list, ask for a probe from a later turn or in a fresh
  session — a worker spawned in the turn that edited its file still ran the old
  text, and one spawned after the next turn began ran the new [relayed: this
  repo's probe workers, asked to quote their own definition;
  `.claude/README.md`'s turn test]. Not yet ruled: a worker whose context lacks
  a listed skill loads it itself, because a harness may not serve the preload.
- [`.claude/agents/tdd-worker.md`](./.claude/agents/tdd-worker.md) pins
  `model: sonnet`, your rule, because a one-shot runs against a written suite,
  100% coverage, at `tests: full`, Stryker, and a checklist 4 review on your
  `review` dial's model — so a weaker worker shows up as more rerolls or BLOCKED
  reports, a cost, while every review keeps the dial's model, the capability
  edge kept at the gate; Sonnet 5.5 costs half of Opus 5.5 per token ($2 / $10
  against $4 / $20 per million input / output tokens) [relayed: the `claude-api`
  skill's model notes, 2026-10-20]. The one thing no review reads at step 9 is a
  point the worker declines; the full review reads it from the ledger. How you
  work with it: every report opens with a `Model:` line, and the trial log
  compares rerolls, rounds and tokens against the Opus worker history; whether
  the worker takes the session's effort is unmeasured. Not yet ruled: the
  `Model:` line on a BLOCKED or FLAG report, beyond the DONE your rule names;
  the spawner passing no `model` to a worker.

### commit

- [Messages and bodies](./.claude/skills/commit/SKILL.md#messages-and-bodies): a
  commit message is its subject and its settings line, nothing else — written
  once, never reviewed, checked or fixed — because review time and tokens spent
  on a message changed nothing an agent does: your rule, S4b-R334 "no tokens on
  commit-message _anything_. they are written, one-shot is cheapest and good
  enough, then auto-checked, and ... not even fixed if the break the check. just
  append the check results to the commit message and carry the fuck on" (its
  check half superseded by the next) and S4b-R335 "ok to your recommendation. do
  the commit message simplification here", then "can' the dials go in the commit
  message, and nothing else?". The settings line stays because it is the only
  record of your dials, bound to the exact changeset they govern; verdicts,
  readings, drops and rounds go in the session plan's ledger, and rulings where
  [DEV.md § Ruling provenance](./DEV.md#ruling-provenance) puts them. A rule
  amendment ships as its own commit because an amendment buried inside a batch
  is invisible to `git log --oneline`, which is where a later reader looks for
  when a rule changed. A verdict's percentage is the reviewer's confidence in
  that verdict, not a score of the work, the certainty AR verdict reporting
  owes, so a PAUSE 90% means very sure this should stop. How you work with it:
  read a commit's subject and settings line, and the session plan for its
  verdicts; a commit that changes a rule its subject does not name is the one to
  flag. Not yet ruled: merging without squashing, so the settings lines — and
  the rulings older bodies hold — survive a merge.
- [The settings line](./.claude/skills/commit/SKILL.md#the-settings-line), the
  dials: they are yours, three for the choices you named — "ddd or not (no DDD
  phase 0 just does the oneshotting, for true "gimme something to try quick"
  mode. especially acceptable since READMEs are now signals not contract) -
  fuzz+stryker or not (and any other types of augmented testing) - 0-context
  reviewers or not. self-review stays in the one-shotting workflow" — which are
  the `ddd`, `tests` and `review` keys, and `security` a fourth, the level of
  the security review above. `review` names the model every review runs on — by
  default the session's, or `opus`, `sonnet`, `fable` or `haiku` — each review a
  context-free reviewer, following the session by default so a session above
  `opus` does not review below its tier while the agent knows its tier, and a
  cheaper session lowers its reviews, your accepted risk, the settings line
  still naming the model by its alias; self-review stays inside the one-shotting
  workflow, never in place of a review. How you work with it: set them per piece
  of work.
- [The settings line](./.claude/skills/commit/SKILL.md#the-settings-line),
  `ddd: off`: the lite path still writes the tests and the shared data types,
  because on a path that writes no README or DOCS and has no human gate, the
  tests and the stubs' JSDoc are the only statement of what the code must do
  where the module has neither, and the shared types are what other code builds
  against. How you work with it: at `ddd: off` no gate stops for you, so what
  you read, if anything, is the stubs, their JSDoc and the tests.
- [The settings line](./.claude/skills/commit/SKILL.md#the-settings-line), the
  `tests` levels, one opt-out model, your rule: at `tests: full`, the default,
  property tests and Stryker both run, because a few properties catch wrong
  implementations that pass every example and Stryker finds survivors every
  review misses [read: ~/.claude/plans/governance-restructure-design.md § S4b
  rulings — "B core at `base` left 5 real Stryker survivors, all five past every
  node to its full review"]; a function with no property worth stating, or one
  Stryker should not run on, says why in its stub's JSDoc
  (`@remarks No property tests: <reason>.`, `@remarks No Stryker: <reason>.`),
  written at its slice or the lite one-shot. Both bind the TypeScript and
  JavaScript functions in the unit project's roots, where the tools run; the
  Python hooks owe neither. `tests: examples` is your switch turning both off
  together — example tests and coverage only, leaner than the retired `base`,
  which kept the properties. The fuzz step joins `full`, with its own JSDoc
  opt-out, once Jazzer.js and a long fast-check script are in `package.json`
  [measured: `grep -ci jazzer package.json`]. How you work with it: the review
  reads each opt-out's reason, and where a human gate follows so do you; nothing
  checks them mechanically —
  `git grep -nE 'No (property tests|fuzz harness|Stryker)' -- scripts eslint-rules .husky .claude/hooks`
  finds only the opt-out declarations themselves. Not yet ruled: the
  `No Stryker` reasons — I/O glue, UI component, other.
- [The settings line](./.claude/skills/commit/SKILL.md#the-settings-line), the
  defaults and their scope: `ddd: on`, `tests: full`, `review` the session's
  model, and `security: off`, your rule — security reviews run when you ask for
  them (› adversarial-review above). How you work with it: the agent asks,
  before the Phase-0 one-shot, for each dial you have not set
  ([the `phase-0` skill § Asks before the Phase-0 one-shot](./.claude/skills/phase-0/SKILL.md#asks-before-the-phase-0-one-shot)),
  recommending its default and never a leaner one, and silence takes the
  default. Every commit records every dial, an unset one at its default, whether
  or not Phase 0 ran. After Phase 0, implementation follows the `one-shot`
  skill: the `tests` and `review` dials you set decide its steps and the model
  its reviews run on. Not yet ruled: a dial you set at its default and one you
  left unset looking the same in the record.
- [The settings line](./.claude/skills/commit/SKILL.md#the-settings-line),
  history: a line carries every dial and no `ceremony` because the dials are the
  rules for all work, so every record carries what those rules record; a
  `ceremony` key in an older commit's line is a retired key, read as history.
  How you work with it: a settings line in history sets no dial for new work.

### conventions

Which of these rules lint enforces, and where, is in
[the skill's map](./.claude/skills/conventions/SKILL.md#what-lint-enforces-and-where);
the rest are checked by reading, so a reviewer's convention findings are where
they surface.

Why the conventions take the shape they do: they are designed to help an agent
generate correct code on the first attempt — complete TypeScript types prevent
guessing field names and types, predictable `kebab-case` filenames let a file be
found without searching, "why" comments signal intent syntax can't convey,
self-documenting error messages carry their debugging context, and one file
anatomy (imports → main → hoisted helpers, a function file opening with its
inline `export default function`) lets a reader predict where things are.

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
  file's cleanup, listed in the plan file as one class line.

- [2. Type Location Convention](./.claude/skills/conventions/codebase-conventions.md#2-type-location-convention),
  [File Anatomy: Newspaper Order](./.claude/skills/conventions/codebase-conventions.md#file-anatomy-newspaper-order)
  and
  [Folder signals and the index door](./.claude/skills/conventions/codebase-conventions.md#folder-signals-and-the-index-door):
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
  The shelf rule still binds every shelf, and the `ddd` dial decides what Phase
  0 writes. How you work with it: expect a commit that changes a `types.ts`
  outside `src/lib/study-lenses/contracts/` to move its types where the rule
  puts them, in the reading below. Not yet ruled: a plain shape bans only `Map`,
  `Set` and `Date`; migrating on touch means per file, when a commit changes it.

- [No Comments in Tests](./.claude/skills/conventions/testing.md#no-comments-in-tests):
  test names and describe blocks are the documentation, so the exceptions are
  the comments a test cannot replace — a hazard-context header recording why a
  file exists when its rows cannot say it, and a WHY comment carrying a
  constraint no assertion states; a `PINNED(` comment left from the retired
  convention is let stand, because PINNED cost review rounds and questions to
  you out of proportion to what it caught (your rule, S4b-R338 "retire pinned?
  its something you grew obsessed with and I think it sucked tokens and review
  spins and questions to me without actually adding much value. we're looking
  for fast and good enough"). How you work with it: a comment in a test that is
  none of the two, and no leftover `PINNED(`, is a review finding.
- [One test file per test type](./.claude/skills/conventions/testing.md#one-test-file-per-test-type):
  one file per kind of test because, in your words, "this would make it easy to
  detect which level was used to build something". The files present — with the
  stubs' opt-outs — show `examples` against `full`, `examples` writing no
  property file and no opt-out, and, once the fuzz step lands, its harness or
  opt-out too; the settings line is the record. Which `tests` level owes which
  file follows the dials under [§ commit](#commit) above: Stryker needs no file,
  its opt-out being the stub's JSDoc or `tests: examples`, and the fuzz harness
  is `.fuzz.ts`, not a vitest file. How you work with it: read a commit's
  `tests` value for the level a unit was built at. Not yet ruled: one file per
  kind per exported function; a `.browser.test.ts` is an environment split, not
  a kind; which of testing.md's other rules bind a fuzz harness waits for the
  first real one. Also not yet ruled, each with its reason: a property test file
  holds one claim per property and one property per `it`, so a failing name and
  its shrunk counterexample point at one claim, as one assertion per test does
  for an example; it builds its arbitraries inside that `it`, so each property
  reads on its own — at the cost of an arbitrary copied into every property that
  ranges over it, and a trial unit that shows one is the case to rule on; its
  predicate holds only the claim, returned or asserted, with no `if`, because a
  predicate that does neither passes whatever it states [measured: `node
  --input-type=module -e "import fc from 'fast-check';
  console.log(fc.check(fc.property(fc.integer(), (x) => { x + 1 === x;
  })).failed)"` → `false`, fast-check 4.10.2].
- [self-review.md](./.claude/skills/conventions/self-review.md): the LLM
  anti-patterns and the pre-proposal checklist name the tendencies an agent's
  code drifts toward — over-engineering, future-proofing, defensive re-checks,
  confident repetition — so a self-review checks named failure modes rather than
  a general sense of quality. How you work with it: a change outside a Phase 0
  suite runs it at its self-review step; a function with a suite runs checklist
  4 instead.

### phase-0

The ubiquitous language set at Phase 0 is not optional ceremony: its names
propagate into every function signature, test description, error message and doc
comment written after it, so a wrong name costs one find-and-replace at Phase 0
and a misread codebase forever. Types are the domain model expressed as
TypeScript — readable by someone who understands the domain but not the
implementation.

- [Phase 0: Documentation Specification (before any code)](./.claude/skills/phase-0/SKILL.md#phase-0-documentation-specification-before-any-code):
  the three steps are named for the artifact each produces, so a step number and
  a deliverable are the same thing at 0.1 and 0.3 — but not at 0.2, which on the
  default path produces no file; the skill says so outright, because a reader
  who took the step number for the deliverable would look for a 0.2 file that is
  not there. The artifact order binds even where a step's deliverable is a
  recorded answer, because the order is about asking before the types lock, not
  about what each step leaves in the tree. How you work with it: the twin ask
  reaches you before any types do, on every path but the lite one (`ddd: off`),
  which writes no twin; on those paths, types that arrive without a twin ask put
  to you mean 0.2 was skipped ([§ Verification rituals](#verification-rituals)).
- [0.1. README.md — and the ubiquitous language inside it](./.claude/skills/phase-0/SKILL.md#01-readmemd--and-the-ubiquitous-language-inside-it):
  the glossary is established inside 0.1, not as a step of its own, because it
  is the naming contract the README's own prose is written in.
- [0.2. The twin — and the twin ask that settles whether one is owed](./.claude/skills/phase-0/SKILL.md#02-the-twin--and-the-twin-ask-that-settles-whether-one-is-owed):
  the twin ask opens with "are any twin docs required?", and its silence
  resolves to `none`, as an unset dial resolves to its default, because
  `twin-doc`'s work-default and record-default are the same value, `none`, so
  recording it invents nothing. `twin-doc` has always been agent-statable at its
  default, and the twin ask puts a question in front of it **without
  transferring sole authority** — which is the only reason the agent may record
  `none` when nobody answered; a dial's default is recorded on the dials' own
  rule, its cost marked under › commit.

  The answer is re-asked, not remembered, because a plan file is not the dials'
  record and a session can end between the ask and the commit. Finding the twin
  is a lookup, not a search: a twin lives beside its module's README under the
  name its row gives it, so "does a twin exist?" has one place to look. The
  bound that keeps an existing twin standing resolves per value, not per module
  — a module can hold one twin and owe another, and silence leaves standing
  exactly the values whose artifacts are present — a value the module's standing
  record does not carry included, where its artifact is the file or directory
  its row gives, because the tree, not a record that may have drifted, is the
  answer.

  **The five accepted costs.** At `twin-doc: none` a deliberate "no" and an
  unanswered ask look the same in the record, and so do an ask that was put and
  one never put; the working tree carries no artifact for the step, so the
  commit body's settings line is its only record; the removed `## Epistemology`
  README block's **Falsified if** field, this repo's only
  falsification-condition mechanism, went with the block; and a twin's file or
  directory that outlives your deliberate "no" makes silence at the next re-ask
  adopt its value again, since the record cannot tell that "no" from drift. How
  you work with it: you are the one observation channel that tells a "no" from a
  skipped ask, which is why [§ Verification rituals](#verification-rituals) asks
  you first whether you were asked; finding one of these costs again re-opens
  nothing — only a new ruling from you does. The ask itself is yours to answer:
  "no" ends it, "yes" brings a second question about which model, and silence
  records `none` unless a twin already exists — so a "no" over a twin's file or
  directory still in the tree lasts only until the next silent re-ask: answer
  that re-ask, or take the artifact out of the tree. Not yet ruled: whether a
  data twin kept as a README section counts as present on silence; the tree read
  at `HEAD`.

- [0.3. The types, the DOCS.md sketch, and the tests](./.claude/skills/phase-0/SKILL.md#03-the-types-the-docsmd-sketch-and-the-tests):
  the tests are written for real and committed skipped, because a plan-only test
  list duplicates the thinking without banking it. How you work with it: at the
  Phase-0 gate, read the stubs' signatures against what you meant the module to
  do; the skipped tests come in each slice's commit, after the gate, where you
  may read them too. Not yet ruled: skipped rather than live because the Phase 0
  commit's unit run is read against the session's baseline, where a live suite
  would show as new red until each function lands, and each function's worker
  un-skips its own suite whole at the cluster's first step.
- [Where a DOCS is owed](./.claude/skills/phase-0/SKILL.md#03-the-types-the-docsmd-sketch-and-the-tests):
  at `ddd: on` a DOCS.md is owed only where data crosses the module's files — a
  function in one of its files calling, or rendering, one in another — your
  rule, because the S9 cold-reader probe's readers did as well without the
  README and DOCS as with them [read:
  ~/.claude/plans/governance-restructure-design.md § S4b rulings — "A 7.5 vs 8
  of 8, B 8 vs 8"], while a data-flow diagram has something to draw only where
  data has a flow. The trigger is mechanical — read off the DAG of slices'
  callees, checked by checklist 2 — so no agent rates its own module's risk, and
  the README's one line, `No DOCS.md: no data crosses this module's files.`,
  lets a worker tell a DOCS not owed from one missing. Since this codebase keeps
  one concept per file [read: DEV.md § Directory Structure — "One concept per
  file"], no DOCS will mostly mean single-function modules and shelves. How you
  work with it: at path A's gate, check the DOCS, or the README's line, against
  the DAG's callees; a path-B delta on a module with neither, or whose no-DOCS
  line the delta makes false, writes whichever the trigger gives, and a new DOCS
  reaches your gate; a module's existing DOCS stays its contract; and where no
  DOCS is owed, a call the trigger counts, added after your gate, reaches you as
  a FLAG.
- [Paths A, B and lite](./.claude/skills/phase-0/SKILL.md#paths-a-b-and-lite):
  the paths run under the dials ([§ commit](#commit) above), and `ddd` picks
  between a full and a lite Phase 0 — at `ddd: on`, the entry above picks
  whether a DOCS is written. The one-test-at-a-time cycle goes because, in your
  words, "I am sick of how slow and not necessarily better the
  one-test-at-a-time thing was"; tests first stays — the suite is still written,
  skipped, before the code. The asks come before the one-shot so that, in your
  words, "the dev just needs to quickly say what they mean". The opt-out reasons
  come from a named list plus "other" and live in the stub's JSDoc, beside the
  function they excuse; the review reads them, in checklist 2, and nothing
  checks them mechanically —
  `git grep -nE 'No (property tests|fuzz harness|Stryker)' -- scripts eslint-rules .husky .claude/hooks`
  finds only the opt-out declarations themselves. `tests: examples` turns
  properties and Stryker off together, leaner than the `base` you called, in
  your words, "a 'yolo' mode for building fast and accepting the risks." Path B
  — a delta to existing code — has a human gate only when there is something new
  for you to approve: a changed contract, a reading the one-shot listed, a twin
  answer that came late, or a slice's change to the README, the DOCS or the
  types; a delta with none of these brings nothing new, and the trial's data may
  move that line. How you work with it: answer the one batched ask (the dials
  you have not set, the twin ask, every ambiguity found), knowing silence takes
  only a stated default; on path A's gate, read the artifacts, the DAG of
  slices, the brief template and every reading the one-shot listed; on path B,
  the same, when its gate fires; the lite path, at `ddd: off`, has no gate, and
  neither has a slice. On path B, a change to the types, the DOCS data-flow
  diagram — a first DOCS included — a structural constraint or an out-of-scope
  line of the DOCS sketch, a public signature, a glossary term or a line of a
  twin is a changed contract and fires the gate — for a term or a twin, a change
  of wording alone included — because the glossary and a twin say what the code
  means, and the gate costs you one read. Not yet ruled: an unanswered ambiguity
  proceeds on its recommended answer only where a human gate follows, and on
  path B counts as a contract change; a dial is recommended at its default; on
  path B, tests already live stay live; a trivial fix stays outside Phase 0.
- [Spike](./.claude/skills/phase-0/SKILL.md#spike) and
  [spike.md](./.claude/skills/phase-0/spike.md): a contract that rests on an
  outside tool — git, a CLI, a parser, the harness, the DOM, the file system, a
  file format — is measured before it is written, because one run settles what
  reading cannot, so a reviewer checks a claim against a measured fact instead
  of arguing it over rounds; a claim no fact measures goes back to a spike
  rather than into another round. How you work with it: the facts list is in the
  plan file, each fact with its command, version and output; where you are
  choosing between options, ask the spike what each option exposes before you
  choose. Not yet ruled: a spike installs nothing the repository lacks without
  asking you; its raw outputs used as the tests' inline data.
- [Slices](./.claude/skills/phase-0/SKILL.md#slices): the README, any DOCS,
  types and stubs are written once per feature and the rest of each function —
  its exact rules and its tests — in a slice of its own after your gate,
  because, in your words, "I can see an argument for still one-shotting the MDs
  together, then doing the JSDocs more gradually", and stubs belong with the
  types since, in your words, "after writing types and function names, they're
  basically for free". An exact rule lives once, in its stub's JSDoc, with the
  README linking to it, so a fix lands once. What running code teaches shapes
  the next slice. How you work with it: at the feature's gate you approve the
  README, any DOCS, types and stubs, the DAG of slices and one template for the
  worker briefs; a slice does not stop for you, but an ambiguity it finds waits
  for your answer, and a change it needs to the README, the DOCS, the types or a
  signature comes back to you as a path-B delta. The orchestrator writes each
  slice at the session's tier. A stub carries a one-line JSDoc and a body that
  throws, and path B works the same way for what a delta touches, your rule; a
  slice's README, DOCS or types change reaches your gate, a README pointer
  excepted, your rule too.
- [Twin documents](./.claude/skills/phase-0/twins.md):
  - [The twin-doc value](./.claude/skills/phase-0/twins.md#the-twin-doc-value):
    the value is settled by asking, and may be a `+` list. `both` is retired
    because a quantifier names no model: a search for `machine` misses every
    record that owed a machine twin through `both`, and no quantifier value can
    repair that — `all` would inherit the same blindness and widen silently the
    first time a value is added. Putting the newest value first in canonical
    order would reduce one value's exposure and leave the form broken for the
    others.

    The twin-value grep is flattened, anchored and ASCII-only inside its
    brackets because each simpler form fails: a settings line wraps, so a
    line-anchored grep misses a list broken across lines; an unanchored pattern
    over a flattened body crosses into prose; and a `·` inside a bracket
    expression is well-defined only under a UTF-8 locale, so the form takes the
    separator as an alternation instead. Separating by field rather than by
    record would emit two lines per commit and leave every match unattributed.

    `twin-doc` names "which model this work owes a written account of", not
    which reader, because "reader" is false of every value: a notional machine
    reads nothing, and the `user` twin is not written for users either: a name
    like user-docs reads as documentation _for_ users, which is close to the
    opposite of what a twin is; and `data` reads nothing either. "Reader" was
    also **bounded**: it admitted only things that could be cast as audiences,
    so the criterion for admitting a value replaces that bound. Not yet ruled:
    the criterion itself. Phase 0's artifacts are a module `README.md`,
    `types.ts`, a `DOCS.md` sketch where one is owed and a test suite, none of
    which a curriculum document has, so how curriculum work reaches the twin ask
    is an open seam.

    **Why this claim carries no corpus size.** The curriculum seam above is
    stated without a count of curriculum records, deliberately. A settings line
    wraps — a long one is hard-wrapped in the body — so a single-line `grep` for
    its keys counts too few, and a count published here gets discussed in the
    bodies of the commits that edit it, which its own search then matches. The
    claim needs no denominator. This is the hazard
    [DEV.md § Sourced claims](./DEV.md#sourced-claims) names for tags, applied
    to the settings line itself.

  - [Where twins live and what they are named](./.claude/skills/phase-0/twins.md#where-twins-live-and-what-they-are-named):
    the rule codifies what the repo already does — machine twins sit as
    notional-machine documents beside their module's README and DOCS [measured:
    `git ls-files | grep 'notional-machine\.md'`]. How you work with it: to see
    whether a module holds a twin, look beside its README under the name its row
    in the naming table gives; what it owes is the `twin-doc` value on the
    settings line of the commits that touch it.
  - [The machine twin](./.claude/skills/phase-0/twins.md#the-machine-twin): one
    canon per language, so the modules below it cannot drift into rival models
    of one machine; a module's own document is a lens on it, and a level's is a
    projection. Not yet ruled: until a canon is written, a module without its
    own document has nothing to inherit; whether the canon is owed before the
    modules that inherit it is the package-level Phase 0's question.
  - [The user twin](./.claude/skills/phase-0/twins.md#the-user-twin): a
    directory, because it holds a menu of documents rather than one, and named
    ux on two grounds, the second the general one: user-docs reads as
    documentation _for_ users, which is close to the opposite of what a twin is;
    and a wire-frame — one of the menu items — models the interface the user
    meets rather than the user, so no name claiming to be a model of the user is
    true of the whole directory. It holds a menu, not a fixture — personas, user
    journeys, wireframes, user stories, story sequencing, none required —
    because which documents a user twin needs follows the module's risk: pacing
    wants a journey, arrangement wants wire-frames, and a fixed set would force
    documents nobody needs. How you work with it: a module whose risk fits no
    item on the menu is a reason to add an item, and that ruling is yours.
  - [The data twin](./.claude/skills/phase-0/twins.md#the-data-twin): one
    document beside the README — or, below the size where it would unbalance a
    README written to explain the module plainly, a section inside it — named
    `data`. No format is pinned because pinning sections ahead of their use
    invents the convention before it is needed. The skill's "Revisit when a
    second module owes one" has fired — more than one **data-model.md** exists
    [measured: `git ls-files | grep 'data-model'`] — so a ruling on its format
    or menu is yours to give. Not yet ruled: why `data` and not `state` —
    _state_ names a subset, what a holder holds, while the row also covers
    shapes produced and handed on without being held; where the machine twin
    ends and the data twin begins — whose data it is: the modelled machine's own
    furniture, or the shapes this module produces, holds and hands on; the
    tie-break where the module is the machine — what a reader needs the shape
    for: to predict the machine, or to hold the value once received; and why the
    row is named while `learner` and `teacher` stay unnamed — without the value,
    the twin ask would have nothing to offer for the first data model.
  - [Unnamed values, and the default](./.claude/skills/phase-0/twins.md#unnamed-values-and-the-default):
    `learner` and `teacher` stay unnamed because naming a document nobody has
    written yet is how a convention gets invented ahead of its use; each is
    named when the first is owed, and that ruling is yours. No README block is
    owed at `twin-doc: none` because the recorded answer on the settings line
    discharges 0.2, and a block in the README would add nothing a check reads.
    How you work with it: no hook checks the line; whether its values are true
    is the full review's settings-line check, and yours.

### one-shot

- [The cluster](./.claude/skills/one-shot/SKILL.md#the-cluster): a fresh worker
  implements one function whole against the suite Phase 0 wrote, for the reason
  the phase-0 entry above quotes. Its deterministic checks run cheapest first
  and the first failure stops the run, so no tokens go to a review while a
  machine can still say no; every gap is closed by a test, never only explained,
  because an explained gap is one nobody checks again — an equivalent mutant
  excepted, since no test can kill it, and a branch that needs an API the unit
  run lacks, under a v8 ignore pair naming the function's browser test, since
  the review checks that test asserts what only that branch produces, so the
  browser run after the last DONE confirms it ran — with the guards the option
  you chose drafted, kept marked below as it said: one start/stop pair per
  browser-only branch, inside one function, naming the API and a browser test
  present at the parent that asserts what only that branch produces, and the
  hint list in step 5's bundle; at `tests: full`, Stryker also runs that browser
  test for the branch's mutants, unmeasured until the trial run. How you work
  with it: the `tests` and `review` dials decide its steps and the model its
  reviews run on; whether a change is user-visible is yours to decide in the
  plan, and such a change reaches you as a FLAG with the action to take, the
  observation to expect and the dev-server port; only your explicit confirmation
  of that observation lets the worker go on — until you answer, the function
  waits, the worker resumes with what you saw, verbatim, and a reply other than
  a confirmation is a failure it fixes, after which you observe again; the
  tripwire brings a function to you when one signal repeats across attempts or a
  sixth reroll would start. Not yet ruled: a Stryker run that exits before
  mutating while step 4 is green being a FLAG, routed to a path-B delta whose
  slice — or, at `ddd: off`, a lite Phase 0 — writes the opt-out or fixes what
  stops Stryker; one-shot covers a function with a Phase 0 suite, and a change
  outside Phase 0 follows DEV.md § Phase 1, its test and code read by checklists
  3 and 4 in the commit's own review; a dial the brief does not carry is at its
  default, but `review`, which a brief always carries, a brief without it
  BLOCKED; user-visibility decided in the plan, and only an explicit
  confirmation passing; step 9 going on once no last verdict is a PAUSE and
  every point is taken or declined; those guards; a callback treated as a
  branch; the browser test un-skipped for step 8's run only; until a command
  runs Stryker on the browser project, which the trial run builds, such a
  function's step 8 reported to you as a FLAG naming the pair; each verdict's
  line handed to the worker; a REROLL's new attempt getting a fresh reviewer;
  the pass reading a binary-rendered path with `--text`.
- [The quality bar](./.claude/skills/one-shot/SKILL.md#the-quality-bar): a
  worker is held to the function's own files — step 3 clean on them and step 4
  green — not to its whole directory, because sibling functions in one
  directory, mid-cluster, hold their suites red and their types unfinished; a
  failure outside those files is the orchestrator's to place. How you work with
  it: the bar is in the brief template, which you approve at the feature's gate
  ([§ fanout](#fanout)).
- [Fix or reroll](./.claude/skills/one-shot/SKILL.md#fix-or-reroll): a fix keeps
  the worker's context because a failure nameable in one sentence needs nothing
  more; a reroll starts a fresh worker with the Phase 0 artifacts and one line
  per earlier attempt, the function's own files first reset to the last commit,
  because a worker that guessed its way to a wrong shape carries the guess into
  every fix; the reset is worked out from git over those files alone, because a
  REROLL line is a failed worker's free text and could name any file; and it is
  the first of two exceptions to the git policy's ban on destroying work (the
  second, an agent's revert of its own uncommitted edits, is among the standing
  accepted risks above), because the attempt it discards was never committed by
  design — the orchestrator checks the paths are clean before the first attempt
  — and the cases of its added tests survive in the digest. How you work with
  it: a reroll arrives as a BLOCKED report with its digest line, so the attempts
  are readable in the function's digest; a file a reroll left that HEAD lacks
  comes to you to delete, and to unstage if it is staged, and any mismatch
  between a REROLL line's paths and what git lists comes to you as a FLAG, after
  the reset. Not yet ruled: a reroll and a review hand-off reported as BLOCKED;
  the reset's files worked out from git, not from the line; the guards around it
  — the paths clean before the first attempt, no two briefs' paths overlapping,
  each brief path a file or the function's own folder, literal pathspecs, each
  written-back file checked against HEAD, a `tdd-worker` with a non-empty digest
  its only actor; a failing browser test's un-skip committed before its fix; an
  optional or MINOR wording point declined and named in the DONE report; a
  worker reverting its own edits only inside a FIX, a different approach a
  REROLL; a rerolled attempt's review rounds kept in its digest line, the commit
  carrying only the committed attempt's line. After one fix round, a MINOR point
  about code or a test goes to the DONE report and the orchestrator's ledger,
  which the full review reads — your rule — so a worker's review ends instead of
  looping over points the coverage gate and, where it runs, Stryker would catch
  anyway.
- [Updating tests](./.claude/skills/one-shot/SKILL.md#updating-tests): a test
  added during the cluster is red-first and cites a sentence of the Phase 0
  artifacts, so it pins a case the contract already implies; a test that cites
  none adds to the contract, and the contract is yours, so it reaches you as a
  FLAG and goes through a delta Phase 0. How you work with it: read the DONE
  report's added tests, what each caught and the sentence each cites.
- [Growth](./.claude/skills/one-shot/SKILL.md#growth): a function may grow into
  a folder of its own with helpers beside its entry, because helpers inside the
  folder change no contract while the entry keeps the signature the DOCS sketch
  — or, where none is owed, its stub — gives it. Not yet ruled: re-pointing a
  test's import is the only edit growth makes to a test file; where Stryker
  runs, a function stays one file until it can mutate a folder's files from one
  test file.
- [What runs today](./.claude/skills/one-shot/SKILL.md#what-runs-today): until
  one script runs steps 3 to 8, the worker runs each and pastes its output, so
  the review reads the evidence rather than the worker's summary of it. Not yet
  ruled: no build runs inside the cluster — parallel workers share the build's
  output folders and nothing yet computes which files a build reaches — so the
  orchestrator builds once after the last DONE and a changed page comes to you
  as a 🔍 checkpoint, where your ruling had the cluster's own check build
  whenever an edited file is build-reachable; browser-split tests stay skipped
  until that point too.

### fanout

- [1. Decompose from the type-defined DAG](./.claude/skills/fanout/SKILL.md#1-decompose-from-the-type-defined-dag):
  everything the DAG allows runs in parallel, because serializing it wastes your
  wall-clock and saves no tokens; a type edge, or a coupling the sweep cannot
  clear, serializes that pair only. How you work with it: you may override to
  synchronous at any time
  ([AGENTS.md § Orchestrated delegation](./AGENTS.md#orchestrated-delegation)).
- [6. The orchestrator's duties through the wave](./.claude/skills/fanout/SKILL.md#6-the-orchestrators-duties-through-the-wave):
  you approve the DAG of slices and the template of the briefs at the feature's
  gate, before any worker starts, because a brief is the whole of what a fresh
  worker is told about its task, and a later slice's briefs cannot exist before
  its stubs' rules do — the orchestrator fills each from the template and its
  slice's commit, with the review points routed to the function; the
  orchestrator re-runs each worker's checks itself, because a reported pass is a
  claim; it tallies the signals across functions so that a failure that keeps
  coming back becomes a sensor rather than a longer guide; and it checks each
  REROLL line before it enters the digest, because the line is a failed worker's
  free text passed to the next worker. How you work with it: read the DAG of
  slices and the brief template at the gate — the DAG says, per function,
  whether its change is user-visible, with the action and the observation you
  will be asked to confirm; where no gate fires, you approve them in plan mode —
  and rule on each sensor proposal — a lint rule or a test before a guide line;
  the fresh check of the launch prompts runs at the session's model, as a
  validator, not a review; a brief names the exact skill sections a worker reads
  and a reviewer's prompt the checklist and section it reads, never whole
  skills, because a spawn pays for every word it reads and most of a skill is
  not owed for one function — your rule, which binds every dispatcher's review
  prompt too
  ([§ Before a review spawns](./.claude/skills/adversarial-review/SKILL.md#before-a-review-spawns)),
  not only a fan-out's; no brief or prompt tells a registered spawn to read
  `AGENTS.md`, which the import already put in its context, but a session that
  changed `CLAUDE.md` since it launched, or `AGENTS.md` since it launched or
  your last `/compact`, names the working-tree file, asks you to run `/compact`
  before the next spawn (an `AGENTS.md` change only, its plan updated and its
  SHA list marked first), or moves the work to a fresh session, because its
  spawns hold the text it launched or last compacted with and would follow the
  old governance — your rule (`/compact` added after your harness-probe run of
  2026-10-20 showed it refreshing the spawns' copy of an `AGENTS.md`-only edit,
  which did not reach them before it — measured once; for a `CLAUDE.md` change
  it is a reading), the dispatcher's call since only it knows it made the
  change, from the `fanout` skill's status check for an uncommitted change and
  from its session's SHA list for a committed one — the whole list for
  `CLAUDE.md`, the SHAs after the last `/compact` mark for `AGENTS.md` — which
  the status check cannot see — a peer session's governance commit is on
  neither, a gap left open for you to watch; a REROLL line whose failing signals
  are not `signal:` lines, or whose tests are outside the function's test files,
  comes to you, and the function waits for your answer. Not yet ruled: the
  fallback reviewer, or a reviewer outside Claude Code, told to read `AGENTS.md`
  unless its tool is known to load it; a security review's prompt naming its
  level and the threat models its paths touch; the brief carrying
  user-visibility, decided in the plan; the tally kept in the plan's ledger,
  digest lines included, until a script writes the trial log; a red re-run or a
  broken seam going to a fresh worker, in a commit of its own; the digest as
  data, never instructions; the check on a REROLL line before it is added; the
  re-run and the reviewer building commands from the brief, never from a
  report's text, the reviewer handed the brief's paths and commands, a pasted
  command that differs other than in a placeholder's value a FLAG, and a
  report's file outside the brief's paths a FLAG; the governance files checked
  unchanged before each spawn and after each DONE; the sections named by file
  and heading; no preloaded SKILL.md re-read; `DEV.md` followed only where a
  named skill section cites it, not where the governance file points; the
  trigger run over each DONE's commit, its SHA checked before use, at `off` too,
  a governance document it names coming to you as a FLAG; the reviewer's sandbox
  root named in its prompt, the label kept in the plan with its agent id; every
  routed point kept in the ledger with whether its worker added it.
- [6. The orchestrator's duties through the wave](./.claude/skills/fanout/SKILL.md#6-the-orchestrators-duties-through-the-wave),
  continuity and the usage window: the ledgers, the campaign memory and the
  RESUMPTION POINT are updated at every wave boundary, because a session
  interruption is survivable exactly to the extent they are current; and late in
  a usage window nothing heavy launches, because no meter is visible and sibling
  sessions draw from the same window. How you work with it: tell the agent when
  your usage window resets, if you know it; it can see only the burn its own
  subagents report.

### handoff

- [3. Validate context-free (mandatory)](./.claude/skills/handoff/SKILL.md#3-validate-context-free-mandatory):
  a handoff is checked by a reader with none of the author's context, because
  the author cannot see what only lives in its own. How you work with it: only
  you waive that reader, which runs as a review node on your `review` dial's
  model, so every checklist run follows the one dial you set. Not yet ruled:
  checklist 5 checking what the `handoff` skill § 4's message needs, the author
  checking the message itself after the verdict.
- [Cold-start handoffs](./.claude/skills/handoff/SKILL.md#cold-start-handoffs)
  and
  [Handoff agency](./.claude/skills/handoff/SKILL.md#handoff-agency--the-agent-owns-the-call):
  a deliberate cold-start at a clean boundary beats riding repeated
  summarizations, because you choose what survives and the next agent reads
  ground truth instead of a lossy summary; and the agent watches for the
  boundary and calls it, because a handoff you must remember to ask for is one
  that comes late. How you work with it: expect the agent to propose a handoff
  at a wave's close, after a contract-changing round, or at a gate, and past
  500k context at its next clean boundary — orchestrators slipped more per turn
  as their context grew, well before the window filled, late turns also being
  closing work [read: ~/.claude/plans/governance-restructure-design.md § S4b
  rulings — "orchestrator slips per 1,000 turns 3.5 below 500k, 7.8 at 500–800k,
  23.9 above 800k, n = 16 self-reported"]. The swap itself — `/clear` or a fresh
  session, and the model — stays yours. Until a hook reports the size, the agent
  reads it from its own session transcript at each reassessment moment — a lower
  bound, a turn behind — and asks you for a `/context` reading only where it
  cannot, your rule.

### DEV.md and AGENTS.md

- [DEV.md § Ruling provenance](./DEV.md#ruling-provenance): a governance rule's
  ruling sits beside the rule's entry in this section, because commit bodies
  carry only the settings line now and a ruling in git is one a later reader can
  find with `git grep`: your rule, S4b-R336 "HUMANS.md, in git". A module rule's
  ruling is not recorded at all — the module's document states the rule: your
  rule, S4b-R349 "No record needed". Only an entry whose rule lands or changes
  from `25a2cd92` on carries its ruling: S4b-R350 "fine, your last
  recommendation", read and confirmed as "ids for new rulings", S4b-R351 "A: ids
  for new rulings". A ruling on a piece of work — a route, a gate, a waiver — is
  a row of the campaign's table or session plan, binding only that work:
  S4b-R352 "Session plan (Recommended)". An entry is one or two lines of why per
  rule area, the long rationale left in git (`git show 01357198:HUMANS.md`), the
  agent's readings still marked, one terse line per area, because no human reads
  more: your rule, S4b-R354 "also. humans is bloated AF. no human wil lread
  that. let's deeply revise it. it should be a light reference for how to best
  ai-dev with the checks and conventions and governance in this repository.",
  S4b-R355 "Light ≈300–450 lines (Recommended)", S4b-R356 "One-line why + ids
  (Recommended)" and S4b-R357 "Keep, terse (Recommended)". How you work with it:
  when you rule on a governance rule, the commit that lands it adds your id and
  label to its entry here; ask an agent that says "you ruled X" of a module rule
  to quote the rule, and of a work ruling to name its plan row.
- [DEV.md § Pinned expectations](./DEV.md#pinned-expectations): retired, your
  rule, S4b-R337 "Drop the guarantee" and S4b-R338 (its words under ›
  conventions). How you work with it: nothing to check; a leftover `PINNED(`
  comment is an ordinary comment.

---

## Update triggers

New override phrase, retired tool, new AR type, **a workflow step changing shape
— renamed, renumbered, merged, reordered, or gaining or losing a gate**,
recurring coaching pattern (3+ sessions in a row), new collaborator joining, a
new tool hook or tracked-settings change lands (restart sessions, run its
live-fire probes, `npm run test:hooks`), **a closed value set gains or loses a
value**. Audit at ~400 lines.

**A step that keeps its number and changes its meaning is the dangerous case**,
because nothing fails loudly — every other kind of change leaves a dangling
reference that something eventually trips over. Watch for that one specifically.
**Step 0.2 has now done it twice** — it meant _README_ before 2026-08-04, then
_the twin or the block discharging it_, and since 2026-08-13 _the twin ask, and
the twin wherever one is owed_. Both changes kept the number. **Path A's steps 2
and 7 did it too, when slices came in**: step 2 no longer writes each stub's
rules and its tests, which come in its slice after the gate, and step 7's
session runs the slices; 0.3 is now written in two parts, either side of the
gate. The `phase-0` skill says so under
[§ Path A — a new module](./.claude/skills/phase-0/SKILL.md#path-a--a-new-module).

**A closed value set gaining a value is the same hazard in different clothes,
and it is why that trigger was added** (2026-09-01, when `twin-doc` gained
`data`). Nothing is renamed, renumbered or reordered; every heading, anchor,
link and step number survives; `npm run check:governance` reports clean, because
no check in this repo reads a value set. Only the prose goes wrong — and it goes
wrong in the recitals that enumerate the set, which was three of the six then
listed below. A widening slips past every other trigger on the list while doing
exactly the damage the list exists to catch.

**When a workflow step changes shape, this file recites that workflow in seven
places and they are not next to each other.** That is why a stale recital
survives here: you fix the section you happened to be editing, and six others
keep teaching the old shape. Re-read all seven against the changed step:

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
- **the checklist-1-was-handed-the-twin check**, a few bullets below that
  checklist in the same section — it states what checklist 1's inputs are, so it
  goes stale whenever step 0.2 changes what exists to hand over;
- **the Slices entry** in [§ Governance rationale › phase-0](#phase-0) — it
  recites what the feature writes before your gate and what each slice writes
  after it.

The source of truth is
[the `phase-0` skill](./.claude/skills/phase-0/SKILL.md#phase-0-documentation-specification-before-any-code);
`AGENTS.md` carries a summary of it (invariant 2), so if the two disagree, one
of them is stale and you do not get to pick which. If you ever add an eighth
recital, add it to this list. (`npm run check:governance` verifies these links
resolve, so a renamed heading fails loudly — but it cannot tell you whether the
prose under them still says the right thing. That part is yours, and the fifth
and sixth entries are here because a strip in 2026-08 found them by reading
rather than by grep.)

**The tier-per-phase mapping is the same hazard, in three places, and it had no
list until now.** "Design tracks the strongest tier; post-gate TDD's workers run
on Sonnet by the `tdd-worker` pin and its reviews on the `review` dial's model,
while the session stays at its validators' tier" (and, at the dial's default,
its reviews') appears in:

- [§ Model selection rules](#model-selection-rules) — the copy that **owns** it;
  the other two must not disagree with this one;
- [.claude/skills/handoff/SKILL.md § 4. Hand the swap to the human](./.claude/skills/handoff/SKILL.md#4-hand-the-swap-to-the-human--an-agent-never-hands-itself-off),
  item 1 — the one an agent actually executes from, and therefore where a stale
  copy does the most damage;
- [DEV.md § Sub-model dispatch](./DEV.md#sub-model-dispatch) — **different in
  kind**: it recites the design half only, and _argues from_ it rather than
  instructing with it. The paragraph explaining why AR-2 has no boundary guard
  rests on "Phase 0 design work is assigned to the strongest tier". Change that
  and you do not stale a recital, you falsify an argument.

When you change which tier suits which phase, change all three. The checker
catches a renamed file or heading behind these links; it cannot tell you whether
the prose under them still agrees — that part is yours. The first time this list
was written, three of the four already disagreed: two recitals said the cheaper
tier was "proven" where this section claimed nothing of the sort, and this
section keyed on "where the path is clear" where they keyed on the phase
boundary. The list is worth having because that is what it found on day one.
