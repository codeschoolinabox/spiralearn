import type {
	ConsPath,
	SexpPath,
} from '../../../lib/scheming/skimming/types.js';

/**
 * Cross a path down into the cons grammar where there is no source.
 *
 * @remarks
 * A skeleton has no spans to match on, so the crossing walks both shapes
 * together instead: element index `n` becomes `n` cdr steps followed by a car.
 *
 * TOTAL — every element path has a cons counterpart, so this always answers.
 * Exact for a tree nobody typed, because an element array cannot express an
 * improper tail and every list it describes is proper.
 *
 * **BRANDED on the way out** (human ruling 2026-09-18). It takes an element path
 * and returns a `ConsPath`, so the compiler catches a caller who feeds the
 * result to an element-grammar consumer. The two grammars share a syntax and
 * mean different things — `$.0.1` is the second ELEMENT of the first form under
 * one and its TAIL under the other, and both resolve and both yield a span, so
 * nothing at runtime reports the mistake.
 *
 * The cost is the one upstream names: a cast where the path is minted, here and
 * in this module's tests. That is what keeps it out of every consumer.
 */
export default function structuralToCons(path: SexpPath): ConsPath {
	const steps = path.split('.').slice(1);
	if (steps.length === 0) return path as ConsPath;

	const out: string[] = [steps[0] ?? '0'];
	for (const step of steps.slice(1)) {
		for (let at = 0; at < Number(step); at += 1) out.push('1');
		out.push('0');
	}
	return `$.${out.join('.')}` as ConsPath;
}
