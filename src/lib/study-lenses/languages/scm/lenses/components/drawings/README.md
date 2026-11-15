<!-- cspell:ignore skimming scheming sexp sexps icicle skyline treemap radial -->

# scheme-drawings

**The shared Scheme drawings and their shell.** Eight pictures of one tree, the
fixed anatomy every Scheme lens seats them in, and the contract between the two
— the shared React that keeps nine lenses from each painting their own picture
of the same program.

**Written for:** a lens author who has a tree and needs it on screen. Nothing
here knows what question a learner is being asked; that belongs to a lens.

## Where this sits

`languages/scm/lenses/components/drawings/` — a member of the Scheme lenses'
`components/` shelf, [`../README.md`](../README.md). The pure shape helpers it
stands on are at [`../../../lib/shapes/`](../../../lib/shapes/README.md), on the
language's own `lib/` shelf.

⚠ **This module was established under a different layout and moved here by a
path-only transport**, which re-pointed every reference and changed no prose.
The name `drawings/` is the human's choice between two proposals.

**What the move changed, and it is more than a path.** This module used to sit
in the generic `lenses/lib/`, a `lib/` shelf whose rule is **React-free**, and
it held that shelf's one scoped exemption. It now sits on a `components/` shelf,
which holds React more than one importer uses, each member's core logic in plain
TypeScript tested apart from its React view (the package README's glossary,
_shelf_; [`../README.md`](../README.md)). So the exemption is **moot**: there is
no rule here to be excepted from. It was removed from the generic
`lenses/lib/README.md` as moot (the human's answer, 2026-11-13). The rule's
reason is kept below, because it is measured.

⚠ **Two directories are spelled `lenses/lib/`** — the generic one, which holds
`js-keywords` and `snippet-free-autocomplete`, and the Scheme lenses' own
[`../../lib/`](../../lib/README.md), which holds nothing yet. A reference to
"lenses/lib" is ambiguous without its prefix.

**The reason the exemption recorded, kept because it is measured** (it was
scoped to this one subtree): **6,680 lines of shared React serve nine Scheme
lenses, and the alternative is nine copies.** The prototype bench measured what
that costs — **7,416 lines of per-lens chrome against 4,617 lines of actual
pictures, and 22+ independently invented idioms for the same five widgets.**

**What the move did NOT change:**

- **Cross-lens** — satisfied **prospectively**. Nine Scheme lenses will consume
  this, against a roster of nine; one does so far (slot-fill draws no drawing;
  see-the-tree seats `tree`, mounted by its demo page).
- **The shape helpers stay React-free.**
  [`../../../lib/shapes/`](../../../lib/shapes/README.md) imports no React, not
  even `ComponentType` as a type, and nothing here relaxes that.
- **Leaf-level** — holds. Every module here imports downward into
  [`../../../lib/shapes/`](../../../lib/shapes/README.md) and sideways into
  React, and nothing here imports from embody, the orchestrator, or any lens.

## Why this exists

It was **measured into existence**, not designed. A disposable prototype bench
built eleven Scheme exercises and eleven drawings, and every exercise grew its
own frame around its own picture. The bench measured the cost:

- **7,416 lines of per-lens chrome against 4,617 lines of actual pictures** —
  more code in the frames than in the paintings.
- **22+ independently invented idioms for the same five widgets.**
- **3 of 11** exercises had any disclosure or collapse at all.
- **7 of 11** dealt in paths, and **none** showed one the same way.

Two exercises said the diagnosis out loud without naming it: one shipped seven
simultaneous surfaces and its author wrote that it _"may just read as busy"_;
another shipped 886 lines of surface and had to tell the reader to move a slider
to 100 before it looked like anything. **Neither is a content problem. Both are
disclosure problems**, and both are what the shell here exists to answer.

The bench is frozen at
[`bench/`](../../../../../../../../.planning-handoffs/scheme-lens-migration/bench/README.md).

## Ubiquitous language

The naming contract. Functions, types, variables and docs use these words, and
no synonyms for them.

⚠ **This glossary extends
[`../../../lib/shapes/README.md`](../../../lib/shapes/README.md)'s.** Where a
word is already governed there — or further upstream in `languages/scm/lib/` —
that meaning is inherited and is not restated. Inherited unchanged: _sexp · leaf
· branch · form · sequence · path · span · owner · residue · shape · crossing ·
decline · synthetic tree · blank · special form · abbreviation_. **Three
inherited rows are amended rather than inherited, and each says so below:
_skeleton_, _focus_ and _drawing_.**

⚠ **The claim that this contradicts nothing upstream is CHECKED, not asserted.**
Asserting it was wrong five times over — _refusal_, for one, was used where
upstream bans the word by name, and it is one of the three terms the shape
helpers had already realigned. The check is row by row, and its output is this
table.

| term                    | means                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **drawing**             | one picture of one tree — inherited. ⚠ **This module also uses it for the record** carrying an id, a label, a blurb, a capability block, a renderer and a legend. Where both are in play the record is **the drawing's entry** and the picture is **the picture**. Never called a _view_: the lens region uses that word for what a whole lens renders, and the directory was renamed over it                                                                                                                                                                                                                                                                                                                                                                                                           |
| **shell**               | the fixed anatomy every lens renders inside: **task · status · stage · feedback · controls · help**, always in that order, so a learner's eye lands in the same place in every lens. A lens passes content and never chrome                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| **region**              | one of the shell's six named bands. A region with no content still occupies its place                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| **stage**               | the region a drawing occupies. The only one that grows, and the only one with no border of its own. The shell renders the drawing there, with the trail heading it under a focus and the **source pane** beside it where it is seated; a lens passes no stage content of its own                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| **feedback**            | the region a transient message lands in — one at a time, never stacked, detail disclosed rather than dumped. The lens's own message and the shell's announcements share it, and the latest wins. It is also a published type, which is why it has a row and the other regions do not                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| **target**              | what an annotation points at. **Two kinds, and they are genuinely two:** `at` a path, for a node that is there; `before` a parent and an index, for a position **between** siblings. See § The contract                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| **ghost**               | an annotation on a `before` target — something a learner should notice is **missing**. ⚠ Distinct from a **blank**, which hides something that IS there. A blank asks _what goes here?_; a ghost says _something should have_                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| **mark**                | the four emphases an annotation can carry: `target` · `right` · `wrong` · `dim`. The exercise owns their meaning; this module only draws them                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| **knob**                | a named control a lens declares and the shell draws. Replaces a single difficulty number. **Every range knob carries a `describe`** — the number was never the problem, the unexplained number was                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| **legend**              | how to read one picture, in a few lines. It belongs to the **drawing**, not to nine lenses: switch the drawing and the legend switches with it                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| **trail**               | the breadcrumb a **focus** makes load-bearing rather than decorative — the way a learner gets back out of a subtree. The shell renders it at the head of the stage; it is not a seventh region                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| **failure**             | what the reader reports about source it could not read: an unclosed list, an unexpected close, an unterminated run. ⚠ **Not called a _fault_.** Four drawings read them and one is built entirely on them                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| **drawn from the tree** | a drawing needing no source: `tree` · `icicle` · `boxes` · `pairs`. Works on a synthetic tree                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| **drawn on the source** | a drawing made over the text itself: `arcs` · `skyline` · `rainbow` · `stack-scrub`. **Unavailable when a lens hides the source**, or when the tree has none                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| **source facts**        | what one skim of a source decides for a drawing: the tree in the chosen shape, the shape it is in, its spans, the source, the failures, the leaf classes, and the cons shape with its spans. For a synthetic tree, empty of source, spans and classes — but never of the cons shape, which is then derived from the tree, so a drawing from the tree works on a synthetic tree in both shapes, `pairs` included                                                                                                                                                                                                                                                                                                                                                                                         |
| **announce**            | what the shell does when an annotation cannot cross a shape change, or a drawing does not carry its channel: it **says so**. A target that silently vanishes is the same failure as one silently moved. What it says is an **announcement**: which target did not reach the picture, and why. A selection, a focus and a click that cannot cross are announced too; a hover never is                                                                                                                                                                                                                                                                                                                                                                                                                    |
| **channel**             | ⚠ **several senses, each named in full where it is used.** An **annotation channel** — `blank` · `mark` · `ghost`, what a drawing declares it draws. The two **pointer channels**, `hovered` and `selected`. A **visual channel** — hue, underline, fill — one property a drawing paints one fact on. And inherited ones: `focus` is the **information-hiding** channel, the **reveal channel** is still open, and the feedback region is the channel announcements arrive on                                                                                                                                                                                                                                                                                                                           |
| **needs**               | what a lens declares it needs of a drawing — the shapes it offers, whether it shows the source, whether it needs a skeleton from the tree alone, and the annotation channels it uses — so the picker, not the lens, leaves out the drawings it cannot use. Whether it shows the source also decides whether the stage seats the **source pane**                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| **source pane**         | the source exactly as typed, beside the drawing on the stage — the shell's, neither a drawing nor a region. Each **segment** (the shape helpers' word: a run of text with one innermost owner) is lit by the lens's hovered or selected node, goes quiet outside the focus, and is underlined where the reader failed; pointing at one reports its owner to the lens in the elements grammar, so nothing crosses. Seated only where the lens shows the source (`needs.sourceShown`), the tree has one, the mode is `full`, the chosen drawing is not drawn on the source (`draws.needsSource`), and the lens neither declares the `'blank'` channel nor hands down a blank: the pane draws no annotation, so a blank's lexeme would be on the page, and a skeleton beside its own source is no skeleton |

