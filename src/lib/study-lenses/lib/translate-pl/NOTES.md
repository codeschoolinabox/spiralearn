# translate-pl — notes before a design

This folder will hold the package's translator: the member of
[`lib/`](../README.md) that translates a program between English and a learner's
human language over a Legesher pack. Nothing here is built. These notes gather
what the package already says about the translator, the principle proposed for
it, and every question and concern still open. They are not its contract: a
Phase 0 writes that, as a README, once the questions below are answered.

## Where the sources are

The package's newest documents are on the branch `sl-orchestrator`, which has
not reached `main`. A passage present on `main` is linked. A passage found only
on that branch is named by its path and heading, prefixed `sl-orchestrator:`.
Paths are relative to `src/lib/study-lenses/`.

## The principle proposed

Proposed, not confirmed by the human:

1. The translator knows no programming language. The pack brings the words; the
   embodiment module brings how its source splits into tokens.
2. It is pure: what it returns is plain data, and it never throws.
3. It reports what it could not do — a word it cannot place, a collision, an
   untranslated element — as data. The caller decides which of those is a stage
   cause.

Sentence 1 restates the package [README](../../README.md) § The shape of the
package, "The translator knows no language". Sentences 2 and 3 follow the
package's habit of reporting failures as data, a design choice proposed here.

## What the package already states

- **Packs and the seam.** A pack is Legesher's translation data for one
  programming language, one version and one human language, mapping features
  reversibly. The package runs no Legesher code and applies packs with its own
  translator ([README](../../README.md) § Pack and catalog). Only the seam reads
  inside a pack: fetching, translating, the coverage check and wording a slot
  ([pack](../../contracts/pack/README.md) § The seam).
- **What the package builds itself.** The translator runs to English and back
  over a pack. The package also builds the text map, the coverage check, and
  fetching with its fallback. It handles names that look like builtins, and a
  learner's name that collides with a translated word ([README](../../README.md)
  § Pack and catalog, "What this package builds itself").
- **The three reference behaviours.** Legesher's own tools are the reference in
  three behaviours, and only those. The stored form is the author's language. A
  round trip to English and back returns the same program. A name that is not
  the builtin keeps its spelling (same paragraph).
- **Canonicalizing.** A module's `build` translates a non-English source to
  English through the pack and keeps a text map. A word the pack cannot place, a
  collision and a missing pack are stage causes. So is an untranslated element,
  under the posture that stops (`error` on `main`, `stop` on `sl-orchestrator`).
  The pack is fetched before `build`, never inside it ([README](../../README.md)
  § Embodiment).
- **Collisions are a build's finding.** A learner's names may collide with
  translated words, which no coverage answer can foresee
  ([README](../../README.md) § Human language).
- **Switching the human language.** The orchestrator has the program translated
  with a module's tokenizing and lexicon, then builds the snippet it gets back
  ([README](../../README.md) § Orchestrator, "Switching the HL"). On
  `sl-orchestrator` that module is the one that leads
  (`sl-orchestrator: README.md`, same bullet).
- **The lexicon.** It is a module's list of the features a pack may translate,
  each with its English word. The module hands it to the translator with its
  tokenizing ([pack](../../contracts/pack/README.md) § What this kind does not
  hold). On `sl-orchestrator` every embodiment carries its module's lexicon
  (`sl-orchestrator: contracts/pack/README.md` § What this kind does not hold),
  so of the translator's inputs only the tokenizing is out of reach from an
  embodiment.
- **The text map.** The embodiment module's canonicalizing stage builds the map
  from what the translator hands back. What the translator takes and returns is
  its own contract, on `lib/` ([map](../../contracts/map/README.md) § The
  contract).
- **A pair carries no mark.** A span pair does not say whether it was
  translated; consumers read it by its lengths
  (`sl-orchestrator: contracts/map/README.md` § The contract, and
  `sl-orchestrator: lib/showing/README.md` § Stated limits).
- **What reads the map back.** [`showing/`](../showing/README.md) projects spans
  through the map and words a keyword slot through the pack or the lexicon. The
  translator's output must serve it.
