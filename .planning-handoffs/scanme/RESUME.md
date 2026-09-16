# scanme — MOTHBALLED 2026-09-16, resume from this file alone

> **This is the only resumption pointer for the `scanme` lens.** Every other
> planning artifact for this workstream is a tombstone that points here. Phase 0
> is complete and committed; Phase 1 is **2 of 19 increments** in and stopped at
> a clean committed boundary. Nothing is pushed.
>
> **Written for a cold start months out. Assume everything in § VOLATILE is
> wrong and re-measure it. § DURABLE's rulings and rationale do not expire — but
> every NUMBER in § DURABLE does, and that section says which.**

---

## THE RESUMPTION PROMPT — paste this into a fresh session

Persisted here so it outlives the chat that wrote it. It is deliberately short:
everything it needs to say is in this file, and a prompt that restates the file
is a second thing to keep in sync.

```text
Read .planning-handoffs/scanme/RESUME.md end to end, then follow it.

It is the only resumption pointer for the scanme lens, mothballed
2026-09-16 with Phase 1 two of nineteen increments in. Everything else
is a tombstone that points there.

Do the governance read it opens with before anything else, and work its
WAKE-UP CHECKLIST top to bottom — it assumes total drift and every number
in it is a dated baseline you must re-measure.

Two items in its § OWED block resumption and are mine, not yours: whether
C9's broken Exceptions fixture may be repaired by editing a Phase-0
committed test, and the same question for the component suite's
delegation gap. Put both to me before starting increment C3.
```

⚠ **The two items it names are § OWED 4 and § OWED 9.** They are one question
asked twice — _may a test Phase 0 committed be edited?_ — and the campaign has
treated that as the human's every time it has come up. Neither is a blocker on
the work being understood; both are blockers on doing it correctly.

---

## HOW TO RUN THE COMMANDS IN THIS FILE — read this before extracting any

Three mechanical traps, all of them measured by cold readers who hit them.

1. ⛔ **Extracting a fenced command with a `sed` line range can yield ZERO
   output and blame it on noise.** If your range includes the **opening**
   ` ```sh `, bash prints `unexpected EOF while looking for matching` and runs
   **nothing** — and that is the _same_ stderr text you get from catching the
   **closing** fence, where the command DOES run correctly. **Identical noise,
   opposite meanings.** A reader who follows the "ignore the noise" advice after
   catching the opening fence records an empty result as a measurement. **Always
   check you got output at all.**

   ⚠ **A naive `awk` toggle over the whole file is WORSE, not better.**
   `awk '/^ *```/{f=!f;next} f'` concatenates **every** fenced block in this
   document into one stream. The first draft of this bullet recommended exactly
   that, and running it produced a `git log` stripped of its pathspec returning
   **135 rows instead of 10** — a silently _wrong_ answer, which beats a
   silently _empty_ one only in how long it takes to notice. The recipe that
   works, and that was run against this file before being published here:

   ````sh
   start=$(grep -n "<a distinctive string from the command>" FILE | head -1 | cut -d: -f1)
   awk -v s="$start" 'NR>=s{ if ($0 ~ /^ *```/) exit; sub(/^   /,""); print }' FILE
   ````

   **Read what it printed before you run it**: a trailing `\` on the last line
   means you truncated the command.

2. ⚠ **Several commands live inside numbered list items and are INDENTED by
   three spaces**, fences included. A range tuned to a flush-left fence will be
   off by one there.
3. ⚠ **Commands inside the § VOLATILE table are markdown-escaped**: a pipe is
   written `\|`. Running a cell verbatim is a syntax error. Unescape first —
   `sed 's/\\|/|/g'` — or retype the pipe. This applies to four of the nine
   rows.

---

## FOR THE HUMAN — re-orientation in one page

You will be cold too. This is what you decided and why it mattered.

**What the lens is.** A watch-the-scanner exercise for the `tokens` phase. The
learner's program is drawn **once, in place**, one span per input element. They
step a position forward and backward and the source **re-colours** to show what
became of each element — it became a token, it was set aside, or it evaporated.
**Nothing is asked and nothing is judged.** It exists for **silent prediction**:
the learner predicts what the next press will do, in their head, and presses to
see. Its sibling `spellme` asks; `scanme` shows.

**Why it earns its place.** `spellme`'s own twin records a doubt it cannot
answer — that a learner watching their answer land on the token tape is not
looking at the thing that evaporated. A learner with no claim to make **is**
looking at the source. That is this lens.

**Where it stands.** Six functions and one component were stubs. Two are built:
the gate (`applicability`) and the walk (`readScan`'s whole arm). Seventeen
increments remain, and the next one is small.

**The four decisions you made that bind the next session** are in § DURABLE →
Rulings. The one most likely to surprise you months out: you ruled that `scanme`
gets **registered in the built-in roster during Phase 1** so you can drive it in
the real sandbox, which supersedes the earlier ruling that registration was a
Phase-2 obligation. That has not happened yet — it is increment R, and it lands
only after the first component increment renders.

**Three things are parked and waiting on you** — § OWED items 4, 5 and 6. None
blocks resumption.

**What this campaign keeps teaching, stated once.** Every adversarial review
round here has shipped fresh findings — 11, then 8, then 20, then 5, then 1. Not
one round has been clean. Budget for that rather than being surprised by it.

---

## DURABLE — the rulings and rationale here do not expire

⚠ **Two things in this section are MEASUREMENTS wearing a durable coat, and both
had already moved by the time you read this**: the commit-ledger baseline
(labelled 13 rows, and captured before the commits that publish it) and the
rulings-census counts. They are kept here because the _commands_ beside them are
durable and the numbers are only there to diff against. **Treat every number in
this section as § VOLATILE.** An AR-5 raised this on 2026-09-16 after both had
rotted inside a single day.

### The commit ledger, and how to rebuild it rather than trust it

⚠ **A hand-written SHA list cannot name the commit that adds it, and this one
was already wrong once**: the Phase-1 launch prompt published four SHAs when the
tree held nine, omitting `300e6e19`, which substantively edited `README.md` and
`DOCS.md`. **Derive the list; do not copy it.**

```sh
git log --reverse --format='%h %ad %s' --date=short -- \
  src/lib/study-lenses/lenses/scanme/ \
  .planning-handoffs/scanme/ \
  .planning-handoffs/scan-stepper/
