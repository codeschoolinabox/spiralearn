<!-- cspell:ignore scheming lexeme datums -->

# lib/scheming/lib

Machinery two or more members of the [`scheming/`](../README.md) region share.
**Not a member**: it owns no stage on the region's stage list
(`source → read → import → expand → evaluate`), and is named for none. Members
import **down** into here; nothing here imports a member, and nothing here
composes or runs anything of its own.

That shape is what keeps the region's **non-composition** rule true as written:
members still do not import each other. The region's **admission** rule is a
different matter — it is widened in this same change set to admit a projection
member, and this directory does not claim to have saved it. What this directory
does keep intact is the part that would otherwise have bent worst: a shared seam
exists without any member importing another, and without the region growing a
layer members reach through.

## Why a nested `lib/` and not the parent directory

`questioning/` — the tier's other family parent — keeps its shared truth in the
parent directory itself, so the parent-directory option is live rather than
theoretical. This region takes the nested one, on three grounds:

- **The directory name already carries an enforced meaning here.** A nested
  `lib/` means: a subsystem may depend on a sibling's public surface but never
  reach into its `lib/` internals. That is not folklore — it is
  `import/no-restricted-paths` at **`error`** level [read:
  `eslint.config.mjs:461-474`]. "Members import down, nothing outside imports
  in" is the established reading of the name, not an invention of this document.
  **The rule's zones are generated over six named subsystems** — `embody`,
  `evaluators`, `language-levels`, `lenses`, `orchestrate`, `translations`
  [read: `eslint.config.mjs:15-22`] — **and `lib` is not among them**, nor is
  `scheming/`. So the name carries the meaning and the linter carries it for six
  directories that are not this one: **nothing mechanical protects this
  directory**, and § The hoist trigger below says so again where it matters.
- **It is a house pattern with live instances.** `orchestrate/lib/`,
  `evaluators/lib/` and `lenses/lib/` are all nested `lib/` directories under a
  region, each with a README and no DOCS.md. This directory follows that shape.
- **The alternative collides with the region's own rule.** A peer
  `scheming/lexing/` would sit beside the members, be named for something that
  is not on the stage list, and be a thing members import — colliding head-on
  with "members do not import each other". The nesting is what avoids that.

**What the nesting does not do is make this change free.** **Nine** sentences in
**three** committed documents are falsified in substance by this directory
existing. Every one is re-authored in this same change set rather than argued
around — this **is** the design event two of them name. They are cited by
document and heading rather than by line, because each line moves in the commit
that fixes it.

| document                                              | the sentence, as it stood at baseline                                                                             |
| ----------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| `scheming/README.md` § What the region excludes       | "The region mints no types and no vocabulary of its own"                                                          |
| `scheming/README.md` § What the region excludes       | "There is one member, so there is nothing yet that two members share"                                             |
| `scheming/README.md` § What the region excludes       | "Each member states its own contract in its own directory" — a member now imports part of its vocabulary instead  |
| `scheming/DOCS.md` § What a member owes               | "There is no region-level `types.ts` and no region-level vocabulary"                                              |
| `scheming/DOCS.md` § What a member owes               | "It states its own contract in its own directory, owns its own vocabulary"                                        |
| `scheming/DOCS.md` § Why a region and not a leaf      | "composes nothing and runs nothing: no entry point, no dispatch, no shared machinery… not a layer"                |
| `scheming/DOCS.md` § Structural constraints           | "The region holds documentation only… adding either is a design event, not an edit"                               |
| `scheming/DOCS.md` § Decisions                        | "**No region-level data twin or machine twin**… both twins belong to the members" — and `lexing/` is not a member |
| `src/lib/study-lenses/lib/README.md` ¶ on `scheming/` | "the parent adds no machinery… mints no shared types"                                                             |

> **`scheming/DOCS.md` NO LONGER EXISTS, and these five rows are kept as they
> stand.** The column says _as it stood at baseline_, and at that baseline the
> document was real: it lived from `3175e468` until `2845b560` deleted it on
> 2026-09-18, one commit after `f5f9ceca` reframed the region as a shelf rather
> than a module. Repointing the rows would falsify the record they exist to
> keep. **A reader chasing the region's live rules wants
> [`../README.md`](../README.md)** — § Structural constraints carries the
> null-prototype ruling, and § The region's boundary carries what the region
> excludes. Noted 2026-09-20, after a handoff validator followed the five rows
> and found nothing at the other end.

**The first five were on no earlier list**, and the shape of the miss is worth
naming. The exact phrase "region-level `types.ts`" occurs in **one** of the nine
[measured against the baseline, before this change set]; the looser
`region-level` finds two. Either way, a grep for the words that name the
_directory_ finds one or two and misses seven making the same claim in other
words — "mints no types and no vocabulary of its own", "composes nothing and
runs nothing", "holds documentation only". The list was built by reading each
document's headings through, not by grepping.

**Do not re-run that search against the current tree to check this.** The
amended `scheming/README.md` now carries "A region-level `types.ts`." as a
bullet of its own, so the corpus has come to match the documentation of the
search. The number above is measured at the baseline and is not reproducible
after it.

## The admission rule

**A module earns a place here by being discovered, never by being anticipated.**
The region's standing position is that shared truth written before its second
user is a contract invented rather than discovered — and that position carried
its own release condition: when a second member arrives, what the two genuinely
share becomes discoverable by comparison.

