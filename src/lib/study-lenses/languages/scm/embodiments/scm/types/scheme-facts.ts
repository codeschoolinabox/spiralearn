import type { SkimResult } from '../../../lib/skimming/types.js';

/**
 * What the Scheme embodiment module knows about a program: its skim, behind
 * the module's own mark.
 *
 * @remarks
 * `module` is the mark the module's guard reads: the module's own `id`. A
 * roster refuses a second module of the same id, so no other module on it can
 * carry this mark as its own id. `skim` is the skimmer's whole result — the tree, its spans by
 * path and the failures — frozen to the bottom by the skimmer itself; its
 * failures are facts, not stage causes.
 */
type SchemeFacts = {
	readonly module: 'scm';
	readonly skim: SkimResult;
};

export default SchemeFacts;