```

[measured 2026-09-16, that exact command, as a **baseline to compare against**,
not a list to reuse — 13 commits:]

```text
ef018a77 2026-09-04 docs: a launch prompt whose own commands did not return what it claimed
bbcb291e 2026-09-05 docs: the brief told the next agent to decline the case it exists to show
4c86618c 2026-09-05 docs: the redirect left the instruction it reversed sitting in the reading list
32c5312a 2026-09-06 docs: scanme 0.1 and 0.2, and the remainder claim AR-1 measured false in five places
184b5e98 2026-09-08 docs: the AR-1 fix round, and the eleven things the fix round itself broke
60821386 2026-09-09 docs: establish scanme's contract and architectural sketch — AR-2 PROCEED at round three
de2c0fc8 2026-09-09 docs: the AR-5 fix round — a commit body that named a home the tree did not have
29dd64ef 2026-09-09 refactor: retire dead cspell pragmas from the test files' comment channel
d81e6bff 2026-09-11 docs: the scanme Phase-1 launch prompt, and the two gaps a cold reader found in it
300e6e19 2026-09-11 docs: the context-free validator found five must-fixes, including a gate with no surface to run on
b07f0708 2026-09-11 docs: the launch prompt told the next session to run the checkpoint before ar-4, and DEV.md says after
c53920d5 2026-09-11 add: the scanme gate serves a stopped scan, because the arm is not what it tests
1fcabb82 2026-09-11 add: the walk is read from the published sequence, and a stopped scan is refused rather than mislabelled
```

⚠ **`29dd64ef` is a PEER's commit, not this campaign's**, and it edited **both**
scanme test files (it swept dead `cspell:ignore` pragmas; cspell is retired and
pragmas in test files are now violations). Any reviewer handed this changeset
needs it anyway.

**The commit bodies are the primary record.** They carry every ruling's grounds,
every measured number with its command, every declined reviewer proposal with
its reason, and every correction. `git show -s --format=%B <sha>` reads one.
Nothing in this file replaces them.

### Rulings — re-confirm freely, re-open none without the human

**Nine carried from Phase 0** live as dated parentheticals in five files, and
are quoted where they bind rather than only here. They are **not all human
rulings** and the distinction is load-bearing — each carries its own form in the
tree: `(human ruling …)`, `(delegated by the human …)`, or
`(adopted … under AR-N's challenge; not separately ruled)`.

⚠ **`git grep -n 'human ruling' -- '*scanme*'` UNDERCOUNTS.** The parentheticals
wrap, so a line-anchored grep misses every one that breaks mid-phrase. The
wrap-immune form, per file:

```sh
for f in README.md DOCS.md ux/wireframes.md types.ts core.ts; do
  printf '%s ' "$f"
  sed 's|^[[:space:]]*\*||' "src/lib/study-lenses/lenses/scanme/$f" |
    tr '\n' ' ' | tr -s ' ' | grep -o 'human ruling [0-9-]*' | sort | uniq -c
  echo
done
```

[measured 2026-09-16 by extracting that command from this file and running it —
**dated** rulings per file: README **13** · DOCS **4** · wireframes **1** ·
types **1** · core **2** — **add the printed rows up rather than reading a total
off this line**.

⚠ **The command strips a leading JSDoc `*` but NOT a leading `//`**, so a ruling
written as a wrapped `//` comment is **invisible to it**. That was measured on
2026-09-16, when a ruling homed beside `readScan`'s partial-arm guard vanished
from the count until the phrase was rewrapped to sit on one line. **Keep
`human ruling YYYY-MM-DD` contiguous on a single source line.** ⚠ It prints a
**thirteenth** README match with an **empty** date, because one line writes the
date before the phrase and the pattern's trailing `[0-9-]*` matches nothing.
That one is prose about an upstream ruling, not a home here.

⚠ **This count has now been wrong three times**: the Phase-1 launch prompt and
the first revision of this file both published README **11** — a total carried
forward without re-adding the rows the command prints — and the correction to 12
was itself outdated within the hour by the very commit that made it, which homed
two more rulings. **Run the command; never trust the total beside it.**]

The nine, in brief — **read them in the tree, not here**:

- **The gate does NOT test the `ok` arm.** A stopped scan that published its
  account is this lens's subject, not a reason to decline (2026-09-05). What
  declines is the absence of the sequence.
- **Both `scanme` and `spellme` explain a failed tokenization; the boundary is
  the TRIGGER** — scanme on passive arrival, spellme only after a misprediction
  (2026-09-05).
- **The lens EXPLAINS rather than relays, but the explanation is LIGHT** — "a
  sentence, not a panel", and the parse's visual clarity comes first
  (2026-09-08). The learner-worded sentence is the component's copy, written
  from the facts phase 2 carries; it is not a derived string.
- **Silent prediction is what the lens is for** (2026-09-08).
- **`n + 1` walk positions**; the position counts elements read; the current
  element is the one **most recently** read.
- **`scanme` is a built-in lens.** ⚠ See the 2026-09-11 ruling below, which
  changed _when_ registration happens.
- **The fate table is duplicated from `spellme`, not extracted**, and the copy
  is paid for by pinning **every** row by value. The extraction trigger is a
  **third** consumer.
- **One coordinate system**: the program's text is the only source of
  characters; the walk supplies boundaries, kinds and marks, **never**
  characters.
- **This lens does not audit the account it was given.** An inconsistent one is
  drawn as best it can be, never reported.

**Four taken 2026-09-11, at and after the Phase-1 launch.** Two govern process
and have no contract document to live in; **one was homed in `README.md` and
`DOCS.md` on 2026-09-16** and needs no further migration.

1. ⭐ **REGISTER `scanme` IN THE BUILT-IN ROSTER DURING PHASE 1** — the human's
   words: _"register it in study lenses then I can sandbox test it in context"_.
   **This supersedes the standing 2026-09-05 Phase-2 deferral**, and it takes
   none of the three options that were offered: there is **no sandbox
   injection**, because injected **and** registered puts one name on the roster
   twice and `joinLensRoster` throws by name. Obligations and ordering are in §
   The increment ledger → R.
2. **The fate-table `it.skip.each` is un-skipped AS ONE UNIT, under one AR-3.**
   Splitting it was refused: it scatters the ten-kind enumeration that makes a
   missing row visible, it mirrors `PinnedFateTable` in `types.ts` where the
   **related** totality is enforced by type, and it would be ten rewrites of a
   committed Phase-0 artifact rather than ten un-skips. ⚠ **They are not the
   same totality, and an earlier revision of this line said they were.**
   `PinnedFateTable` pins all **fourteen** `InputElementKind` members; the
   `it.each` covers only the **ten** token-tape kinds, and C3's four other
   `it.skip`s cover the trivia kinds. Do **not** "complete" the table by adding
   four rows to the `it.each` — every one of them asserts `token-tape`, which is
   false of `WhiteSpace`, `LineTerminator`, `Comment` and `HashbangComment`.
3. **One increment is one `describe`-cluster**, not one un-skip — 9 clusters in
   `core.test.ts` and 9 in `component.test.tsx`, each with its own AR-3, AR-4
   and commit, plus the registration commit. `ceremony: full` is unchanged; what
   this settles is what counts as an increment, not which reviews fire.
4. **`readScan` refuses a stopped scan rather than mislabelling it** — branch on
   `facts.tokens.ok` and throw
   `'scanme readScan: the partial arm is not implemented'`, rather than
   constructing a partial arm with fabricated `offset`/`message`. Taken at an
   AR-4 **PAUSE** on 2026-09-11; both alternatives were measured first and each
   passed all nineteen live tests, so the choice was about honesty, not tests.

### The work routing line, on every commit

```text
work: software · twin-doc: user · ceremony: full · prospective
```

`ceremony: full` is the human's, set 2026-09-08. **Never CHOOSE it and never
lower it** — transcribing the human's standing value onto every commit, as the
template below does, is required and is not "stating" it in the forbidden sense.
At `full`, AR-3 and AR-4 fire per increment and AR-5 at the end.
`twin-doc: user` means **both** `ux/` documents are canon — checking one and
generalizing is this family's twice-committed failure.

### The increment ledger — 2 done, 17 remaining

**Order rule:** within a `describe`, the file's order; across files,
`core.test.ts` before `component.test.tsx`.

| #      | `describe`                          | edits | implements                                               | 🔍  |
| ------ | ----------------------------------- | ----- | -------------------------------------------------------- | --- |
| ~~C1~~ | ~~`the gate`~~                      | ~~7~~ | ~~`applicability`~~ — **DONE `c53920d5`**                | no  |
| ~~C2~~ | ~~`reading the scan`~~              | ~~9~~ | ~~`readScan` whole arm~~ — **DONE `1fcabb82`**           | no  |
| **C3** | `the fates`                         | 5     | the kind→fate table (incl. the 10-row `it.each`)         | no  |
| **C4** | `the mark`                          | 6     | the mark predicate                                       | no  |
| **C5** | `the step`                          | 8     | `step`                                                   | no  |
| **C6** | `standing and the current element`  | 6     | `standingAt`, `currentIndex`                             | no  |
| **C7** | `a partial reading`                 | 10    | `readScan`'s partial arm: `offset`, `message`            | no  |
| **C8** | `splitting the tail`                | 10    | `splitTail`                                              | no  |
| **C9** | `Exceptions`                        | 2     | the precondition throw's message — ⚠ **see OWED 4**      | no  |
| **K0** | `the lens object`                   | 4     | **nothing** — all four already pass                      | no  |
| **K1** | `the DOM contract`                  | 10    | `ScanmeMain`: root, source section, spans, legend        | yes |
| **R**  | _(registration — no un-skips)_      | 0     | the built-in roster + the ruling's home                  | yes |
| **K2** | `Zero`                              | 4     | the empty-program surface, both control absences         | yes |
| **K3** | `the ends of the walk`              | 5     | back-control absence at 0, no current at 0               | yes |
| **K4** | `re-colouring in place`             | 7     | stepping: standing, current, position                    | yes |
| **K5** | `the fates on the surface`          | 5     | `data-fate` values, `data-marked` presence               | yes |
| **K6** | `a partial reading`                 | 12    | `data-reading`, the two tail regions, three absences     | yes |
| **K7** | `the end of the walk`               | 6     | forward-control absence at the last position; the stop   | yes |
| **K8** | `keyboard and assistive technology` | 3     | `<button>` elements; no `data-*` twin for `aria-current` | yes |

Core increments are **declarable no-checkpoint: pure core function** — the one
legitimate skip, and it must be _declared_ in the commit body, never silently
omitted. Every component increment plus R is user-observable and fires a 🔍
checkpoint, which **only the human may skip**.

**K0 is not really an increment.** All four of its remaining skips pass on the
committed tree with no implementation: `label` is `'step through the scan'`
(non-empty, and not equal to `name`), and the frozen literal carries exactly
`name · label · main · applicability · phase`, so `Object.hasOwn(…, 'config')`
and `…'recommend'` are both `false`. Land it as one bookkeeping edit with no Red
step, **declared as such in its commit body**.

#### Increment R — registration, and the order is load-bearing

R lands **after K1**, never before: until `ScanmeMain` renders, a registered
lens appears in the Tokens station and **crashes when opened**. It is its own
commit and touches four things beyond this module:

1. `src/lib/study-lenses/orchestrate/lib/composing/built-in-lenses.ts` — import
   `scanmeLens` and add it to the array. **Foreign module.**
2. `src/lib/study-lenses/orchestrate/lib/composing/tests/join-lens-roster.test.ts`
   — ⚠ **two expectations pin the roster BY VALUE and go red on registration**
   [measured 2026-09-11: line 10
   `expect(joinLensRoster([])).toEqual([parsonsLens, writemeLens])`, and the
   same list plus `highlight` at lines 82–86]. Both gain `scanmeLens`.
   **`orchestrate/` has a live peer session — re-check before editing.**
3. `lenses/scanme/README.md` § The lens object and `lenses/scanme/DOCS.md` § Out
   of scope — ⚠ **already corrected on 2026-09-16; do NOT go looking for a
   "registration is a Phase-2 obligation" sentence, because neither file says
   that any more.** Both now say registration lands _during_ Phase 1 and carry
   the dated `(human ruling 2026-09-11)` citation, so **ruling 1's end-state
   home already exists — do not re-home it.** What R owes them is a tense
   change, from "lands during Phase 1" to the past, and a re-read of each ⚠
   about double-registration against a lens that is by then actually on the
   roster.
4. `spiralearn/sandbox/orchestrate/index.mdx` — its prose enumerates what is
   mounted ("the two built-in lenses (parsons and writeme, in the Source
   station)"). `scanme` declares `phase: 'tokens'` and joins the **Tokens**
   station.

**What R does NOT break** [measured 2026-09-11]: `built-in-lenses.test.ts`'s
five assertions are shape-based rather than count- or content-based, and
`'step through the scan'` contains none of the ten terms
`orchestrate/has-machine-vocabulary.ts` flags, so the learner-facing-label gate
passes. `rail/tests/derive-stations.test.ts` builds its own lens objects and
never reads the real roster.

### The adversarial-review trail

| gate                              | rounds                  | outcome                                                           |
| --------------------------------- | ----------------------- | ----------------------------------------------------------------- |
| AR-1 (Phase 0)                    | PAUSE → CONSIDER        | 2 blockers, then 11 fresh findings in the fix round               |
| AR-2 (Phase 0)                    | PAUSE → PAUSE → PROCEED | 3 blockers moved the contract; 8 fresh findings                   |
| AR-5 (Phase 0)                    | PAUSE → fixed           | 2 blockers + 7 important; 20 fresh findings                       |
| context-free validation (Phase 0) | 5 MUST-FIX → fixed      | caught a mandatory checkpoint gate on a lens registered nowhere   |
| AR-3 / AR-4 (C1)                  | PROCEED / PROCEED       | no defect in the code                                             |
| AR-3 (C2)                         | CONSIDER                | ruled for Fake It on `fate`/`marked`; found the C9 fixture defect |
| AR-4 (C2)                         | **PAUSE** → CONSIDER    | the `reading` blocker; fix round then shipped 1 fresh finding     |

⚠ **THE FIX ROUND IS THE DANGEROUS ROUND. Every single one has shipped fresh
findings.** Re-verify with **the same reviewer** that raised the finding —
`SendMessage` to a completed `ar-N` resumes it with its context — never a fresh
spawn. **Never pass a `model` parameter** to an `ar-N`; the pins live in the
agent frontmatter.

### Findings carried forward — each is a place a cluster goes green for the wrong reason

These cost real review rounds to find. **Hand the named ones to the named
reviewer in its prompt.**

- ⛔ **`walkToEnd` hangs rather than failing, and K2 is how you get there.** The
  helper loops `while (control) { click; re-query }`. K2's "an empty program
  offers no forward control" is satisfied by the rule _forward absent iff the
  walk is empty_ — which never removes the control on a non-empty walk, so K7's
  five `walkToEnd` tests spin until the 5-second vitest default fires. **A
  timeout is not a clean Red.** Implement the rule at K2 as _absent at the last
  position_, with `n = 0` as its degenerate case, and say so in K2's AR-3.
- ⛔ **C3's ten-row `it.each` CANNOT GO RED, and it is the next increment.** C2
  ships `fate: 'token-tape'` for every element as a deliberate Fake It, and
  every row of the table asserts `fates.every((f) => f === 'token-tape')` — so
  all ten pass the moment they are un-skipped and **drive no implementation
  whatsoever**. Only C3's four scalar tests go Red [measured 2026-09-16 by
  temporarily un-skipping the whole cluster, running it, and restoring the file
  byte-identical: `Tests 4 failed | 26 passed | 42 skipped (72)`, the four
  failures being `a comment is set aside`, `a hashbang is set aside`,
  `whitespace is consumed` and `a line terminator is consumed`]. **Tell C3's
  AR-3 this explicitly**, and say it in C3's commit body rather than implying
  the table drove the fate derivation. It is the same class as the `the step`
  entry below, on a bigger artifact.
