import type { Embodiment } from '../../../../contracts/embodiments/types.js';
import schemeModule from '../../embodiments/scm/index.js';
import type { SkimResult } from '../../lib/skimming/types.js';

/**
 * The program's skim, read from the Scheme embodiment through its module's
 * guard.
 *
 * @remarks
 * Returns the facts' `skim` itself — the very object, not a copy — when the
 * embodiment is present and the Scheme module's guard accepts its facts,
 * whatever the barring edge and whether or not the skim holds failures.
 * Otherwise throws a `TypeError` whose message begins `see-the-tree readSkim:`
 * and ends `call behind applicability` — no embodiment, or another module's
 * facts, is a host's breach of the gate, never a program state. The guard is
 * read from the Scheme module object.
 */
export default function readSkim(
	embodiment: Embodiment | undefined,
): SkimResult {
	const facts: unknown = embodiment?.facts;
	if (!schemeModule.guard(facts)) {
		throw new TypeError(
			'see-the-tree readSkim: no embodiment, or facts that are not the Scheme module’s; call behind applicability',
		);
	}
	return facts.skim;
}
