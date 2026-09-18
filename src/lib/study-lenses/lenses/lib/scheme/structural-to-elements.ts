import type {
	ConsPath,
	SexpPath,
} from '../../../lib/scheming/skimming/types.js';

/**
 * Cross a path back out of the cons grammar where there is no source.
 *
 * @remarks
 * A run of cdr steps ending in a car is an element index. A path that ends
 * on cdr steps names a STRUCTURAL CELL — a cell standing for a sublist nobody
 * wrote — and there is no element node for it, so it is declined.
 *
 * The inverse of the downward crossing on every path the downward crossing
 * can produce: round-tripping is exact, and that identity is a standing gate.
 *
 * **BRANDED on the way in** (human ruling 2026-09-18): it accepts only a
 * `ConsPath`, so an element path cannot be crossed back by accident. Its
 * counterpart mints what this consumes, and the round trip is a standing gate.
 */
export default function structuralToElements(path: ConsPath): SexpPath | null {
	const steps = path.split('.').slice(1);
	if (steps.length === 0) return path;

	const out: string[] = [steps[0] ?? '0'];
	let cdrs = 0;
	for (const step of steps.slice(1)) {
		if (step === '1') {
			cdrs += 1;
			continue;
		}
		out.push(String(cdrs));
		cdrs = 0;
	}
	// Trailing cdr steps name a structural cell — the cdr of `(1 2 3)`'s first
	// pair stands for the sublist `(2 3)`, which no element node spans.
	if (cdrs > 0) return null;
	return `$.${out.join('.')}`;
}