- ⚠ **`marked` has a TWO-increment blind window.** C3's ten-row `it.each`
  asserts only `.fate` and never reads `.marked`, so the blanket `marked: false`
  shipped in C2 survives **both** C2 and C3. A C3 review that scopes its
  Fake-It-residue check to C3's own diff cannot catch it. **C4 is the only
  increment that can. Tell C3's reviewer explicitly.**
- **`data-position` and `data-reading` are Fake-Itable across six clusters.** A
  component rendering a constant `data-position="0"` passes K1 through K6; K7 is
  the first test that forces it to `'7'`.
- **The component tests never triangulate delegation** — ⭐ **this is § OWED 9,
  not merely a trap; its resolution needs the human.** A component with its own
  inline `position ± 1`, a "scanned iff position > 0" rule, and `aria-current`
  fixed on index 0 passes **every** component test — nothing anywhere presses
  forward twice and checks that element 1 is current and element 0 is not. The
  core triangulators (`standingAt(3,3)`, `currentIndex(3) === 2`) bind
  `core.ts`, not the surface. **Carry this to AR-5 explicitly**; it is invisible
  at every increment.
- **`data-element-kind` is never value-asserted anywhere** — `!== undefined`
  admits `''`.
- **Two `the step` tests implement nothing in `step`** — the `run collapsing`
  pair asserts the scanning leaf's behaviour through `readScan` and went green
  when C2 landed. Declare that in C5's commit body rather than claiming they
  drove an implementation.
