<!-- cspell:ignore scheming servedir -->

# sandbox

**A live bench for the Scheme lenses.** Type a program or pick one from the
corpus, and watch what the lenses and their shared drawings actually do with it:
slot-fill, each part of the drawings' shell, the chosen drawing, the whole
exercise driven by a stand-in lens, and the see-the-tree lens. Each part shows
its real output; a part that throws shows its message in place.

**Written for:** the developer at this machine. No learner sees it. Nothing here
is published or registered with the orchestrator; only its own tests run in CI,
with the unit project.

```bash
node src/lib/study-lenses/languages/scm/lenses/sandbox/dev-server.mjs
```

It prints a URL: `http://127.0.0.1:5182/`, this machine only. Port 5182 is this
bench's; the sibling Scheme benches take their own. Nothing is written to disk:
the bundle is built in memory and served from there. Save any file the bundle
imports, or edit a corpus program, add one, or move one between level
directories, and the bundle rebuilds; the page reloads on each rebuild whose
bundle changed, as the sibling benches' pages do — a save that changes nothing
the bundle holds, such as a comment, rebuilds without a reload.

**Built so far:** the bench itself — its harness, its controls, its probes and
slot-fill — every drawings probe: the disclosure, the knobs, `tree`'s legend,
the path trail, the drawing picker, the `tree` drawing in its direct panel, and
the exercise with its source pane — and its see-the-tree probe.

## Where this sits

`languages/scm/lenses/sandbox/` — beside the lenses it mounts, in
[`../README.md`](../README.md). It reaches:

- [`../slot-fill/`](../slot-fill/README.md) and
  [`../see-the-tree/`](../see-the-tree/README.md), each through its `index`
  alone, with the Scheme module,
  [`../../embodiments/scm/`](../../embodiments/scm/README.md), for the courier's
  moves;
- [`../components/drawings/`](../components/drawings/README.md) — its types, its
  shell's files one by one (the shell has no `index`), and `tree` through
  `tree/index`;
- the skimmer, [`../../lib/skimming/`](../../lib/skimming/README.md), for the
  program's skim, and the shape helpers' types,
  [`../../lib/shapes/`](../../lib/shapes/README.md);
- the lens and embodiment contracts,
  [`../../../../contracts/`](../../../../contracts/lenses/README.md), for the
  courier's moves.

Each reach goes up or across: the drawings' types and shell files sit on the
`components/` shelf beside this directory, the skimmer and the shape helpers on
the language's `lib/` shelf.
`npm run test -- eslint-rules/tests/study-lenses-shelves.test.ts` checks those
shelf reaches; that slot-fill, see-the-tree and `tree` are entered only through
their `index` is the index door's rule, and no check here enforces it.

## Ubiquitous language

Inherited unchanged from the drawings' glossary
([`../components/drawings/README.md`](../components/drawings/README.md) §
Ubiquitous language): _drawing · shell · region · stage · feedback · target ·
ghost · mark · knob · legend · trail · announce · channel · needs · source
facts_. The shape helpers' words — _shape · path · skeleton · focus_ — are
inherited through it.