### Three inherited rows this module amends

**`skeleton`** — upstream: _"a drawing derived from the **tree alone**"_. ⚠ One
drawing does not meet it. `icicle` keeps no lexeme in `skeleton` mode but takes
its **geometry** from spans, so under the governing definition what it draws
there is **not a skeleton**. Rather than widen the word to mean _lexeme-hiding_
— which would cost obligation 1 its teeth for every future drawing — the
capability is **declared in data**: `draws.skeletonIsShapeOnly`. See § The
contract.

**`focus`** — upstream: _"draw only this subtree. The information-hiding
channel"_. ⚠ **That row lost a sentence in transport.** The bench wrote: _"A
view that honours it draws the focused sexp as its root. **A view that cannot
should draw the whole picture and emphasise the focus rather than silently
ignoring it.**"_ Four of eight drawings take the second path, because removing
text would break the per-character alignment the on-the-source family rests on.
Declared as `draws.honoursFocus: 'root' | 'emphasis'`.

**`drawing`** — see the table's first row: the word names both a picture and the
record describing one.

### Five homonyms, resolved here rather than in review

| word       | this module's sense                                                                                                                                                                                                                                                                                                                                                    | the other sense already in play                                                                                                                                                            |
| ---------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **mode**   | `DrawingMode` — `full` or `skeleton`                                                                                                                                                                                                                                                                                                                                   | not the shell's open/shut state                                                                                                                                                            |
| **label**  | a drawing's human name in the picker                                                                                                                                                                                                                                                                                                                                   | a lens's own `label`, governed by [`../../../../../contracts/lenses/types.ts`](../../../../../contracts/lenses/types.ts), written for a different audience                                 |
| **kind**   | ⚠ **two of them.** A **leaf kind** is the lexer's classification, inherited. The pair↔branch, leaf↔leaf, empty↔empty agreement the crossing tests is called the **node class** here, so _kind_ alone means the leaf's. A **leaf class** (`LeafClass`: the lexical kind and whether it is a special form) is what `kinds` holds — a different class from the node class | the crossing's sense is the load-bearing one and shared a word with a property every drawing reads, which is why it is renamed rather than qualified                                       |
| **weight** | ⚠ **two of them.** A **weight metric** sizes a form, inherited. **Typographic weight** is a glyph's boldness                                                                                                                                                                                                                                                           | `tree` forbids substituting typographic weight for an underline; that sentence is not about the metric                                                                                     |
| **target** | what an annotation points at — a `Target`, `at` a node or `before` a position                                                                                                                                                                                                                                                                                          | the **mark** `'target'`, one of the four emphases: _look here_. A ghost can carry the mark `'target'` on a `before` target, and the two words then mean different things in one annotation |