- **`step`'s tests obtain their count through the real `embody()`**, though its
  JSDoc says it takes a count precisely so it needs nothing else. A `readScan`
  regression reds `the step` for an unrelated reason.
- **Do not copy the sibling's gate, or its second guard.** `spellme`'s
  `applicability` tests `ok &&`; scanme's must not. `spellme`'s `readStream`
  throws on `!ok` **as well as** on the absent member — copying that reds all
  ten of C7.
- **Three mutants survive C2, and all three are gaps in the suite Phase 0
  committed** (assertion bytes are frozen during an un-skip): dropping the
  absent-member guard, dropping the partial-arm guard, and hardcoding `source`
  to a literal each leave 19/19 passing.

### Contract gaps — the tests demand these and the documents do not determine them

Raise each at its increment's AR-3 rather than deciding it silently.

- **The stop's copy has two variants and no test distinguishes them.**
  `ux/wireframes.md` draws "the scan stopped here" for the ordinary case and
  "the scan stopped before it completed anything" for the extent-0 case, with
  the ruling attached that it is **never** "before it read anything".
- **The legend's content and its conditionality are untested.** `README.md` § UI
  structure specifies "the three fates, plus the two partial-reading treatments
  **wherever the surface draws them**".
- **`offset: null` is documented in four places and reachable in none** — it
  cannot be reached through the `scanOf()` helper, because every acorn tokenizer
  error carries a position. Witnessing it needs a hand-built `Facts` fixture;
  the gate's decline tests show the technique (spread a real embodiment,
  override one stage — **no cast**).
- **An offset strictly _before_ the boundary is untested.** Only the coinciding
  case is covered.
- **`message` is never triangulated** — `length > 0` admits any literal.
- **Deep-freezing the pure layer's returns has zero tests**, though `DOCS.md` §
  Structural constraints requires it.
- **The tail spans must nest inside `<section data-scanme-source>`** — K6 reads
  that element's `textContent` and expects the whole program. The README shows
  it by indentation only.

### Conventions this campaign learned the expensive way

- ⛔ **`.every()` over a filtered array passes VACUOUSLY when the filter matches
  nothing, and the guard against it is live in the test C3 un-skips.** This
  module shipped one such test and **it is already guarded** — the fate-table
  `it.each` in `tests/core.test.ts` reads `fates.length > 0 && fates.every(…)`
  [measured 2026-09-16: that expression is at `tests/core.test.ts:153`]. **Keep
  the guard; it is not defensive redundancy, and removing it would be an edit to
  a Phase-0-committed assertion. Do not hunt a live defect here.** ⚠ This
  warning was carried by the Phase-1 launch prompt, was dropped when that prompt
  was absorbed, and was restored by an AR-5 on 2026-09-16 — it lands on the very
  next increment.

