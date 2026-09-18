# Proto wave brief — read this before writing code

You are building **one disposable browser prototype** of a Scheme code-study
lens. Eight protos are being built in parallel against one fixed contract, then
eyeballed side by side, and **most will be thrown away**. Ship something that
looks and feels right on screen. No tests. No README. No abstraction you cannot
justify in one screenful.

**Repo:** `/Users/master/Documents/0-teach-code/0---the-big-idea/0-fping/0-lispivot/00--sicping/0-lensing-for-me`
Not a git repo. Ungoverned. Disposable by design.

## Your only output

Create `protos/<YOUR-ID>/index.tsx`. **One file.**

**Forbidden:** editing anything under `harness/`; editing anything under any
path containing `0-curricula`; adding dependencies; network calls;
`localStorage`; routers; starting the dev server (port 5180 is already in use by
the running bench).

## Read first

- `harness/contract.ts` — the types you satisfy, plus `walkSexps` and `makeRandom`
- `protos/skim-dump--proto-0/index.tsx` — a **working reference proto**; run your eye over it to see the real data shape
- `harness/sample-sources.ts` — the sources you will be judged against, including the broken half
- `…/0-curricula/src/lib/study-lenses/lib/scheming/skimming/README.md` and `types.ts` — the real library docs (read-only)

## The contract

```ts
import type { Proto, ProtoProperties } from '../../harness/contract.js';
import { walkSexps, makeRandom } from '../../harness/contract.js';

const View = ({ source, skim, difficulty, seed }: ProtoProperties) => { /* … */ };

const proto: Proto = {
	id: '<YOUR-ID>',                  // must equal your directory name
	label: '<verb phrase for the picker>',
	blurb: '<one sentence: what the student does>',
	view: View,
};
export default proto;
```

`source` is the raw Scheme text. `skim` is `skim(source)`, computed once by the
harness. `difficulty` is the shared 0–100 slider — interpret it however suits
your exercise. `seed` is an integer the user re-rolls; pass it to `makeRandom`
for reproducible blanking/shuffling.

## The data

```ts
type Leaf = string;                   // VERBATIM source slice: '"hi"' keeps its quotes
type Branch = readonly Sexp[];        // one bracketed form's elements, in written order
type Sexp = Leaf | Branch;            // narrow with `typeof sexp === 'string'`
type SexpSequence = readonly Sexp[];  // the whole source; the OUTER array is not a form
type SexpPath = string;               // '$.0.1.2' — sequence index, then one index per step

type SkimResult = {
	readonly ok: boolean;               // === (failures.length === 0)
	readonly tree: SexpSequence;
	readonly spans: Readonly<Record<SexpPath, SourceSpan | undefined>>;
	readonly failures: readonly SourceFailure[];
};

type SourceSpan = {
	readonly start: number;             // UTF-16 offsets, half-open [start, end)
	readonly end: number;
	readonly startPosition: { readonly line: number; readonly column: number };  // line 1-based, column 0-based
	readonly endPosition: { readonly line: number; readonly column: number };
};

type SourceFailure = { readonly cause: SourceFailureCause; readonly span: SourceSpan };
type SourceFailureCause =
	| 'unclosed-list' | 'unexpected-close' | 'delimiter-mismatch'
	| 'unterminated-string' | 'invalid-escape' | 'unterminated-block-comment'
	| 'dangling-prefix' | 'misplaced-dot' | 'unreadable-token';
```

**There is no node type, no metadata, and no location on a sexp.** A branch is
an array, a leaf is a string, and that is all there is. Position comes only from
`spans[path]`, which is **total over the tree, leaves included** — a branch
spans its open delimiter through its close. `source.slice(span.start, span.end)`
is the authority for any text you display.

## Leniency is non-negotiable

`skim` always returns a tree, **even when `failures` is non-empty**. This is
measured, real behaviour:

| source | tree | failures |
| --- | --- | --- |
| `(define (square x) (* x x))` | `[["define",["square","x"],["*","x","x"]]]` | — |
| `(a b` | `[["a","b"]]` | `unclosed-list` |
| `(((` | `[[[[]]]]` | `unclosed-list` ×3 |
| `)))` | `[]` | `unexpected-close` ×3 |
| `(a]` | `[["a"]]` | `delimiter-mismatch` |
| `(a ')` | `[["a"]]` | `dangling-prefix` |
| `"foo (bar` | `[]` | `unterminated-string` |
| `; note` | `[]` | — (comments leave nothing behind) |
| `#;(a) b` | `["b"]` | — |
| `(1 2 . 3)` | `[["1","2",".","3"]]` | — (`.` is an ordinary leaf) |
| `'x` | `[["'","x"]]` | — (quote sugar kept **as typed**, not expanded to `quote`) |

A proto that renders a blank stage, or throws, for **any** row above has failed
the bench. An empty tree must still say something useful to the student.

## Styling

Put a `<style>` element in your JSX (or inject a constant string). Scope every
rule under one wrapper class named after your id. The bench runs in **light and
dark** — use `currentColor`, `#8884`-style translucent borders, or a
`prefers-color-scheme` block. Assume `system-ui` and `ui-monospace`. No CSS
libraries. You own the whole stage area; it scrolls.

## Verify before you finish (required)

```
cd <repo> && npx esbuild --bundle --format=esm --jsx=automatic --target=es2022 \
  --outfile=/dev/null protos/<YOUR-ID>/index.tsx
```

Must exit clean.

## If you see a better take

Also create a second directory `protos/<concept>--proto-2/index.tsx`. Only do
this when the variant is a genuinely **different answer**, not a tweak.

## Report back

Your id(s), the interaction in 2–3 sentences, what is strong, and **what is weak
or unresolved**. Be honest about the weak part: this wave exists to kill protos,
and one that oversells itself wastes the eyeball session.
