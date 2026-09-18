# Wave 3 — UX: one anatomy, disclosure, breadcrumbs, focus

Read `WAVE-2.md` and `protos/BRIEF.md` first; everything in them still binds.

## What was measured, and why this wave exists

```
7,416 lines of proto chrome   vs   4,617 lines of the actual pictures
22+ independently invented idioms for the same five widgets
3 of 11 protos have any disclosure/collapse at all
7 of 11 deal in SexpPaths; none show one the same way
```

Eleven exercises grew eleven visual languages, and there is now more code in the
frames than in the paintings. Two protos said the diagnosis out loud without
naming it: `balance` shipped seven simultaneous surfaces and its author wrote
that it "may just read as busy"; `build-the-view` shipped 886 lines of surface
and had to tell the reader to move a slider to 100 before it looked like
anything. **Neither is a content problem. Both are disclosure problems.**

## The four moves

### 1. `ViewProperties.focus: SexpPath | null` — draw only this subtree

One mechanism, four problems: the information hiding the family had none of; the
fix for a picture that does not fit (`pairs` measured **994px** on
`(define (fact n) …)`); contract gap #2, the "reveal this path" channel
`tree-render` lost; and the thing that makes a breadcrumb **load-bearing** rather
than decorative — the trail is how a learner gets back out.

A view that honours it draws the focused sexp as its root. A view that cannot
draws the whole picture and **emphasises** the focus rather than silently
ignoring it.

### 2. `View.legend` — how to read this picture, owned by the view

A legend belongs to the picture, not to eleven exercises re-explaining it.
Switch the view, the legend switches; add a view, every exercise explains it for
free. `pairs` and `icicle` both arrived with no way in.

### 3. `harness/shell/` — one anatomy

```tsx
import { Exercise, PathTrail, Disclosure, Knobs } from '../../harness/shell/index.js';
```

Fixed regions, always this order, so the eye lands in the same place every time:

| region | rule |
| --- | --- |
| **task** | ONE imperative sentence. Always visible. What to DO, not what this is. |
| **status** | one line of state — progress, streak, what is left. |
| **stage** | the picture. Everything else is subordinate to it. |
| **feedback** | transient, one at a time, always the same place. Detail goes in its `detail` disclosure, never dumped. |
| **controls** | the exercise's knobs. **Collapsed.** |
| **help** | how to read this, why it is asked. **Collapsed.** |

`<Exercise>` renders all of it. You pass content, never chrome. **Delete your own
pills, chips, bars, notes and legends** — that is the point of the wave, not a
side effect of it.

### 4. Declared knobs replace the bare slider

This is **finding #1** made concrete, and six protos earned it: `slot-fill` needs
blanked-count and source-hidden as separate axes; `match-the-code` needs
edit-count and parting-depth; `shape-match`'s slider is a dead 4-band step.

```ts
{ kind: 'range', name: 'blankRatio', label: 'blanks', min: 0, max: 100, value: n,
  describe: (v) => v === 0 ? 'nothing hidden' : `${v}% of leaves hidden` }
```

**Every knob carries `describe`.** The number was never the problem; the
unexplained number was. The harness's global `difficulty` still arrives — map it
to a sensible default for your knobs, then let the learner take over.

## Rules

- **The shell is not optional and not a suggestion.** An exercise that keeps its
  own frame defeats the wave.
- **Nothing that was working may stop working.** Distractor engines, grading,
  divergence readouts, caret leniency, gates — untouched. This is a re-frame.
- Keep every measured property: no lexeme in skeleton mode, no leak from source
  into a synthetic drawing, `views.filter((v) => !v.needsSource)` where the
  source is hidden, never a hardcoded view list.
- `node harness/check.mjs` carries three standing invariants (`ruling
  injection`, `skeleton determinism`, per-proto renders). All stay green.
- **Use a uniquely-named scratchpad subdirectory.** It is shared, and it has
  silently overwritten several agents' files already.

---

## 5. The projection axis — added mid-wave, human ruling

**Cons is not a view. It is a second answer to the same source.** Shipping
`pairs` as one entry in a flat list of twelve hid that, and hid the comparison
that matters: **`(1 2 3)` as a flat three-child node beside the same source as a
right-leaning chain of pairs, in the same drawing style.** That is the substance
of SICP chapter 2, and no single view can show it.

So the picker is **two levels**, and every exercise gets both:

```tsx
import { ViewPicker } from '../../harness/shell/index.js';

<ViewPicker
  views={views} view={view} selectView={selectView}
  projection={projection} selectProjection={selectProjection}
  hideSource={/* true when your exercise withholds the text */}
/>
```

`projection` and `selectProjection` are new on `ProtoProperties`. Pass them
through; **do not build your own picker** — `ViewPicker` handles disabling views
that cannot draw the chosen projection, and filtering out source-drawn views when
you hide the source.

**The harness does the hard part for you.** When `cons` is chosen it substitutes
the tree (`consAsSexp` — a pair becomes the two-element branch `[car, cdr]`, the
empty list the leaf `'()'`) and **re-keys every path you handed down** — hover,
selection, focus, marks, blanks — by span+kind.

**What you must know about that translation:** it is honest, not total. Measured
in the gate: **111 paths translate (98.2%), 2 are refused, 0 are wrong.** The
refusals are `.` leaves — the cons surface consumes the dot as syntax and gives
it no node. A refused path is **dropped, never guessed**, because a
mistranslated mark puts a learner's target on the wrong cell silently. If your
exercise can target a `.`, say so when the projection changes rather than
letting the target vanish.
