---
name: lossless-editing
description:
  Move, split or rename existing docs, code or tests, or re-draft a section of a
  document, without silent loss — transport by default, list every drop with its
  reason, keep a task inventory, and pivot rather than summarize. Not for an
  ordinary docs edit made sentence by sentence (§ Scope).
---

# lossless-editing

## Scope

**This skill is for the changes that can lose content without anyone deciding it
should, and only for those** — the human's rule. A change is in its scope where
it:

- moves, splits or renames a document, a section, code or tests
  ([§ Large-task discipline](#large-task-discipline));
- re-drafts a section of a document rather than editing it sentence by sentence
  — a governance document (`AGENTS*.md`, `DEV.md`, `HUMANS.md`,
  `.claude/skills/**`, `.claude/agents/*.md`) or a module's `README.md`,
  `DOCS.md`, twin, `types.ts` or doc comment
  ([§ Pivot, not summary](#pivot-not-summary)).

Every other docs edit is an ordinary one, and nothing in this skill applies to
it: a correction, a re-point, a reword, a sentence or paragraph added or
removed, a stale line fixed or deleted, a rule amended — each made sentence by
sentence. An ordinary edit keeps the document current and true and gets one
[checklist 6](../adversarial-review/checklists.md#6-docs-and-governance) review
of the result — no floors, word-diffs, list of what was dropped, filler counts
or cold-reader pairs. A document says what is true now, not how it got there:
git keeps the history. Other governance text names this section with the phrase
"where the change is in `lossless-editing` § Scope".

## Large-task discipline

**A large task is where content goes missing without anyone deciding it
should**. This section governs a move, split or rename of existing
documentation, code or tests ([§ Scope](#scope)) — large enough to have those
gaps, and large is measured against the unit being changed. It has two tools:
[§ Pivot, not summary](#pivot-not-summary) for what happens inside one artifact
that is rewritten, and the **task inventory** below for what happens across the
artifacts a task touches. Neither covers the other: a pivot cannot see an item
that falls out of scope between artifacts, and an inventory cannot see a
sentence compressed inside one.

**Migration is transport, not authorship.** When moving, splitting, or
restructuring documentation (or any authored artifact), content transports
**verbatim by default**. Every omission is listed with its reason in the plan
file — **what was dropped** — and that list is all the omission owes: no floor
tables and no counts. A drop may cite no value to a lean agent; "cleaner" alone
is still not a reason. A removal a standing rule requires — the task references
[DEV.md § No task references in module docs or code](../../../DEV.md#no-task-references-in-module-docs-or-code)
takes out of a touched file, the inline ruling citations
[DEV.md § Ruling provenance](../../../DEV.md#ruling-provenance) sheds from a
touched governance document, or the rulings and history it sends from an entry
of [HUMANS.md § Governance rationale](../../../HUMANS.md#governance-rationale)
to git — is listed once per file, as a class: the rule requiring it and the
file, and for an entry's rulings and history also the commits that put them
there; the diff is the item list. The class covers only the removed runs that
rule requires; any other removed run in that file is listed by itself. Merges
and rewords are sorted into that list from the word-diff, whose output is handed
to the reviewer ([§ Pivot, not summary](#pivot-not-summary), mechanism 3).
Silent loss (content present at baseline, absent in the result, unlisted) is a
defect of the same severity as a failing test.

The list is built from the baseline diff by hand: diff the source at baseline
against the destination set and account for every heading, term, constraint,
example, and pointer that does not survive. Mechanical listers can surface
candidate losses (headings, bold terms, backticked tokens, diagram node labels)
but cannot see prose-level loss — plain constraint sentences, table cells,
code-fence bodies, link targets, or semantic weakening ("must" → "should") — so
**an empty mechanical listing never discharges the list**.

Stale content in a transport is not an exception: "fix it or delete it if it
goes stale"
([§ Directory Documentation Convention](../../../DEV.md#directory-documentation-convention))
licenses the fix-or-delete _decision_, not a silent deletion — a staleness
deletion in a transport is listed as dropped like any other removal. In an
ordinary edit ([§ Scope](#scope)) a stale line is fixed or deleted, and no list
is owed.

**The task inventory**. A large task keeps one:

- One line per in-scope item — a file, an export, a behavior, a doc section, an
  open question — each with a disposition: **kept** · **moved to …** ·
  **reworded** · **dropped**, with its reason · **open → backlog**.
- It is generated by a lister wherever one exists — `git ls-files`, a module's
  exports, test titles, headings, or the checker's loss-lister
  (`node scripts/check-governance.mjs --migration <src>@<ref> <dest...>`) — and
  the lister is re-run at the end.
- It is temporary and bound to the task: it lives in the task's plan or handoff
  and is deleted when the task ends. Its open lines move to the backlog; its
  rules move into the documents they govern, and its rulings to their homes
  ([DEV.md § Ruling provenance](../../../DEV.md#ruling-provenance)).
- The task is done when every line has a disposition and the re-run lister finds
  nothing new.
- [§ Pivot, not summary](#pivot-not-summary) applies within each item that is
  rewritten.

**After a move, re-point every inbound mention.** Moving or rewording text
strands what pointed at it: a link to its old heading, which now lands on a
forwarding stub; a `§` citation; a quoted phrase; a "below" or "above"; a claim
that the text is "stated once in" or "argued in" its old home. Before the
commit, find each one — `git grep` the moved heading's text and its `#slug`, and
every phrase of four or more words the change rewords, across the corpus — and
re-point it at the new home, never at the stub left behind; a quote whose source
was reworded is re-quoted or reworded with it. `npm run check:governance`
catches links that land on stubs, quotes their cited section no longer says, and
homes that only forward; whether the new home still says what each mention
claims of it is the author's judgement, and it is owed before review, not by it.

Citation form — how to cite a path or a section — is in
[§ Citation and claim conventions](../../../DEV.md#citation-and-claim-conventions).

## Pivot, not summary

**Scope.** This rule governs a section re-drafted rather than edited sentence by
sentence ([§ Scope](#scope)) — in a governance document, or in an existing
`README.md`, `DOCS.md`, twin, container README or doc comment, a reshape at
Phase 0 that re-drafts a section included. A re-point, a correction or a
glossary reword made sentence by sentence is an ordinary edit, outside it.
[§ Large-task discipline](#large-task-discipline) says what a transport owes —
verbatim by default, every loss listed — and assumes the author tried to keep
the text. This section is for the case where the author is asked to change the
text and the pull toward re-generating it is strongest; the two share one list
of what was dropped and one loss lens.

**A pivot changes what a sentence points at and keeps what it says.** A path, a
ruling's home, a count, a directory name — those move. The reason, the example,
the voice, the aside — those stay, and where the pivot adds a fact the passage
grows by that fact. One sentence three ways, after a directory rename (an
illustration, not a quotation):

- the baseline: "A container directory carries a `README.md` and no `DOCS.md`,
  its README detailed enough to carry context for a cold-start agent, not just
  stubby-stubs; `lib/old-name/` is one."
- a summary: "Container directories get a README, no DOCS."
- the pivot: "A container directory carries a `README.md` and no `DOCS.md`, its
  README detailed enough to carry context for a cold-start agent, not just
  stubby-stubs; `lib/new-name/` is one."

Nine mechanisms follow. Each is a command or a step the author runs, except the
fifth, which is a judgement, and it is the reviewer's to make blind.

1. **Edit in place; never regenerate.** Start from the committed text
   (`git show <baseline>:<file>`) and change it by word-level edits. A section
   re-drafted from a blank buffer is a transport of the old section under the
   rule above and owes a line in the list of what was dropped for every sentence
   it did not keep. A diagram keeps every node and edge label, a table every
   cell, a list every item — unless a line says which one went, and why. If the
   old text is wrong, correct the wrong clause and say so in that list: a
   correction is a pivot too.
2. **Measure floors at the baseline and hold them.** Before the first edit, for
   every passage that will change: words (`wc -w` over the section), links
   (`grep -o '\](' | wc -l`), distinct terms (bold and backticked tokens) and
   `human ruling` citations. After the rewrite each count is at or above its
   baseline; a decrease is a line in the list of what was dropped, quoting the
   dropped words and the reason — except a removal a standing rule requires
   ([§ Large-task discipline](#large-task-discipline) names them): there the
   removed runs leave the floors, one class line per file lists them, and what
   must survive is the reason each carried. A floor is not a goal — growth is a
   path, an example or, in
   [HUMANS.md § Governance rationale](../../../HUMANS.md#governance-rationale),
   the human's words where they are the reason, never an adjective — and a floor
   held discharges nothing below it: an empty mechanical listing never
   discharges the list.
3. **Account for every removed word-run.**
   `git diff --word-diff=porcelain <baseline> -- <file>`; each removed run is
   classified moved (to where), reworded (its line, quoting both runs and naming
   the fact that changed) or dropped (its line, with the reason), each line in
   the list of what was dropped. The commands of mechanisms 2 and 3 and their
   output go in the inputs of each review that reads the rewrite — re-run from
   the commits for checklist 8 — never written up in the plan: the commit and
   its diff are the record of what was done; the sort is
   [the pre-merge review's](../adversarial-review/SKILL.md#pre-merge-review)
   loss lens, run by the author before the first review that reads the rewrite
   and again by the reviews that read those focus areas — checklist 6 where its
   commit is documentation, checklist 8 for the session.
4. **Count filler on the added lines, then read them.** Over
   `git diff -U0 <baseline> -- <files>`, the hits of seamlessly · streamlined ·
   utilize · delve · pivotal · facilitate · "it is important to note" · "as
   mentioned" on `^+[^+]` lines are no more than on `^-[^-]` lines — a moved hit
   is not a new one, and this list's own lines are the licensed exception.
   Leverage, robust, ensures, comprehensive, crucial, holistic and "in order to"
   have honest senses in this repository and are read, not counted. By reading:
   - no prose paragraph turned into bullets, unless every sentence survives and
     the items are parallel ([DEV.md § Prose](../../../DEV.md#prose));
   - no heading that is a label with a colon;
   - no Overview or Summary heading the baseline lacked;
   - no sentence restating its neighbour;
   - no table cell shortened, no two lists merged, no section "tightened", no
     example generalised away;
   - no quoted ruling or reason paraphrased (a citation the task-reference rule
     or [§ Ruling provenance](../../../DEV.md#ruling-provenance) removes goes
     whole, but for the sign it keeps, and its reason stays in its own words);
   - nothing dropped as "redundant" — two documents read cold may say the same
     thing on purpose.
5. **Keep the voice, and let the reviewer test it blind.** Present tense; a
   concrete path, a present-tense reason or, in
   [HUMANS.md § Governance rationale](../../../HUMANS.md#governance-rationale),
   the human's quoted words where they are the reason — in nearly every
   sentence; an aside where the reason is not obvious. The review that reads the
   rewrite on the pre-merge review's focus areas is handed the result without
   the diff and asked which sentences are new; each right guess is a seam,
   fixed.
6. **The cold-reader test, both sides.** For any rewrite whose word-diff removes
   a whole sentence: two context-free agents — one handed the baseline document,
   one the rewrite — answer the same list of reader questions, the questions a
   newcomer brings to this document, by quoting the sentence that answers each.
   Every question the baseline answers, the rewrite answers at least as
   concretely, and the rewrite also answers the questions the change exists to
   answer. A question the baseline answers and the rewrite does not is a loss,
   fixed before the first review that reads the rewrite; both reports go to that
   reviewer. The list is written into the plan file before the first edit — a
   list written after asks what the new text happens to answer.
7. **A number carries its command and lives where it is re-measured** — an
   inventory in the container README, a count beside its command — never inside
   a definition ([§ Sourced claims](../../../DEV.md#sourced-claims) carries the
   two rules for a published number).
8. **Terms stay the glossary's.** Every bold glossary head is used as spelled
   and no synonym enters;
   [the design challenge's](../adversarial-review/SKILL.md#design-challenge)
   synonyms-and-redefinitions bullet is pointed at the rewrite.
9. **Announce what was dropped from each file as it is done** — in the plan file
   always, and before the next file is touched where the human is in the loop.
