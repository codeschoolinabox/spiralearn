# Retired protos

Kept, not deleted — a killed proto is still the record of an answer that was
tried. Out of `protos/`, so the bench's glob does not pick them up.

- **`tree-render--proto-2`** ("read the nesting") — killed in the eyeball
  session 2026-09-18: *"not helpful"*. Its indented/inline-when-it-fits reading
  lost to the drawn views. **Salvaged before retirement:** its per-character
  pre-order `owner[]` ownership index, now `indexSource` in
  `harness/views/contract.ts` and shared by every view. Also note its flaw,
  which must not come back: it coloured leaves with a hand-rolled regex,
  implying a lexical classification `skimming` deliberately refuses to publish.

## Views, retired 2026-09-18 (second eyeball session)

Four cut at once. Notably **three of the four were named as kill candidates by
their own authors** before anyone looked at them — the redundancy the `view-zoo`
made visible was real, and measurable in advance.

- **`treemap`** — the only view that showed *weight*, which was a genuine gap.
  It lost anyway: at SICP snippet size there is not enough mass for area to say
  anything, and its honest metric (`sexps`) makes it a coarser `icicle`. The
  weighting work it prompted was not wasted — it produced `weighSexp` and the
  rename test, and the rule that **skeleton mode must ignore spans**, which
  `icicle` turned out to be violating.
- **`signature`** — the contract's first reference implementation and the only
  one-line, copyable, diffable rendering. Cut with the rest of the containment
  cluster. **Its role as reference view passes to `boxes`** (182 lines, the
  smallest remaining, satisfies the whole contract).
- **`circles`** — its own author's kill candidate, with numbers: enclosure costs
  multiplicatively in depth (`factorial` = 1067px against two text lines as
  boxes), labels do not fit inside circles, and a ring hides written order —
  fatal when `(- n 1)` ≠ `(1 n -)` and `shape-match`'s commonest near miss is
  *"these two siblings are the wrong way round"*.
- **`radial`** — its own author's kill candidate, with numbers: switching to
  structural weighting made the balance signal **worse** (separation 0.34, down
  from 0.54). Structural and not tunable — angular width is monotone in subtree
  size, and in Scheme the deep branch is also the big branch, so the picture can
  only fan, never spike. The flamegraph intuition it borrowed has no analogue
  here. What read instantly was ring count, identical under every metric — the
  one signal weighting cannot touch, and `icicle` shows it with horizontal labels.

**Survivors (8):** `tree` · `icicle` · `boxes` · `pairs` — drawn from the tree;
`arcs` · `skyline` · `rainbow` · `stack-scrub` — drawn on the source.