- **The orchestrator's side is already typed.** On `sl-orchestrator`,
  `orchestrate/types/services.ts` hands the orchestrator a
  `translate(embodiment, hl, pack)` service answering `Snippet | null`.
  `orchestrate/README.md` § Stated limits says no translations exist yet, and no
  default translations root is set.

## Open questions

Each carries a recommendation and the constraint it rests on.

1. **Inputs.** The translator takes source, a pack, the leading module's
   tokenizing and its lexicon. In what form is the tokenizing handed in?
   Recommended: a function that returns spans of the source, in UTF-16 code
   units, so the translator knows no language. Rests on the package README's
   sentence quoted above. The alternative hands in the token spans themselves,
   as data. It costs a field on the embodiment instead of a member on the
   module, also a contract change.
2. **Output.** Translated source only, or also the span pairs, the untranslated
   elements and the collisions? Recommended: all of them, as one plain result.
   The module assembles the map from the pairs; a services adapter reduces the
   result to a snippet for the orchestrator. Rests on the map contract, which
   has the module build the map from what the translator hands back.
3. **Failures.** Data or a thrown error? Recommended: data, never a throw. Rests
   on the proposed principle and on `build`, which always settles.
4. **One function or two?** Recommended: one, with a direction, since a pack is
   reversible. Rests on the pack contract's reversibility; the proposed design
   choice is open to the human.
5. **Placement and siblings.** Here, in `lib/translate-pl/`, beside fetching and
   the coverage check once they exist? Or in a top-level directory with the
   translation data? No default translations root is set
   (`sl-orchestrator: orchestrate/README.md` § Stated limits). The human left it
   to the unit that brings translations into the codebase, perhaps under a
   top-level directory of its own. Recommended: the translator stays here, since
   it holds no data; fetching may move with the data.
6. **Spikes.** Which of Legesher's behaviours are measured before a contract
   states them? Recommended: the pack's JSON schema, the round trip, and whether
   every word in a pack is one token of its language. Also a name that is not
   the builtin, and a learner's name colliding with a translated word. Rests on
   the `phase-0` skill: a contract resting on an outside tool or format needs a
   spike first.

## Concerns

- **The tokenizing has no home yet.** On `sl-orchestrator` an embodiment holds
  no function (`sl-orchestrator: contracts/embodiments/README.md` § The
  embodiment); on `main` it holds only its evaluations' runs. No module
  contract, on either branch, has a tokenizing member. The orchestrator's
  service takes an embodiment, a human language and a pack. On `sl-orchestrator`
  an embodiment names its module and carries its lexicon, and the orchestrator
  holds the modules, so a service built over them can reach the module by id.
  What it cannot reach is a tokenizing, since no contract has one. Either the
  module contract gains a member, or the translator reads tokens from what an
  embodiment holds. Either is a contract change. A first candidate already
  exists: the JavaScript module tokenizes its source in
  [`derive-tokens.ts`](../../languages/js/embodiments/js/derive-tokens.ts).
- **Two callers, two needs.** `build` translates to English and needs pairs,
  untranslated elements and collisions. The orchestrator translates the other
  way and needs a snippet or nothing. One rich result, reduced by an adapter,
  avoids two shapes for one translator.
- **Two branches.** These notes sit on `main`, but the documents they lean on
  are newer on `sl-orchestrator`. Wording may need checking once that branch
  merges.
- **Not yet listed.** [`lib/README.md`](../README.md) does not list this folder.
  Its list changes on `sl-orchestrator` too, so the entry waits for that merge.
- **Naming.** The folder is named `translate-pl`, the human's choice. No rule
  names the package's leaves: on this shelf `showing/` is a gerund, while
  `embodiment-brand/`, `local-llm/` and `utils/` are not. The suffix `-pl` may
  read as translating between programming languages, which the package does not
  do: the translator works between human languages.

## What a Phase 0 would need next

- The proposed principle confirmed, corrected or replaced by the human.
- The open questions answered in one batched ask.
- The spikes against Legesher's data.
- The contract change that gives the tokenizing a home, decided with the
  embodiment and orchestrator contracts' owners.
- Then path A of the `phase-0` skill: a README, the types, the sketch where one
  is owed, and the tests.
