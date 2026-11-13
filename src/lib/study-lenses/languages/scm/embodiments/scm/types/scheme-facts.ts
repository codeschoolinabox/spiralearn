import type ExpandResult from '../../../lib/expanding/types/expand-result.js';
import type scan from '../../../lib/lib/lexing/scan.js';
import type { ReadResult } from '../../../lib/reading/types.js';
import type { SkimResult } from '../../../lib/skimming/types.js';

/**
 * What the Scheme embodiment module knows about a program: its tokens, its
 * read, its skim and its expansion, behind the module's own mark.
 *
 * @remarks
 * `module` is the mark the module's guard reads: the module's own `id`. A
 * roster refuses a second module of the same id, so no other module on it can
 * carry this mark as its own id.
 *
 * `tokens` is the scanner's whole result — every token and every lexical
 * failure, both lists complete — frozen by the build to the depth its type
 * fixes. Its type is `scan`'s return type: the module imports `scan.js` alone
 * from the lexical shelf, never its `types.js`.
 *
 * `read` is the reader's whole result, `skim` the skimmer's and `expansion`
 * the expander's over that skim, each frozen to the bottom by its own module.
 * `expansion` is `null` exactly when the read refused: the expander does not
 * run over a program the reader could not read. Its refused arm stays in the
 * type — the expander refuses a skim with failures, and no source has been
 * found whose read succeeds and whose skim fails [measured: the corpus and
 * 20,000 random sources, recorded in the session plan] — and is not expected
 * to be reached through this module.
 *
 * Failures here are facts. The one stage cause the embodiment publishes is on
 * its barring edge.
 *
 * `tokens`, `read` and `expansion` are optional only until the build derives
 * them: the build that predates them still returns the mark and the skim, and
 * its consumers stay live meanwhile. The commit that implements them makes all
 * three required — the shape this type states is the one the module publishes
 * then.
 */
type SchemeFacts = {
	readonly module: 'scm';
	readonly tokens?: ReturnType<typeof scan>;
	readonly read?: ReadResult;
	readonly skim: SkimResult;
	readonly expansion?: ExpandResult | null;
};

export default SchemeFacts;