- **A claim corrected in one artifact and left standing in a neighbour** is this
  module's recurring defect, caught **three** times. The cure is a **flattened,
  comment-marker-stripped census across ALL module files, with positive
  controls** — strip leading comment markers, then `tr '\n' ' ' | tr -s ' '`,
  then grep. A single-line grep scoped to the file you just edited can only
  confirm.
- **Check a ruling's home with a per-file count BEFORE writing a commit body.**
  One body here named `DOCS.md` as a home the tree did not have, and a body
  cannot be amended.
- **An `ar-N` verdict is itself a claim.** Re-measure before acting. In this
  campaign an AR-3 predicted a mutant would die on one test and it died on two;
  an AR-4's proposed JSDoc fix was declined on a precedent the reviewer itself
  then verified and partly retracted.
- **Status prose leaves this module's source** — the sibling campaign made it a
  rule after measuring that every rotted comment there was a status sentence and
  no non-status comment rotted (`05e1cc2e`). Deferrals go in the commit body.
- **`core.ts` documents a CONTRACT throw and not a SCAFFOLDING throw** — it
  carries exactly one `@throws`, on `readScan`'s absent-member `TypeError`,
  while the `not implemented` stubs all throw and none documents it. Keep that
  distinction.
- **`unicorn/no-array-callback-reference` refuses a named callback passed to
  `.map`.** Use the inline arrow, which is `spellme/core.ts`'s own idiom for the
  identical operation.
- **Never `eslint --fix`.** After a pipe, `$?` is the tail's.
- **`markdownlint-cli2` needs `--no-globs` and a quoted file**; a bare argument
  is treated as a glob.
- **A commit body containing a bare markdownlint invocation, or the two-letter
  delete command, trips a PreToolUse hook.** Phrase around it.
- ⛔ **ALWAYS quote a heredoc delimiter** — `<<'EOF'`, never `<<EOF`. An
  unquoted one executes the backticks in a commit body and destroys exactly the
  quoted evidence in `[read:]` tags, silently, in a body that **cannot be
  amended**. Read the body back with `git show -s --format=%B <sha>`.
- **Spreading a `NodeListOf` is banned by a local lint rule** — `Array.from`.
- **`prettier` collapses whitespace inside an inline code span**, so a verbatim
  quote of an ASCII wireframe is silently rewritten on reflow. Quote a frame in
  a **fenced** block, which prettier leaves alone.
- **The shared worktree is busy.** Commit with a pathspec, in ONE shell
  invocation. A peer's `git add` has already swept this campaign's files into
  the index once. Never unstage theirs.

---

## VOLATILE — every number below is a dated baseline, and all of it is probably wrong now

**Measured 2026-09-16**, across several HEADs — the tree moved repeatedly while
these were taken, which is the point of the section rather than a caveat on it,
so **no single HEAD is claimed for the table**. ⚠ HEAD moved **twice** during
the session that wrote this, and **214** commits landed since this campaign's
first. Re-measure every row before trusting one.

| Fact                               | Value 2026-09-16                                                                | Command                                                                                                               |
| ---------------------------------- | ------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| the scanme suite                   | `Test Files 2 passed (2)`, `Tests 19 passed \| 112 skipped (131)`               | `npx vitest run --project unit src/lib/study-lenses/lenses/scanme`                                                    |
| un-skip budget remaining           | **102** `it.skip(` + **1** `it.skip.each` = 103 edits (component 56, core 46+1) | `git grep -ohF 'it.skip(' -- src/lib/study-lenses/lenses/scanme/tests/ \| wc -l`                                      |
| stubs still throwing               | `core.ts` **4**, `index.tsx` **1** — see the caveat below                       | `grep -c ": not implemented" src/lib/study-lenses/lenses/scanme/core.ts src/lib/study-lenses/lenses/scanme/index.tsx` |
| tsc under `lenses/scanme`          | **0** — the only number here that has never moved                               | `npx tsc --noEmit \| grep -c 'lenses/scanme'`                                                                         |
| tsc repo-wide (foreign debt)       | **9**, all under `aithor/`                                                      | `npx tsc --noEmit \| grep -c 'error TS'`                                                                              |
| whole-repo unit project            | `Test Files 8 failed \| 492 passed \| 8 skipped (508)`, `Tests 41 failed`       | `npx vitest run --project unit`                                                                                       |
| commits since the campaign's first | **214**                                                                         | `git rev-list --count ef018a77..HEAD`                                                                                 |
| node vs engines                    | **v20.11.0** against `>=22.11.0` — below the minimum, both tools run anyway     | `node --version`                                                                                                      |
| acorn                              | **8.16.0**                                                                      | `node -p "require('acorn/package.json').version"`                                                                     |

⚠ **The stub row's broad form lies by one.** `grep -c "not implemented"` returns
**5** for `core.ts`, but one of those is C2's partial-arm guard **inside an
implemented function**, not a stub. Four functions are genuinely unbuilt —
`splitTail`, `step`, `standingAt`, `currentIndex` — which is why the command
above is narrowed to `": not implemented"`. An earlier revision of this row
published 5 with the broad command, carrying C1's number across C2.

⚠ **The whole-repo failing-file count is UNSTABLE and must never be quoted.** It
moved 8 → 10 → 9 within one hour on 2026-09-09, and 9 → 8 between 2026-09-11 and
2026-09-16. None of the failures has ever been this campaign's. **Take your own
baseline before touching anything and compare later runs to that.**

⚠ **`orchestrate/tests/index.test.tsx` is a known flake** — re-run it **alone**
before reporting anything about it, and do **not** try to discriminate it by the
`getClientRects` TypeError, which corroborates nothing.

⚠ **The tsc repo-wide number moved under this session mid-increment** — measured
13 with four errors in `evaluators/lib/step-instrumentation/`, back to 9 within
the hour, because a peer's working-tree edits changed under two observers. Only
the scanme-local number reproduces.

---

## WAKE-UP CHECKLIST — assume total drift

Work top to bottom. **Do not skip a step because a number in § VOLATILE looks
plausible.**

**1. Governance, before anything else.** Read the repo-root `CLAUDE.md`; it is a
**router**. Check your model id against its qualifying list and read whichever
of `AGENTS.md` / `AGENTS.principal.md` it selects, **end to end**. Then `DEV.md`
§§ Incremental Development Workflow (Phase 1 especially), Adversarial Review
Protocol, Codebase Conventions, Testing Strategy, Sourced claims, Ruling
provenance, Shared-worktree git mechanics. **Governance may itself have changed
— read it, do not remember it.**