## The contract

Two types, enumerated here **whole**, because a contract nine lenses import
cannot be challenged if it is only reconstructible by reading nine files.
`types/` is the source of truth, one type per file — nine files: these two,
`DrawingCapabilities`, `SourceFacts`, `Origin`, `Target`, `Mark`, `Annotation`
and `AnnotationChannel`, which they are built from; this table is the map.

### `Drawing` — what a drawing declares about itself

| field    | is                                                           |
| -------- | ------------------------------------------------------------ |
| `id`     | matches its directory name                                   |
| `label`  | its human name in the picker                                 |
| `blurb`  | one sentence, shown beside the legend in the help disclosure |
| `draws`  | its **capability block** — see below                         |
| `render` | the component. One of two React touchpoints in this module   |
| `legend` | how to read this picture. The other React touchpoint         |

**The capability block exists because six rules were prose.** A lens author had
to remember them, and nothing caught it when two drawings claimed a channel in a
README and drew nothing for it in their wire-frames. The module's own precedent
is explicit that this is worth a field: splitting a channel is _"free now and a
nine-lens change later"_ [read:
[`../../../lib/shapes/types/leaf-class.ts`](../../../lib/shapes/types/leaf-class.ts),
the `LeafClass` remarks].

| `draws.`              | is                                                                                                                      | and the drawing it exists for                                                                                               |
| --------------------- | ----------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| `shapes`              | which shapes it can draw. Required, like every field: there is no default                                               | `pairs` is `['cons']` alone                                                                                                 |
| `needsSource`         | true for the on-the-source family                                                                                       | the picker drops them when a lens hides the text                                                                            |
| `skeletonIsShapeOnly` | whether `skeleton` mode reads **nothing** from spans or source                                                          | **false for `icicle`** — the picker reads it against a lens's **needs**, so a shape-matching lens is never offered `icicle` |
| `blankWidthIsNeutral` | whether a blank hides its lexeme's length                                                                               | **false for `icicle`, `rainbow`, `stack-scrub`**                                                                            |
| `honoursFocus`        | `'root'` — the focused sexp becomes the root — or `'emphasis'` — the whole picture is drawn and the focus is emphasised | `'emphasis'` for all four on-the-source drawings, which cannot remove text without breaking alignment                       |
| `channels`            | which annotation channels it draws: `'blank'` · `'mark'` · `'ghost'`                                                    | `arcs` and `skyline` draw no ghost, so the picker does not offer them to a lens that uses ghosts                            |

