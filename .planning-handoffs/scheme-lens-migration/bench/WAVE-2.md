# Wave 2 — the view axis

Read `protos/BRIEF.md` first; everything in it still binds (leniency, styling,
the verify command, one file per module, no `0-curricula` edits, no `harness/`
edits **except** your own new directory under `harness/views/`).

## What the eyeball session found

**The picture is not the exercise.** Tree, skyline and dots-in-boxes are not
three prototypes — they are one dimension, and every exercise is the other. A
learner must be able to toggle the picture freely *inside* any exercise.

So wave 2 splits the family in two:

- **`harness/views/<id>/index.tsx`** — a `View`. Draws a tree. Reusable by every
  exercise.
- **`protos/<id>/index.tsx`** — a `Proto`. An exercise. Draws its own chrome and
  delegates the picture to whichever view is selected.

## The view contract — `harness/views/contract.ts`

```ts
export type View = {
	readonly id: string;          // === your directory name
	readonly label: string;       // shown in the bench's view picker
	readonly blurb: string;       // one line, shown as the button's title
	readonly needsSource: boolean;
	readonly render: ComponentType<ViewProperties>;
};

export type ViewProperties = {
	readonly tree: SexpSequence;            // WHAT TO DRAW — not necessarily skim.tree
	readonly spans: SpansByPath | null;     // null when this tree has no source
	readonly source: string | null;         // null for a synthetic tree
	readonly failures: readonly SourceFailure[];
	readonly mode: 'full' | 'skeleton';     // skeleton = no lexemes, every leaf an identical mark
	readonly blanks: ReadonlySet<SexpPath>; // draw as an empty slot (fill-the-slots)
	readonly marked: ReadonlyMap<SexpPath, 'target' | 'right' | 'wrong' | 'dim'>;
	readonly hovered: SexpPath | null;
	readonly selected: SexpPath | null;
	readonly onHover: (path: SexpPath | null) => void;
	readonly onSelect: (path: SexpPath | null) => void;
};
```

**Three rules that are not negotiable.**

1. **A view draws `tree`, never `skim.tree`.** `match the shape` renders
   generated distractor skeletons that nobody ever typed, with `spans` and
   `source` both `null`. A view that reaches for the skim cannot serve it.
2. **`needsSource: true`** for views drawn *on the text* (skyline, arcs, rainbow
   parens, stack-scrub). They are unoffered when `source` is `null`, and an
   exercise that hides the source must filter them out. `false` for views drawn
   from the tree alone (tree, boxes, icicle, pairs).
3. **`mode: 'skeleton'` must work.** Every leaf becomes one identical mark; no
   lexeme may leak. This is what makes one view serve both `see the tree` and
   `match the shape` instead of needing two.

Helpers already in `harness/views/contract.ts`, use them rather than rolling
your own: `indexSource(source, tree, spans)` → per-character `owner[]`
(innermost, pre-order fill) and `depth[]` (the skyline as a number per char),
plus `paths` and `deepest`; `chainOf(path)`; `sexpAt(tree, path)`.

**Reference implementation:** `harness/views/boxes/index.tsx` — the smallest
view that satisfies the whole contract. Read it before writing yours.
(`signature` held this role until it was retired 2026-09-18; see
`retired/README.md`.)

## The proto contract, extended

`ProtoProperties` gained the second axis:

```ts
readonly views: ReadonlyArray<View>;
readonly view: View;                      // the one currently chosen
readonly selectView: (id: string) => void;
```

And `Proto` gained a gate, prototyping the real `Lens.applicability`:

```ts
readonly applicability?: (skim: SkimResult) => boolean;
readonly refusal?: string;   // shown when it refuses
```

`balance--proto-1` uses it: `(skim) => !skim.ok` — it applies only to source
that is actually broken. The bench greys the proto out and explains.

The bench already renders a global view picker. **An exercise should still offer
its own**, scoped to the views it can use (`views.filter((v) => !v.needsSource)`
when it hides the source), calling `selectView`.

## Verify

```
cd <repo> && npx esbuild --bundle --format=esm --jsx=automatic --target=es2022 \
  --outfile=/dev/null harness/views/<id>/index.tsx     # (or protos/<id>/index.tsx)
node harness/check.mjs                                  # every proto × every sample × every view
```

`check.mjs` now crosses protos **with views**, so a view that throws on one
proto's synthetic tree fails the whole gate. Run it; it is the wave's contract
test.

## Retired

`tree-render--proto-2` ("read the nesting") — killed as not helpful. Its
ownership index was salvaged into `indexSource` first. See `retired/README.md`.
Do not reintroduce its leaf-colouring regex: it implies a lexical
classification `skimming` deliberately refuses to publish.