**2. Re-derive the commit ledger** with the command in § DURABLE. ⚠ If you
extract it with `sed -n '<a>,<b>p'`, the range will usually catch the **closing
fence** too, and bash then prints `unexpected EOF while looking for matching` on
stderr **after** the correct output. The output is still right; do not read the
noise as a failed command. ⚠ **DO NOT COMPARE ROW COUNTS against the baseline
there.** That baseline was captured before the commits that publish it, so it
was stale the moment it landed: 13 at capture, 15 once the mothball commits
landed, 16 after the commit that corrected this very sentence. **A row count
cannot be a drift alarm in a file that is itself a row.**

Use the self-locating form instead, which cannot rot:

```sh
git log -1 --format='%h %ad %s' --date=short -- .planning-handoffs/scanme/RESUME.md
```

**That is this campaign's last commit.** Every ledger row up to and including it
is this campaign's — **except `29dd64ef`, a peer's, flagged in § DURABLE** — and
**any row after it is someone else's**, so read that body before touching the
module.

⚠ **Two limits, both real.** A peer editing `RESUME.md` would make this name
_their_ commit; that is itself something you want to know, so investigate rather
than assume. And **this rule is exact only at a mothball boundary**, where the
last act was editing this file: eight of the ten commits in `de2c0fc8..0cfbb059`
never touched it. The moment you commit an increment that does not edit this
file — C3 is `core.ts` plus `tests/core.test.ts` and will not — the command
points at the previous commit and would read **your own work as someone
else's**. From then on, your own last commit is the boundary.

**3. Catch up on every dependency surface this lens consumes.** These are the
modules `scanme` reads, and a change in any of them can silently invalidate a
contract or a test fixture:

```sh
git log --oneline 1fcabb82..HEAD -- \
  src/lib/study-lenses/embody/ \
  src/lib/study-lenses/lib/scanning/ \
  src/lib/study-lenses/lenses/types.ts \
  src/lib/study-lenses/lenses/spellme/ \
  src/lib/study-lenses/orchestrate/lib/composing/ \
  spiralearn/sandbox/orchestrate/
```

[measured 2026-09-16: that command returned **4** rows, all of them `spellme`'s
— so a run that returns only `spellme` commits is the expected shape, and any
row touching `embody/` or `lib/scanning/` is the one to stop and read.]

Read the body of anything that touches `embody/derive-tokens.ts`,
`embody/types.ts`, or `lib/scanning/` — those three define the facts this lens
reads. ⚠ **`spellme` is live and moving**; expect its files to have changed, and
**do not edit them**.

**4. Re-measure every row of § VOLATILE**, in this order, and write your own
numbers down before touching code:

```sh
npx vitest run --project unit src/lib/study-lenses/lenses/scanme
npx vitest run --project unit                       # your own whole-repo baseline
npx tsc --noEmit | grep -c 'lenses/scanme'          # expect 0
git status --porcelain -- src/lib/study-lenses/lenses/scanme/   # expect empty
```

**5. Re-check dependencies through the committed test pins, not through prose.**
Do **not** read a version number and reason about it. Run the suites that
actually exercise the seam:

```sh
npx vitest run --project unit src/lib/study-lenses/lib/scanning
npx vitest run --project unit src/lib/study-lenses/embody
node .planning-handoffs/scanme/probe-fixture-kinds.mjs
```

The probe prints which acorn token each of **eight** of the fate table's **ten**
fixtures produces [measured 2026-09-16: the probe prints 8 rows against an
`it.each` of 10]. The two it does not cover are `IdentifierName` (`'x'`) and
`Punctuator` (`'a = b'`) — the two least likely to move, and the reason the
probe was written for the four late-added rows. **Do not read a clean probe run
as clearing all ten.** If acorn has moved and a fixture no longer produces the
kind its row names, C3's `it.each` will fail for a reason that has nothing to do
with this lens. ⚠ The probe prints **acorn's own labels**, not
`InputElementKind` values — the mapping lives in
`lib/scanning/derive-input-elements.ts`.

**6. Re-test every open external/platform question from zero.** Two are open and
neither has an answer that survives time:

- **Node is below the engines minimum** (v20.11.0 against `>=22.11.0`). Both
  `tsc` and `vitest` ran anyway throughout. **Re-confirm both still run; do not
  assume, and do not silently upgrade anything.**
- **The `unicorn/no-array-callback-reference` interaction** shaped `readScan`'s
  inline-arrow form. ⚠ **A clean `npx eslint` run on `core.ts` proves nothing
  here** — the file already uses the inline arrow, so it cannot fail. To
  actually answer the question, **mutate it**: copy the file, replace the inline
  arrow with a named callback passed to `.map`, run eslint, and restore. If the
  rule no longer fires, the idiom is no longer forced and the file may be
  simplified. This is the same mutation discipline § OPERATIONAL RECIPES
  prescribes, applied to a lint rule instead of a test.

**7. Re-read the module, whole, in this order**, before writing a line —
`README.md`, `DOCS.md`, `types.ts`, `core.ts`, `index.tsx`, both test files, and
**both** `ux/` documents (`twin-doc: user` makes both canon).

**8. Re-run the rulings census** (§ DURABLE) — from the **repository root**,
because the command's paths are root-relative — and compare to README **13** ·
DOCS **4** · wireframes **1** · types **1** · core **2**, plus one empty-dated
README match that is prose rather than a home. A changed count means someone
edited a ruling's home.

**9. Only then** open § OWED and pick up at increment C3.

---

## OWED — every item with its trigger and its ordering

Deferred is fine. Silent is not. **Nothing here blocks resumption except 1.**