### `DrawingProperties` — what a drawing is handed

Eight of its fields are the **source facts** — `tree`, `spans`, `source`,
`failures`, `kinds`, `shape`, `cons` and `consSpans` — decided by one skim, or
by a synthetic tree; the rest is the lens's state. **Every path in it is already
in the grammar of `shape`**: a lens hands the shell its state in the elements
grammar, and the shell re-keys it before a drawing sees it.

| field                  | is                                                                                                                                                                                                                                                                                                              |
| ---------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `tree`                 | what to draw. **Not necessarily the lens's own tree** — it may be a generated skeleton nobody typed                                                                                                                                                                                                             |
| `spans`                | where each sexp's text is, or nothing when this tree has no source                                                                                                                                                                                                                                              |
| `source`               | the text `tree` came from, or nothing for a synthetic tree                                                                                                                                                                                                                                                      |
| `failures`             | what the reader could not read                                                                                                                                                                                                                                                                                  |
| `mode`                 | `full` or `skeleton`                                                                                                                                                                                                                                                                                            |
| `annotations`          | every blank, mark and ghost, over an explicit target — see below                                                                                                                                                                                                                                                |
| `hovered` · `selected` | the two pointer channels, by path                                                                                                                                                                                                                                                                               |
| `onHover` · `onSelect` | how a drawing reports back, in the grammar of `shape`; the shell crosses it back to the lens's. ⚠ **The return path is not symmetric** — see below                                                                                                                                                              |
| `expandAbbreviations`  | render sugar heads by name                                                                                                                                                                                                                                                                                      |
| `kinds`                | leaf classes by path, from the lexer. **A record, not a map** — it replaced the bench's `Map<SexpPath, LeafKind>`, and `LeafKind` no longer exists. Empty in `skeleton` mode and for a synthetic tree; under cons, classified in the elements grammar and keyed across, a leaf with no element answer unclassed |
| `weightMetric`         | how a weight-bearing drawing sizes a form                                                                                                                                                                                                                                                                       |
| `shape`                | which shape `tree` is in. ⚠ Renamed from the bench's `projection`, which upstream reserves for a whole member directory                                                                                                                                                                                         |
| `focus`                | draw only this subtree, or emphasise it — per `draws.honoursFocus`                                                                                                                                                                                                                                              |
| `cons`                 | the same source as pairs — read from the source, or derived from the tree where there is no source or the mode is `skeleton`. Never nothing                                                                                                                                                                     |
| `consSpans`            | where each pair's text is, or nothing where `cons` was derived                                                                                                                                                                                                                                                  |