| term                 | means                                                                                                                                                                                                                                                                                               |
| -------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **bench**            | this module: a page for looking. ⚠ Not a _sandbox_ in the mutation tester's sense, and not a test                                                                                                                                                                                                   |
| **panel**            | one bordered part of the bench's page, each mounting one thing. ⚠ Never a _region_ — that is the shell's word for one of its six bands, and the exercise panel shows all six inside one panel. ⚠ Not the orchestrator's _phase panel_ either                                                        |
| **probe**            | how a panel mounts its thing: the calls it needs and the render, both in a React root of its own, so that a part that throws — a stub saying "not implemented" — shows its message in its own panel and takes down nothing else                                                                     |
| **harness**          | the bench's stand-in lens: it holds a lens's state, hands the shell what a lens would, and hears back what the learner pointed at. ⚠ **Not a lens** — it has no applicability and no main, and no orchestrator can mount it                                                                         |
| **harness state**    | everything the harness holds: the program and its pick, whether the tree is handed as a synthetic tree, the shape, the mode, the chosen drawing, the lens's needs, the paths it hands down — always in the elements grammar — the fixture knobs' values, its own feedback, and the display settings |
| **harness event**    | one thing that happened to the harness: a control moved, or the shell reported a hover, a selection, a focus, a knob, a drawing or a shape                                                                                                                                                          |
| **initial state**    | the harness as the bench first opens, and after **reset**: `(1 2 . 3)`, the elements shape, full mode, `tree`, every shape and channel needed, nothing handed                                                                                                                                       |
| **pick**             | the corpus program the text came from, named `level/file`; typing in the text box drops it                                                                                                                                                                                                          |
| **corpus picker**    | the program panel's list of corpus programs. ⚠ Not the drawings' _picker_, the shell's choice of drawing                                                                                                                                                                                            |
| **fixture knobs**    | three knobs the harness declares only so the shell's knobs can be watched — a range, a toggle and a choice — controlling nothing                                                                                                                                                                    |
| **stand-in drawing** | a labelled fake drawing — its label begins `stand-in:` — that differs from `tree` in exactly one capability, so the picker's leave-out and disable rules can be watched while `tree` is the only real drawing. Its picture prints what it was handed                                                |
| **direct panel**     | the panel that draws the chosen drawing without the shell, from the gathered source facts, so a drawing can be watched before the shell's stage exists                                                                                                                                              |
| **pointer**          | the direct panel's own hovered and selected paths, in the grammar of the shape on screen; empty again whenever the shape or the program changes                                                                                                                                                     |
| **corpus program**   | one `*.scm` file under `spiralearn/scheming/<level>/`, read when the bundle is built; its directory is the level it is written for                                                                                                                                                                  |
| **kept state**       | the harness state as stored in the browser's session storage, so a reload after a save shows the same program, settings and marks                                                                                                                                                                   |
| **courier's moves**  | what a host does before mounting a generic-form lens: ask the Scheme module whether it serves the program, build the embodiment, check the lens's gate — the moves `src/pages/slot-fill-preview.tsx` and `src/pages/see-the-tree-preview.tsx` make                                                  |

## What the page shows

Two control panels, then the probes:

- **Program** — a text box and the corpus picker, listing every corpus program
  as `level/file`. Picking one fills the text box; typing drops the pick.
