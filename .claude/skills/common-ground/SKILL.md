---
name: common-ground
description:
  The conversation held with the human before a round of design asks — the agent
  proposes the principle the human decides from, argues the human's case and its
  own, adds what the human did not raise, and closes on a foundation of a few
  numbered sentences the human confirms. Load before the batched ask of work
  that establishes a new module, contract or region or sets out to change a
  contract, and whenever two of the human's answers depart from your
  recommendations in the same direction.
---

# common-ground

This skill holds the conversation that comes before a round of design asks. Its
product is **the foundation**: a few numbered sentences, confirmed by the human,
that say what the design is decided from. It is on trial, the human's rule.
[`phase-0` § Asks before the Phase-0 one-shot](../phase-0/SKILL.md#asks-before-the-phase-0-one-shot)
places the conversation before the batched ask; this skill says when it is held
and how.

Two terms: the **principle** is what the human decides from, and a **stance** is
either party's view of the design.

## When

- **Before the batched ask** of work that establishes a new module, contract or
  region, or that sets out to change a contract. A contract here is the types, a
  public signature or a DOCS data-flow diagram. Its size does not matter. A
  change of wording alone gets none, and neither does work the human has already
  set to `ddd: off`.
- **When two of the human's answers depart from the agent's recommendations in
  the same direction**, on any work, in one round of asks or in successive
  rounds. An accepted answer between them does not reset the count, and answers
  to the dials and the twin ask are not counted. The agent puts no further ask:
  it names the pattern and holds the conversation first.
- **Whenever the human asks** for it.
- **Once before a batched ask.** A foundation that already stands among the
  standing rulings is read, not held again. The agent says which of its
  sentences the new unit strains, or that it strains none. The departures
  trigger and the human's own ask still hold the conversation, which then
  corrects the standing foundation by its numbers.

## Before it opens

The agent gathers what the human has already said about the design: the standing
rulings, the human's messages in the session, and every answer that departed
from a recommendation. A stance the human states anywhere is a candidate
principle for every ask, never an input to one ask only.

## Method

The conversation is written in chat: philosophy and strategy before details,
with no table, no option list and no fixed list of topics. Each turn ends as
[AGENTS.md § Two-Tier Autonomy](../../../AGENTS.md#two-tier-autonomy) gives a
question to the human, with one open question that points at the chat and
invites the human's own words. A session that another session started holds it
with the human directly, in its own chat, its questions urgent as that section
gives, never through its parent's digest. In plan mode the agent neither puts
the batched ask nor calls ExitPlanMode until the foundation is confirmed.

Each step is an action:

1. **Propose the human's principle.** State it in a sentence or two, in the
   human's own words where they exist, and ask whether it is the one. Never ask
   for it cold.
2. **Argue the human's case.** State their stance in its strongest form, and say
   where it is right.
3. **State your own stance.** Where it differs from the human's, name what each
   costs: what breaks, what is no longer checked, what has to be built.
4. **Add what the human did not raise.** At least one perspective, consequence
   or disagreement of your own, each with a certainty.
5. **Ask where it matches and where it is off**, and wait for the answer.
6. **Answer the answer.** Say where you gave ground, and why. Drop a
   disagreement only for a reason you can state; otherwise record it as
   overruled, with its price.

A stance is sent only when it holds all three: a claim the human could refuse,
the price of the human's own principle, and something the human did not raise.
An echo of the human's topics is the failure this skill exists to prevent.

## Close

The agent says the foundation back in a few numbered sentences, and the human
confirms or corrects each by its number. Only the human confirms it: no parent
stands in. Then:

- **It is recorded as a ruling** among the standing rulings
  ([the `handoff` skill § 1](../handoff/SKILL.md#1-update-the-plan-files-resumption-point)),
  each sentence as confirmed. A proposal the human declined is recorded beside
  it, with their reason.
- **Every later ask and recommendation is framed through it.**
- **Earlier answers are re-read** where the conversation was held after asks had
  begun: first the answers that accepted several recommendations at once, then
  the rest. The agent tells the human which of them it now reads differently.
- **Its design part reaches the README.** On a path that writes one, the Phase-0
  one-shot states there the part of the foundation that is the module's design.
  It is written in the present tense, with no ruling's history
  ([DEV.md § No task references in module docs or code](../../../DEV.md#no-task-references-in-module-docs-or-code)).

## Limits

- It is a conversation, the human's rule: no reviewer reads it and no checklist
  judges it. It adds no review node and no human gate; it waits for the human as
  any question does
  ([AGENTS.md § Two-Tier Autonomy](../../../AGENTS.md#two-tier-autonomy)).
- It settles the principle, never the scope. A perspective that would widen the
  work goes to the larger version's offer where that section puts one; elsewhere
  the agent names it once and leaves it to the human to ask for an offer. Every
  other open question goes to the batched ask
  ([`phase-0` § Asks before the Phase-0 one-shot](../phase-0/SKILL.md#asks-before-the-phase-0-one-shot)).
- It lowers no dial and replaces no ask, review or gate
  ([AGENTS.md § Execution mechanics](../../../AGENTS.md#execution-mechanics),
  "No agent-side lightening").
- No model pin: it runs in the session that loads it.