### The target union, and why absence needs one

```ts
type Target =
	| { readonly kind: 'at'; readonly path: SexpPath }
	| {
			readonly kind: 'before';
			readonly parent: SexpPath;
			readonly index: number;
	  };

type Mark = 'target' | 'right' | 'wrong' | 'dim';

type Annotation =
	// Hide what is at this path. `at` ONLY — nothing is there to hide.
	| { readonly as: 'blank'; readonly target: Extract<Target, { kind: 'at' }> }
	// Emphasise. A mark on a `before` target IS a ghost.
	| { readonly as: Mark; readonly target: Target };
```

**A blank on a `before` target is rejected by the TYPE, not by a runtime check**
— the `blank` arm narrows its target to the `at` kind, so the nonsensical
combination cannot be constructed. **And a ghost is not a third kind:** it is a
mark whose target is `before`. That is what makes the collapse of three bags
into one a simplification rather than a rename.

`SexpPath` comes from `../../../lib/skimming/types.js`, **not** from
`../../../lib/shapes/types/` — that module publishes `DrawingMode`, `Residue`,
`SourceIndex`, `SourceSegment`, `LeafClass`, `LeavesByPath`, `WeightMetric`,
`Shape`, `ConsShape`, `CrossingSide`, `DeclineReason` and `Crossing`, and
nothing else.

**`at` names a node. `before` names a position between siblings.** One
annotation list carries both, so a blank, a mark and a ghost are one vocabulary
rather than three parallel bags.

