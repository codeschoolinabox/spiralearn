---
name: brainstorm
description:
  The larger version offered beside the scoped one at Phase 0's batched ask —
  look up, look deep, look out; at most three options, each with a certainty, or
  "the scoped version is already right". Load once per Phase 0 with a learner in
  its path, before the batched ask, or when the human asks for the larger
  version.
---

# brainstorm

This skill writes the one offer that
[`phase-0` § Asks before the Phase-0 one-shot](../phase-0/SKILL.md#asks-before-the-phase-0-one-shot)
puts beside the scoped version: the larger learner-facing outcome the work could
reach, and the simplest way there. That bullet holds the offer's rules — when it
is recommended, what silence takes, what the ledger records; this skill holds
how the offer is found.

## When

- **Once per Phase 0 whose work has a learner in its path**, before the batched
  ask. A learner is in its path for curriculum work, and for `src/` code whose
  output a learner's page runs or shows; `scripts/`, `.claude/` and root docs
  have none
  ([DEV.md § Software work and curriculum work](../../../DEV.md#software-work-and-curriculum-work)
  gives curriculum work's path).
- **Whenever the human asks** for the larger version, on any work.
- **Never per slice or increment**, and never for work with no learner in its
  path unless the human asks.

## Inputs

The task, the module README where one exists, and the learner the work serves.
Run it before the one-shot drafts anything, so the options are stated before the
scoped design is. The session that loads this skill also holds its own reading
of the task and anchors on it — the cost accepted for a skill over a fresh
agent; stating the options first is the one counterweight it has.

## Method

Each step is an action, not a persona:

1. **Look up** — name the learner outcome behind the task, and what would make
   the task unnecessary.
2. **Look deep** — the simplest mechanism that reaches that outcome: what it
   adds and what it deletes, the deletions counted.
3. **Look out** — another field's method for the same problem: its method, never
   its persona.
4. **Name the limit** you nearly settled for.

## Output

At most three options, each with its learner outcome, its mechanism, what it
deletes, its cost and a certainty %. "The scoped version is already right,
because …" is a valid answer, and it is then the offer itself: put to the human
in the batched ask, its answer recorded in the ledger like any other. The
strongest option becomes the bullet's one offer, recommended only as that bullet
says.

## Limits

- It proposes, and never designs or does anything unasked. It writes nothing but
  the ledger line the bullet names.
- An offer the human takes enters through the ask's answer and the path's gates:
  plan mode and the Plan-agent pass, which stays convergent
  ([AGENTS.md § Non-Negotiable Invariants](../../../AGENTS.md#non-negotiable-invariants),
  invariant 10), and the reviews.
- Scope creep still stops work
  ([AGENTS.md § Emergency Brake and Redirects](../../../AGENTS.md#emergency-brake-and-redirects)),
  and no offer lowers a dial or a gate
  ([AGENTS.md § Execution mechanics](../../../AGENTS.md#execution-mechanics),
  "No agent-side lightening").
- No model pin: it runs in the session that loads it.