- **Harness** — the shape, the mode, the chosen drawing; the lens's needs (the
  shapes it offers, whether it shows the source, whether it needs a shape-only
  skeleton, the channels it uses); whether the tree is handed with its source or
  as a synthetic tree; the display settings; the harness's own feedback message
  (to watch it share the feedback region with the shell's announcements); the
  focus, selection and hover as paths; an annotation adder (`at` a path, or
  `before` a parent and an index); **clear**, which drops every handed path, and
  **reset**, which returns to the initial state.
- **Probes**, one each: the shell's disclosure, its knobs (the fixture knobs),
  the chosen drawing's legend, the path trail, the drawing picker, the direct
  panel, the whole exercise, slot-fill and see-the-tree. The bench's drawings —
  `tree`, then the stand-ins — are one fixed list, and the fixture knobs are
  made from the harness state alone; neither depends on the program, so the
  harness panel and every probe read them without skimming it.

**The harness keeps every path in the elements grammar**, as a lens does: the
shell crosses them into the shape on screen and back, so switching to cons and
back restores every mark by construction. A **program change clears every handed
path** — a path names a node of one program and means nothing in the next.

**The direct panel crosses nothing.** It hands the drawing the harness's
annotations and focus only while the shape on screen is the elements shape, and
keeps its own pointer: a cons path a drawing reports there never reaches the
harness, whose paths are all in the elements grammar. And it is mounted afresh
for each shape and each program, so its pointer starts empty: a path it held
under cons never reaches the drawing under elements, nor one from an old program
a new one. Crossing is the shell's work, watched in the exercise panel.

**Slot-fill** is mounted after the courier's moves, keyed by the program, so a
new program starts a new board. Where the Scheme module does not serve the
program or the lens's gate refuses it, the panel says which refused; where the
module's build answers with a promise, the panel says the bench did not wait for
it.

**See-the-tree** is mounted the same way, after slot-fill, and says the same
refusals with its own name. Its panel is the lens itself: the harness hands it
the program and nothing else — its shape, mode, drawing, knobs and pointing are
the lens's own, and none of them reaches the harness. Keyed by the program, a
new program starts it afresh, with nothing lit and no trail.

**The stand-in drawings sit in the harness's drawing list after `tree`.** Each
one shows one of the picker's rules: `stand-in: on source` is left out where the
source is hidden or the tree is synthetic; `stand-in: skeleton reads spans`
where the lens needs a shape-only skeleton; `stand-in: no ghost` where the lens
uses ghosts; `stand-in: elements only` is disabled under cons.

**The harness state is kept** in session storage under `scm-lenses-sandbox`, so
the reload after a save shows the same program, settings and marks. Kept text
that does not read as a harness state — storage cleared, or written by an older
bench — gives the initial state instead; **reset** does the same by hand.

## The checkpoints it is built for

Each part of the drawings, when it lands, is looked at here. What to do, and
what to expect:

| part                  | do                                                                                           | expect                                                                                                                                                                                                            |
| --------------------- | -------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| the bench itself      | run the server, open the URL                                                                 | slot-fill shows a board; the corpus picker lists every corpus program                                                                                                                                             |
| disclosure            | open and shut it                                                                             | it starts shut, opens and shuts                                                                                                                                                                                   |
| knobs                 | move the range knob                                                                          | its description changes with its value                                                                                                                                                                            |
| legend                | read the legend probe                                                                        | `tree`'s legend                                                                                                                                                                                                   |
| path trail            | set a focus                                                                                  | one named step per position, the head named "head"; a click on a step sets the focus                                                                                                                              |
| drawing picker        | untick source shown; tick shape-only skeleton; drop ghost from the channels; switch to cons  | the matching stand-in is left out — `stand-in: no ghost` appears once ghost is dropped — or disabled; a chosen one disabled stays selected and greyed                                                             |
| `tree` (direct panel) | pick a corpus program; switch mode and shape                                                 | the program drawn; skeleton uncoloured; the cons tree                                                                                                                                                             |
| the exercise          | `(1 2 . 3)`: mark the dot (`$.0.2`), switch to cons, then back                               | under cons the feedback names `tree, in the cons shape`; back in elements the mark returns; with source shown, hovering the text lights its node and hovering a node lights its text, the pane beside the drawing |
| see-the-tree          | type `(define (square x) (* x x))`; hover a box; click it; type `(define (square x) (* x x)` | the box's text lights and the status describes it; the box becomes the whole picture and the trail appears; the new program starts afresh, with a mark, an underline in the text and the failure message          |

## What it is not

**It is not a test.** The page gates nothing. The modules' own suites say
whether they are correct; the bench is for looking. Its own pure functions are
tested like any others.

**It is not a lens and not an orchestrator.** The harness plays a lens's part
for the shell, and the slot-fill and see-the-tree probes play a host's; none is
registered anywhere.

## Stated limits

- **Two strings no check sees.** The dev server's bundle entry is a string
  resolved against this directory, and the corpus path is built by climbing to
  the repository's root; neither `tsc`, eslint nor a test reads them. After a
  move, run the server and watch for an esbuild resolve error or an `ENOENT`.
  Everything past the entry is a TypeScript import every check reads.
- **The courier's moves are written three times** — here, in
  `src/pages/slot-fill-preview.tsx` and in `src/pages/see-the-tree-preview.tsx`.
  A change to how a host opens a generic-form lens is made in all three.
- **The corpus reading is written three times** — this bench's dev server, the
  levels bench's and the evaluators bench's
  ([`../../evaluators/sandbox/`](../../evaluators/sandbox/README.md)) each
  bundle the corpus as `{ level, file, source }`. A change to the corpus's
  layout is made in all three.
- **A new level directory** is picked up by watching the corpus root; only
  programs edited, added, or moved between existing level directories were
  measured to rebuild without a restart.
- **Some programs end the page.** A long run of `'` before a form exhausts the
  reader's or the skimmer's heap rather than throwing, so no panel can catch it;
  a long run of `#;` overflows the stack, a throw each panel shows in its own
  place. The numbers are the Scheme module's,
  [its README § Stated limits](../../embodiments/scm/README.md#stated-limits).
- **A probe's own tests render outside `act`.** Inside `act`, React rethrows a
  child root's error instead of reporting it to the root's error callback, so a
  probe tested inside `act` would never show its message.
- **The probe was measured in jsdom, not in a browser.** The bench's first look
  in the browser is where a difference would show.

No `ux/` twin: the bench has no learner, and its page is described above.

## Navigation

- Parent: [`../README.md`](../README.md) — the Scheme lenses.
- Architecture and data flow: [`DOCS.md`](./DOCS.md).
- What it mounts: [`../slot-fill/`](../slot-fill/README.md),
  [`../see-the-tree/`](../see-the-tree/README.md),
  [`../components/drawings/`](../components/drawings/README.md).
- A sibling bench, the pattern this one follows:
  [`../../sandbox/`](../../sandbox/README.md) (the reader).