**Why `before` exists at all, measured:** every mark in the bench was keyed by a
path, and **a path only exists for a node that is there** — so a distractor
whose only fault was a **missing** form could not be annotated. Measured over
the whole corpus: **626 of 5,760 wrong cards (10.9%) showed zero marks** [read:
[`shape-match--proto-1`](../../../../../../../../.planning-handoffs/scheme-lens-migration/bench/protos/shape-match--proto-1/index.tsx)
— _"First measured at 75 of 720 (10.4%); re-measured over 5,760 wrong cards at
626 (10.9%)"_]. ⚠ The smaller first figure is the one
[`../../../lib/shapes/LOSS-LEDGER.md`](../../../lib/shapes/LOSS-LEDGER.md) still
carries; it is superseded here.

⚠ **`before` is an ELEMENTS-grammar target and has no cons reading.** In Scheme
there is no empty slot: a pair's car and cdr always hold something, and `'()` is
a **value** — SICP's slash draws that value, not an absence. So absence is not a
property of a tree at all; it is a property of a **comparison between two
trees**, which is why SICP's own treatment of it is structural recursion that
reports **where two structures diverge**. An n-ary branch has positions
_between_ its children and a pair does not. A `before` target therefore
**declines the crossing and is announced**, like any other annotation that
cannot cross.

⚠ **A blank on a `before` target is not meaningful** — nothing is there to hide.
The type rejects it rather than drawing nothing.

### Where the announcement lives, since it is not a field here

Obligation 4 requires a stranded annotation to be **announced**, and no field
above carries one. **That is deliberate, not an omission.** The announcement is
the **shell's**, and it needs nothing from a drawing at render time, because
both of its inputs exist before one renders: the crossing's result, widened to
carry its reason, and the drawing's statically-declared `draws.channels`. A
drawing never reports _"I could not draw that"_ — the shell already knows, and
says so in the feedback region.

⚠ **The return path is not the forward path.** Everything above describes what
the shell hands **down**, measured at **111 of 113 (98.2%)**. A learner clicking
a cell reports back **up**, and the ledger measures that direction at **166 of
254 (65.4%)** — the intermediate pairs of a list chain stand for sublists nobody
wrote and no element node spans. So roughly a third of clicks in `pairs` have no
element-grammar answer. A click on one is **announced, never guessed**, in the
same feedback region; a hover over one reaches the lens as nothing, silently —
announcing every hover would flood the one slot.

### The page variables the sheets read

Three CSS custom properties reach the sheets from the page that seats them, and
a host may set them to theme the drawings: `--line`, the colour of a quiet line
— `tree`'s edges, its boxes' outlines and its arity marks, and the source pane's
failure underline; `--lit-line`, the line of a lit node, edge or source segment;
and `--lit-bg`, its fill. Each has a fallback in the sheet that reads it, so a
page that sets none still draws [measured: `git grep -n "var(--" --
src/lib/study-lenses/languages/scm/lenses/components/drawings ':!*.md'` —
`tree/tree.css` and `shell/source-pane.css`]. Every other custom property those
sheets read is set inside them or by the drawing's own inline style, and is no
page's to set.

## What is here

**The contract** — `types/`, one type per file: `Drawing`, its capability block
`DrawingCapabilities`, `DrawingProperties`, `Target`, `Mark`, `Annotation`,
`AnnotationChannel`, `SourceFacts` and `Origin`. The only React in this module's
vocabulary is `Drawing`'s `render` and `legend`.

**Built:** the shell and `tree` — their contract, sketches and code — the
drawings the first lens over them needs. The other seven are their READMEs and
`ux/` only, each saying so.

**The shell** — [`shell/`](./shell/README.md). One anatomy, six components — the
two-level picker and the source pane among them — and the stage, which re-keys a
lens's state for the drawing on screen, crosses the learner's pointer back, and
seats the source beside the drawing where it is seated.

**The eight drawings**, one directory each, each default-exporting its
`Drawing`:

| drawn from the tree             | shows                                                                                                     |
| ------------------------------- | --------------------------------------------------------------------------------------------------------- |
| [`tree/`](./tree/README.md)     | the program as a node-link tree: every form a box, every element an edge below it                         |
| [`icicle/`](./icicle/README.md) | rows are depth, width is how much a form takes — keeps the order and the length a tree layout throws away |
| [`boxes/`](./boxes/README.md)   | nesting as enclosure: every form a box holding its parts, every atom a mark inside it                     |
| [`pairs/`](./pairs/README.md)   | box and pointer — SICP's own diagram, and the only drawing of the **cons** shape                          |

| drawn on the source                       | shows                                                                                                                    |
| ----------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| [`arcs/`](./arcs/README.md)               | an arch from every open bracket to its close — the unclosed ones never land                                              |
| [`skyline/`](./skyline/README.md)         | nesting depth as a profile under each line, hatched where no bracket was typed                                           |
| [`rainbow/`](./rainbow/README.md)         | the source exactly as typed: hue is depth, weight is lexical class, and text the tree does not contain is struck through |
| [`stack-scrub/`](./stack-scrub/README.md) | drag a caret through the source and watch the column of forms you are inside                                             |

**Label shortening** — `shorten-label.ts`, how many characters of a lexeme fit
on a label, its control whitespace shown as glyphs. It lives here rather than
next door because that is a presentation decision, not a fact about Scheme. Not
called _abbreviating_: an **abbreviation** is the quote sugar the shape helpers
name, and a label is shortened.

**Source facts** — `gather-source-facts.ts`, the part of a drawing's properties
one skim of a source decides — the tree in the chosen shape, its spans, the
source, the reader's failures, the leaf classes and the cons shape with its
spans — so no lens derives them itself: a lens hands the shell its tree's
origin, and the shell gathers. From a synthetic tree it gathers the same, the
cons shape derived from the tree; in `skeleton` mode the cons shape is derived
from the tree even where a source exists, and the leaf classes are empty.

Each module's tests sit in a `tests/` directory beside it, one file per kind of
test (the `conventions` skill's testing rules), so a test follows the code it
covers rather than living under a consuming lens.

## What every drawing owes

Four obligations. Each was learned by measuring something that had already
shipped, and each is a rule here rather than a note.

1. **A skeleton is derivable from the tree alone.** In `skeleton` mode a drawing
   reads neither spans nor source — not for text, and not for geometry or weight
   either — and is handed no leaf classes, which are derived from the source. An
   exercise that hides one real tree among synthetic ones is given away by
   anything derived from the real source. Measured before the rule was enforced:
   the same shape from real spans drew `22.22/37.04/22.22/3.70` where the
   synthetic one drew `16.67/33.33/16.67/16.67` — the answer, readable off the
   gutters without looking at the shape.

   ⚠ **This is not this module's rule to bend.** It is stated on a committed
   type one directory away [read:
   [`../../../lib/shapes/types/drawing-mode.ts`](../../../lib/shapes/types/drawing-mode.ts),
   the `DrawingMode` remarks — _"a drawing in skeleton mode may not read spans
   or source"_]. `icicle` does not meet it, which is why the exception is
   **declared in data** as `draws.skeletonIsShapeOnly` rather than left as a
   sentence a lens author must remember.

2. **A blank does not leak its lexeme's length.** Width is an answer. A blanked
   **branch** also stops drawing its children — its content is its children, and
   a placeholder must not advertise how many things fill it.

   ⚠ **Three of eight drawings do not meet it**, and none of the three can be
   fixed without breaking something else: `icicle` sizes its slab from the span,
   and `rainbow` and `stack-scrub` emit one glyph per hidden character because a
   neutral-width blank would move every following character and break the
   per-character alignment the on-the-source family rests on. Neutrality and
   alignment **genuinely conflict**; the conflict is **unruled**, declared as
   `draws.blankWidthIsNeutral`, and reported as a measurement rather than gated.

3. **Classification comes from the lexer, never from a regex.** Leaf kinds
   arrive by path and are **empty for a synthetic tree**, which cannot be lexed.
   A drawing degrades to structure-only colouring rather than guessing from leaf
   text; a prototype was retired for exactly that guess.

4. **What cannot cross is dropped and announced, never guessed.** A
   mistranslated mark puts a learner's target on the wrong cell _silently_,
   which is worse than an absent one — **and a silently absent one is the same
   failure in a different coat**, because a learner cannot tell _this drawing
   cannot show that_ from _I did something wrong_.

   ⚠ **An announcement needs a reason, and a decline does not carry one.**
   Upstream, to decline is to return _nothing_, and you cannot render _"the
   target was a dot, which box and pointer has no cell for"_ from nothing. So
   the crossing's result is widened to carry its reason — a change to the
   already-committed [`../../../lib/shapes/`](../../../lib/shapes/README.md),
   enumerated in that module's ledger. This obligation covers four cases, not
   one: an annotation stranded by a **shape change**, a `before` target under
   **cons**, a channel a drawing's `draws.channels` does not carry, and a
   **click** with no element answer. A hover with none is the one thing dropped
   without a word: it is transient, and announcing it would flood the one
   feedback slot.

## Open, and carried rather than closed

**The reveal channel is not in this contract.** The ledger next door names two
gaps for this module: no way to mark something absent, and no way to reveal a
path. The first is closed by the `before` target above. **The second stays
open**, to be settled by the exemplar lens that will be its first real consumer.

It is recorded here rather than left out, because left out it would appear in
none of this module's documents and would reach `types/` as a silent omission.

**Why `focus` does not already answer it**, which is the claim the prototype
bench made and this module does not adopt: **focus and reveal are opposite
operations.** Focus draws one subtree and hides everything else; reveal un-hides
one thing while everything else stays. A lens holding five blanks that wants to
un-hide **one** of them cannot say so with focus — setting focus to that leaf
hides the other four and the surrounding program too.

**Two more, inherited and restated against the drawings:** whether a blank on a
drawing made over the text can ever be width-neutral without breaking alignment,
and whether sugar should be **annotated** rather than **rewritten** there. Both
live in
[`../../../lib/shapes/LOSS-LEDGER.md`](../../../lib/shapes/LOSS-LEDGER.md) §
Open.

## What it does not do

**No pedagogy.** Which question is worth asking, what counts as right, and when
to help all belong to a lens. A drawing takes marks and blanks and ghosts as
given and never decides them.

**No parsing and no classification.** Both shapes of the tree, the ownership
index, the leaf kinds and the weights all arrive ready from
[`../../../lib/shapes/`](../../../lib/shapes/README.md). Nothing here re-derives
them.

**No lens wiring.** A lens's own React stays in that lens's `index.tsx`.

**No registration.** Nothing here is a lens, and nothing here appears in the
orchestrator's lens list.

## Navigation

Parent rules: the `components/` shelf's, in [`../README.md`](../README.md) and
the package README's glossary (_shelf_). The architecture and its data flow:
[`DOCS.md`](./DOCS.md). The interface this module owes an account of:
[`ux/`](./ux/wireframes.md). What did and did not survive transport, and what
remains open:
[`../../../lib/shapes/LOSS-LEDGER.md`](../../../lib/shapes/LOSS-LEDGER.md),
whose scope line names this module beside the shape helpers: one ledger rather
than two, so that an open item has one home and cannot be closed twice or never.
The shape helpers underneath:
[`../../../lib/shapes/README.md`](../../../lib/shapes/README.md).
