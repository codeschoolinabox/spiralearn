import type { SexpPath } from '../../skimming/types.js';

import type LeafClass from './leaf-class.js';

/**
 * Every leaf's class, by path.
 *
 * @remarks
 * A record rather than a `Map`, so it survives `JSON.stringify` into a worker or
 * a saved session, matching how the reader publishes its spans. Built on a NULL
 * PROTOTYPE, which is what makes an unknown path a miss rather than an inherited
 * member: a plain object literal would hand a consumer `toString` typed as a
 * leaf class and crash it one frame later.
 *
 * **Empty where there is no source.** A synthetic tree cannot be lexed, and
 * guessing from leaf text is the retired regex again.
 */
type LeavesByPath = Readonly<Record<SexpPath, LeafClass | undefined>>;

export default LeavesByPath;