1. ⭐ **AR-5 over the un-reviewed changeset.** **Trigger: this mothball boundary
   — it is being run now**, per the human's choice on 2026-09-16. Scope:
   everything after `de2c0fc8`, whose changeset was already AR-5'd. ⚠ **Derive
   the scope; do not copy a list** — that is this file's own § DURABLE rule, and
   an earlier revision of this very item broke it:

   ```sh
   git log --reverse --format='%h %s' de2c0fc8..HEAD -- \
     src/lib/study-lenses/lenses/scanme/ \
     .planning-handoffs/scanme/ \
     .planning-handoffs/scan-stepper/
   ```

   That includes **`29dd64ef`**, a peer's commit that edited both scanme test
   files — hand it to the reviewer even though it is not this campaign's, and
   note that `git log --reverse` returns it **first**, not in campaign order.

   ⚠ **A review record is frozen, so this one names a closed range rather than a
   self-locating command**: the AR-5 of 2026-09-16 covered
   **`de2c0fc8..0cfbb059`**. Both endpoints are fixed, so that answer cannot
   move. An earlier revision published a row count and a hand-copied list here
   instead — in the very item that says "derive; do not copy" — and it was stale
   before the commit carrying it landed. **The commit that recorded the review's
   response is NOT inside that range and was not itself reviewed; § OWED 2 is
   where that is owed.** **If this file still says "being run now" and no AR-5
   outcome is recorded here, the review did not complete and is owed before any
   further increment.**

   ✅ **OUTCOME — RAN 2026-09-16 over `de2c0fc8..0cfbb059`, verdict PAUSE,
   re-verified at CONSIDER, all findings resolved.** ⚠ **Commits after
   `0cfbb059` are OUTSIDE what it reviewed** — they carry the response to its
   own findings and to the context-free rounds. That is not a gap to close by
   re-running AR-5 here; it is what § OWED 2 already owes before any push. **Do
   not read this outcome as covering the whole campaign.** Two blockers (this
   file published a rulings count of 11 that its own command refutes at 12; §
   DURABLE held two measurements that had already rotted), six IMPORTANT and
   five MINOR. Every one is fixed in the commit that carries this line, and the
   fixes were re-verified by a second context-free reader. Read that commit's
   body for the full disposition. ⚠ **The review also confirmed the
   delegation-triangulation gap — now § OWED 9 — and found that a trap the
   Phase-1 launch prompt carried had been dropped from the loss ledger; it is
   restored in § Conventions.**

2. **AR-5 again before any push.** Trigger: the push gate. `main` has no
   upstream configured, and the unpushed backlog is far larger than this
   campaign — whoever holds that gate is deciding about hundreds of commits,
   most of them other sessions'. Re-measure it; never quote a number for it.
3. **AR-3 and AR-4 on every remaining increment.** Trigger: per increment, at
   `ceremony: full`. AR-3 after the un-skip goes red; AR-4 after self-review.
   Ordering within an increment: un-skip → AR-3 → implement → lint → refactor →
   AR-4 → quality checks → **🔍 checkpoint where user-observable** → commit. ⚠
   **The checkpoint runs AFTER `ar-4`, not before** — `DEV.md` § Sandbox
   Checkpoints puts it between quality checks and the commit.
