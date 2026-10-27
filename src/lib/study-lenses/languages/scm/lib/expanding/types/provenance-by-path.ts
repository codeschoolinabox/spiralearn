import type { SexpPath } from '../../skimming/types.js';

import type Origin from './origin.js';

/**
 * Where each node of the expanded tree came from, keyed by its OUTPUT path.
 *
 * @remarks
 * TOTAL over the expanded tree: every node has an entry, leaves included. The
 * keys follow skimming's element-path grammar, so a consumer reads an output
 * path here and its input text from the skim's `spans[origin.from]`.
 *
 * Built on a null prototype, like skimming's own index, so a path this module
 * never minted reads as `undefined` rather than as an inherited member; the
 * `| undefined` is hand-written for that reason.
 */
type ProvenanceByPath = Readonly<Record<SexpPath, Origin | undefined>>;

export default ProvenanceByPath;
