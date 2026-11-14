import freezeInPlace from '../../../../../../lib/utils/freeze-in-place.js';
import crossPath from '../../../../lib/shapes/cross-path.js';
import sexpAt from '../../../../lib/shapes/sexp-at.js';
import structuralToCons from '../../../../lib/shapes/structural-to-cons.js';
import structuralToElements from '../../../../lib/shapes/structural-to-elements.js';
import type Crossing from '../../../../lib/shapes/types/crossing.js';
import type DeclineReason from '../../../../lib/shapes/types/decline-reason.js';
import type Shape from '../../../../lib/shapes/types/shape.js';
import type {
	ConsPath,
	SexpPath,
	SexpSequence,
} from '../../../../lib/skimming/types.js';

import type CrossingRoute from './types/crossing-route.js';

/**
 * Cross one path toward `toward` by `route`: present-or-absent on the same
 * shape, by span where both sides have spans, by structure where not.
 *
 * @remarks
 * `toward` names the shape the path crosses INTO: `'cons'` crosses a lens's
 * elements path down onto the screen, `'elements'` crosses a path the drawing
 * reports back up to the lens. The side it crosses FROM is the other one.
 *
 * A path is **present** in a tree when it is one `walkSexps` mints — `$` and
 * then one or more steps, each `.` and an index with no leading zero, so `$`,
 * `$.00`, `$.0.` and `0.0` are not — and `sexpAt` finds a sexp there. This is
 * the presence `crossPath`'s rule 1 tests; the two routes that do not call it
 * test the same presence.
 *
 * The rules, by `route.by`:
 *
 * - **`'same'`** — the elements shape is on screen, so nothing re-keys and
 *   `toward` is not read. A path present in `route.tree` is crossed, to the
 *   same string; any other is declined `'absent'`.
 * - **`'spans'`** — both sides were read from one source:
 *   `crossPath(path, route.elements, route.cons)` toward `'cons'`,
 *   `crossPath(path, route.cons, route.elements)` toward `'elements'`, its
 *   result returned as it is — every reason it gives is its own.
 * - **`'structure'`** — the cons side was derived from the elements tree
 *   (`consFromTree`, then `consAsSexp`), so a path crosses by position alone:
 *   - toward `'cons'`: a path not present in `route.elements` is declined
 *     `'absent'`; else crossed to `structuralToCons(path)`.
 *   - toward `'elements'`: a path not present in `route.cons` is declined
 *     `'absent'`; else `structuralToElements` reads it, and its `null` — a
 *     cell that ends on cdr steps, a sublist or the terminator nobody wrote —
 *     is declined `'unwritten'`; else crossed to its answer.
 *
 * **The cast, named** (the shapes' brand rule): `route.cons` is the cons tree
 * re-shaped in element terms, so a path the drawing reports over it arrives as
 * a plain `SexpPath`; toward `'elements'` the structure route casts that
 * on-screen path to `ConsPath` to hand it to `structuralToElements`, and it is
 * the only place here a path is branded. `structuralToCons`'s `ConsPath`
 * answer is handed out as the plain `SexpPath` a crossing carries, which the
 * brand allows (`ConsPath` is a string).
 *
 * The structure route trusts its two trees to agree, as the gathering builds
 * them: it does not look a crossed path up in the side it crosses into. It has
 * no `'unanchored'` and no `'dot'` decline — a derived cons tree has no spans,
 * and a `.` in a skeleton is a leaf like any other.
 *
 * Pure; never throws, whatever string `path` is. A result made here is a fresh
 * record, frozen with `freezeInPlace`; under `'spans'` it is `crossPath`'s own.
 */
export default function crossByRoute(
	path: SexpPath,
	route: CrossingRoute,
	toward: Shape,
): Crossing {
	if (route.by === 'same') {
		return isPresent(route.tree, path) ? crossed(path) : declined('absent');
	}
	if (route.by === 'spans') {
		return toward === 'cons'
			? crossPath(path, route.elements, route.cons)
			: crossPath(path, route.cons, route.elements);
	}
	return toward === 'cons'
		? structureDown(path, route.elements)
		: structureUp(path, route.cons);
}

function structureDown(path: SexpPath, elements: SexpSequence): Crossing {
	if (!isPresent(elements, path)) return declined('absent');
	return crossed(structuralToCons(path));
}

function structureUp(path: SexpPath, cons: SexpSequence): Crossing {
	if (!isPresent(cons, path)) return declined('absent');
	// The one cast: the on-screen path is a plain `SexpPath` over the cons tree
	// re-shaped in element terms.
	const element = structuralToElements(path as ConsPath);
	return element === null ? declined('unwritten') : crossed(element);
}

// Present: a path `walkSexps` mints, and a sexp there.
function isPresent(tree: SexpSequence, path: SexpPath): boolean {
	return isMintedPath(path) && sexpAt(tree, path) !== undefined;
}

function isMintedPath(path: string): boolean {
	return /^\$(\.(0|[1-9]\d*))+$/.test(path);
}

function crossed(path: SexpPath): Crossing {
	return freezeInPlace({ kind: 'crossed', path });
}

function declined(reason: DeclineReason): Crossing {
	return freezeInPlace({ kind: 'declined', reason });
}