4. ⛔ **C9's `Exceptions` fixture is broken, and it is the human's call.**
   Trigger: **before increment C9**, and it should be settled earlier because
   the context is in `1fcabb82`'s body. Both tests call `readScan({} as …)`,
   where `facts.tokens` is itself undefined, so a native `TypeError` fires
   before either explicit guard [measured 2026-09-11 by temporarily un-skipping
   them and restoring the file byte-identical: `the throw names the module`
   FAILS — "expected [Function] to throw error including 'scanme' but got
   'Cannot read properties of undefined (…'"]. The first test passes by
   **coincidence**, since a native property-access error is a `TypeError`.
   `applicability({})` throws for the same reason rather than returning `false`,
   so the fixture's name — "a scan the gate would have declined" — does not
   describe it. **Two resolutions, neither taken:** repoint the fixture at the
   well-formed-`Facts`-with-absent-member shape the gate's own decline tests
   already use (a change to test content Phase 0 committed, so the human's), or
   guard `facts.tokens` itself beyond what the type system or any live test
   requires (which `applicability` does not do, in the same file). `ar-4`
   recommends the first.
5. **`spellme/README.md` says "spellme is the only lens declaring the `tokens`
   phase", and that is FALSE** — two lenses declare it, and this campaign made
   it false. Trigger: the human's, any time. **Raise it; do not fix it unasked**
   — the launch brief ruled that sentence not this campaign's to touch, and a
   peer session was modifying seven `spellme/` files at the time.
6. **Whether the surface gains a polite live region announcing the current
   element's fate.** Trigger: the human's, and answerable at K8's checkpoint if
   not before. The contract forbids a _verdict_ region — nothing is judged — and
   deliberately leaves this open: `ux/user-journeys.md` item 7 says an attribute
   is not an announcement, and a screen-reader learner is currently told nothing
   about what became of anything. Adding one is a **DOM-contract change**.
7. **The 🔍 cadence.** Nine checkpoints — every component increment plus R — is
   the no-skipping default this campaign adopted. **Only the human may name a
   smaller one**, as the sibling's human did (a 2026-08-26 ruling naming five
   and declaring the rest no-checkpoint in advance). Trigger: before K1.
8. **`scanme-frames.tmp.cjs` at the repo root is untracked litter** the
   destructive-command hook blocks agents from deleting. Its content has been
   **promoted** to `.planning-handoffs/scanme/probe-fixture-kinds.mjs`, so the
   root file is now redundant. Trigger: the human, any time. ⚠ An earlier
   revision of this item pointed at the commit body for the command while that
   body pointed back here — **neither carried it**. The command, in full, and
   note that an agent cannot run it because the destructive-command hook blocks
   the tool call:

   ```sh
   rm /Users/master/Documents/0-teach-code/0-spiralearn/0-curriculum-committee/0-curricula/scanme-frames.tmp.cjs
   ```

9. ⭐ **THE COMPONENT SUITE NEVER TRIANGULATES DELEGATION, AND THE FIX NEEDS
   YOU.** **Trigger: before increment K4**, and ideally at the same time as item
   4, since both ask the same question — may a Phase-0-committed test be edited?
   A `ScanmeMain` that never calls `core.step`, `core.standingAt` or
   `core.currentIndex` — using an inline `position ± 1`, a blanket "scanned iff
   position > 0", and `aria-current` pinned to index 0 — **passes every one of
   the 59 component tests** [confirmed independently by AR-5, 2026-09-16, by
   walking all 59 against that implementation]. The reason is mechanical:
   `forward(container)` is called **exactly once** in every test that then reads
   standing or currency, and at position 1 "first element" and "most recently
   read element" are indistinguishable. The only multi-press helper is
   `walkToEnd`, and no test reads `aria-current` after it.

   What it costs: `DOCS.md` § Structural constraints' two-layer rule is enforced
   by **zero** tests, and `README.md`'s central claim that the current element
   is the one **most recently** read has no surface witness — which is the whole
   reason `currentIndex` exists.

   **Two resolutions, neither taken:**
   - **(a)** Add two presses and four assertions to `re-colouring in place`:
     after `forward; forward;`, element **1** is `aria-current` and element 0 is
     not, element 1's standing is `scanned` and element 2's is `unscanned`.
     Cheapest possible triangulation — and **a change to test content Phase 0
     committed**, so it is yours.
   - **(b)** Leave the suite frozen and make K4's AR-4 prompt name the
     delegation as a read-the-source obligation. Cheaper, but an AR reading
     source is not a regression test and it does not survive to increment 20.

   AR-5 recommends **(a)**, on the ground that (b) is what the suite already
   implicitly relied on and is what let this reach the mothball undetected.

10. ⭐ **THE CONTEXT-FREE VALIDATION OF THIS FILE** — the Non-Negotiable
    Invariant **"Validate every handoff with a context-free agent"**. ⚠ **Cite
    it by name, never by number**: it is invariant **11** in `AGENTS.md` and
    invariant **12** in `AGENTS.principal.md`, and this campaign's agents route
    to the latter — where 11 is a different rule entirely. Its own text says
    _"This step is routinely skipped — writing the handoff feels like finishing,
    so the validation never runs. Do not skip it."_ **Only the human waives
    it.** **Trigger: any material edit to this file, before the session that
    made it ends.**

    ✅ **RAN TWICE on 2026-09-16, and the second run was not cheap.** Round 1,
    against the first revision, returned **seven MUST-FIX** — every one
    confirmed by re-measurement and fixed. Round 2 was **killed twice by
    infrastructure errors mid-run** and reported nothing both times; a partial
    run is not a validation, so it was re-run rather than counted. It then
    completed against `0cfbb059` and returned **seven more MUST-FIX**, of which
    three were already fixed by a commit it had not seen and four were live.

    ⚠ **An earlier revision of this item claimed round 2 had completed while the
    HEAD commit's own body still listed it under NEXT** — the document
    presenting as discharged an obligation its own primary record said was owed.
    Caught by round 2 itself.

    ⚠ **This file was materially edited AFTER round 2 reported**, to fix those
    four. **That edit is not itself context-free validated.** Budget for
    findings rather than hoping past them: across this campaign the tally is 5 ·
    7 · 7 for context-free passes and 11 · 8 · 20 · 5 · 1 · 8 · 13 for
    adversarial rounds — **not one clean**. **If you materially edit this file,
    run it again.**

---

## OPERATIONAL RECIPES — assume nothing is running

**Nothing from this workstream is running.** No dev server was ever started by
it: both Phase-1 increments were pure-core and declared no-checkpoint, so no
sandbox checkpoint was ever reached.

**Run the module's tests:**

```sh
npx vitest run --project unit src/lib/study-lenses/lenses/scanme
```

Read **all three** summary lines — `Test Files`, `Tests`, and `Errors`. An
unhandled error fails the FILE while every named test still reports passed.

**Per-file quality checkpoints** (the compound `npm run lint` does not forward
file arguments):

```sh
npx eslint <file.ts|file.tsx>
npx markdownlint-cli2 --no-globs "<file.md>"
npx prettier --check <files>
npx tsc --noEmit | grep -c 'lenses/scanme'
```

**Commit, pathspec-protected, in ONE shell invocation:**

```sh
git add <explicit paths>
git diff --staged --name-only
git commit --no-verify -F - -- <the same paths> <<'EOF'
subject line

work: software · twin-doc: user · ceremony: full · prospective

body…
EOF
```

Then **read the body back**: `git show -s --format=%B HEAD`.

**Start the dev server** (only needed from increment K1 onward):

```sh
npm start
```

Then `http://localhost:3000/spiralearn/sandbox/orchestrate`. ⚠ Until increment R
registers the lens, **`scanme` appears nowhere on that page**.

**Two programs worth driving at any checkpoint:** `const x = 1; // hi` (a whole
reading — **ten** spans, the comment set aside in place, the space evaporating
on press two) and `const x = 1; "` (a partial reading — the walk ends on `;`,
the space drawn as read-with-no-fate, the quote reached by nothing, and the stop
appearing only at the last position).

⚠ **What a Phase-1 checkpoint CANNOT do, so an unstyled surface is not read as a
verdict on the design.** `scanme.css` does not exist and `DOCS.md` § Modules
marks it **Phase 2**, so `white-space` defaults to `normal`: every whitespace
run collapses, and a space with no width cannot be drawn as evaporated — which
`README.md` calls this lens's central moment. A checkpoint can judge control
presence and absence, region structure, the stop's arrival and keyboard reach.
It **cannot** discharge any of the three questions `ux/wireframes.md` defers to
a running surface: whether standing and fate can share one strip, how a fate
draws on a multi-line `LineTerminator` span, and whether a colour change needs
motion to be noticed. **Pulling the stylesheet into Phase 1 is the lever if
those answers are wanted, and it is a `DOCS.md` contract change.**

**Mutation-test before publishing a claim about coverage.** Copy the file, patch
one value, re-run, restore, and `diff` to confirm the restore. This campaign
found three surviving mutants that way, and caught an AR-3 whose predicted count
was wrong.

---

## WHERE TO READ, AND IN WHAT ORDER

**Every unqualified `lenses/…` path is relative to `src/lib/study-lenses/`.**

1. `lenses/scanme/README.md` — the walk, the vocabulary, the DOM contract, the
   edge cases.
2. `lenses/scanme/DOCS.md` — the sketch the Refactor step is held against, and
   the Mermaid `## Data flow`.
3. `lenses/scanme/types.ts` — the contract.
4. `lenses/scanme/ux/user-journeys.md` **and** `ux/wireframes.md` —
   `twin-doc: user`, so **both are canon**.
5. `lenses/spellme/` — the sibling. ⚠ **Live and moving; do not edit it.**
6. `lenses/parsons/` and `lenses/writeme/` — the house component shape and the
   scoped stylesheet.

⚠ **`src/lib/study-lenses--deprecated-architecture/` also contains `lenses/`
with `parsons/`, `writeme/` and more. It is a different architecture and nothing
in it is precedent.** Every `lenses/…` reference here resolves in the LIVE tree
only.

---

## WHAT THIS FILE REPLACED

**Four** planning artifacts — in three bullets, because the last names two files
— were absorbed into this one and tombstoned on 2026-09-16. Each tombstone
carries its own `git show` recovery command, and the absorption ledger —
absorbed-verbatim / adapted / dropped-as-discharged, with each item's surviving
home — is in the mothball commit body.

- `.planning-handoffs/scanme/PHASE-1-LAUNCH.md` — the Phase-1 launch prompt.
- `.planning-handoffs/scan-stepper/BRIEF.md` — the Phase-0 launch brief, already
  described by its successor as "history, not instructions".
- `~/.claude/plans/planning-handoffs-scan-stepper-brief-md-idempotent-hopcroft.md`
  and `~/.claude/plans/read-planning-handoffs-scanme-phase-1-la-parsed-cake.md`
  — two home-directory plan files, outside the repository and invisible to
  `git grep`. **A ruling that lives only in a plan file does not exist.**
