import type HarnessState from './types/harness-state.js';

/**
 * The harness state kept across a reload, read back from its stored text —
 * the initial state where there is none or it does not read.
 *
 * @remarks
 * Never throws. `null`, text that is not JSON, or JSON that is not a whole
 * harness state gives `INITIAL_HARNESS`. A whole harness state has every field
 * of {@link HarnessState} and no field of the wrong type: `source` a string;
 * `pick` a string or null; `synthetic`, `expandAbbreviations`,
 * `needs.sourceShown` and `needs.shapeOnlySkeleton` booleans; `shape` and each
 * of `needs.shapes` `'elements'` or `'cons'`; `mode` `'full'` or `'skeleton'`;
 * `weightMetric` `'sexps'`, `'leaves'` or `'chars'`; each of `needs.channels`
 * `'blank'`, `'mark'` or `'ghost'`; `drawingId` a string; `knobs` a plain object (not an array)
 * whose every value is a number, a boolean or a string; `feedback` null or an
 * object with `tone` one of `'right'`, `'wrong'`, `'neutral'`, `'progress'`, a
 * string `message` and a `detail` that is a string or null; and `handed` with
 * `hovered`, `selected` and `focus` each null or a path, and `annotations` an
 * array of annotations. A path is a string matching `^\$(\.\d+)*$`. An
 * annotation is `{ as, target }`: `as` is `'blank'` with an `at` target, or
 * one of `'target'`, `'right'`, `'wrong'`, `'dim'` with an `at` or `before`
 * target; an `at` target is `{ kind: 'at', path }`, a `before` target
 * `{ kind: 'before', parent, index }` with `parent` a path and `index` an
 * integer of 0 or more. Fields beyond these are dropped, at every level.
 *
 * One field is repaired rather than refused: a `drawingId` that names none of
 * `BENCH_DRAWINGS` becomes `'tree'`, the rest kept. Whether `pick` still names a
 * corpus program is not this function's to know — it sees no corpus; the
 * bench checks it (`sandbox.tsx`).
 */
export default function readKept(_text: string | null): HarnessState {
	throw new Error('not implemented — its slice writes the rules and the tests');
}