The test is mechanical, because a test that needs judgement is not one:

- **Admitted when a second member's committed `types.ts` imports it, and that
  member's own Phase 0 is complete.** A stub consumer is a plan. A module with
  one importer belongs in that importer's directory, whatever its future looks
  like.
- **`lexing/` was admitted ahead of the second half of that test, knowingly**
  (human ruling 2026-09-17). `skimming/types.ts` imports two of the seven and
  its fold needs the rest, so the comparison the rule asks for has been made and
  its answer is on the record. But at the moment `lexing/` is created,
  `skimming/` is **untracked and has no README** — its `types.ts` is not
  committed and its own Phase 0 is not complete, so **two** clauses of the test
  above are unmet, not one. What made the case anyway is that `reading/` is the
  second consumer as well as the first: the seam ships with two importers on day
  one, and one of them is committed. The gate is not weakened for the next
  module — the ruling is recorded here because a rule that says "mechanical,
  because a test that needs judgement is not one" cannot also be quietly bent.
- **What moves is what the comparison found — no more.** The temptation at a
  seam is to hoist everything that _could_ be common. What moves is what both
  members demonstrably name.

**This is the stricter of two rules the repo already carries, and the choice is
deliberate.** `evaluators/lib/` runs the looser one — "anything well-abstracted
and potentially usable by an evaluator belongs here, whether one evaluator
consumes it today or several do" (human ruling 2026-09-05, which explicitly
widened away from a shared-by-more-than-one rule). That ruling governs
`evaluators/`; it is not inherited here, because this region's own standing
position is the opposite one and was restated when the region was established. A
future human may widen this directory the same way — but it would be a ruling,
not a reading.

**The hoist trigger — and it needs one distinction, or it fires by
construction.** A consumer arriving from **outside** `scheming/` is not a
violation; it is the signal that the module has outgrown the region and should
move up to the package `lib/` tier.

**The trigger is over the import graph, not over which names appear in a file**
— and the difference is not pedantic, because under _import across, no
re-exports_ there is no way to **name** `SourceFailure` without importing
`lib/lexing/types.js`. The two acts are one act in TypeScript, so a rule phrased
as "naming the type is fine, importing the seam is not" would be unstatable.

- **The trigger:** a file outside `scheming/` imports `lib/lexing/` **and
  imports no member.** It is using the seam directly, which is the signal that
  the module has outgrown the region.
- **Not the trigger:** a file that imports a member and also imports
  `lib/lexing/` for the types that member's result publishes. `SourceFailure`
  and `SourceSpan` travel outward inside `reading/`'s `ReadResult`, so the first
  outside caller handling a read failure needs a name for one — and that caller
  has taken a dependency on `reading/`'s contract. Without this half the trigger
  fires the moment anyone uses the reader at all, which is what made an earlier
  wording useless as a signal.
- **The way to avoid the import entirely**, for a consumer that wants only
  `reading/`'s surface, is indexed access — `ReadResult['failures'][number]` —
  which names nothing from this directory. Published here because a consumer
  that does not know the idiom will reach for the import and look like a
  trigger.

Nothing enforces the privacy mechanically. `import/no-restricted-paths` runs at
`error` over six named subsystems and `lib` is not one of them [read:
`eslint.config.mjs:15-22`, `:461-474`], so this is a rule people keep, not one a
linter keeps for them — and a violation of it will not turn a build red.

## One consumer outside this region, by ruling

**`lenses/lib/scheme/` may import `lexing/scan.js`** (human ruling 2026-09-18).
It is the only such consumer, and the exemption is to **this one import**, not
to the directory generally.

Why it was granted rather than refused. The Scheme study lenses must classify
leaves — and the one thing they may never do is invent a classification: a
prototype was retired for colouring leaves with a hand-rolled regex, which
implies a lexical judgement `skimming/` deliberately refuses to publish. `scan`
already publishes the real answer for the same characters. Refusing the import
does not remove the need; it moves it into nine hand-rolled classifiers, which
is the outcome both this rule and that retirement exist to prevent.

What it costs, stated so nobody rediscovers it. `skim` already calls `scan` and
discards the kinds by posture, so the consumer performs **a second full lexical
pass** over every source. If this region ever publishes kinds on its public
surface, that consumer becomes a lookup and this exemption can be withdrawn —
which is the preferred resolution, deferred only because an active campaign owns
this region.

⚠ Nothing mechanical enforces any of this, as § Why a nested `lib/` says of this
directory generally. A second outside consumer is a signal to revisit the
posture, not a precedent to follow.

## What lives here

```text
lib/scheming/lib/
  README.md     ← you are here — the sub-tier and its admission rule
  lexing/         the lexical seam inside read: Scheme source text → tokens
```

- [lexing/](./lexing/README.md) — characters in, tokens with spans out, plus the
  lexical failures found along the way. It holds no structural knowledge, which
  is exactly what lets two members with different structures share it.

This directory carries a `README.md` and no `DOCS.md`, following the three
nested-`lib/` precedents above: there is no architecture here to sketch, because
the directory composes nothing and runs nothing. Each module inside it carries
its own pair.

## Navigation

- Up: [`../README.md`](../README.md) — the `scheming/` region and its admission
  rule.
- Tier: [`../../../../lib/README.md`](../../../../lib/README.md) — the shared
  `lib/` tier and its bar.
