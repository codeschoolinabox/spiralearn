import type { DatumPath, SpansByPath } from '../../lib/reading/types.js';
import type LEVEL_KEYS from '../level-keys.js';

/**
 * One place a program steps outside a level: the feature it uses, a message
 * that names the level admitting it, and where it is.
 *
 * @remarks
 * The span is the reader's for `path`, and always present, because the
 * reader's span projection covers every datum of a read. A violation carries
 * no severity: whether violations block anything is decided by whatever
 * consults the level, over the whole program.
 */
type LevelViolation = {
	readonly feature: string;
	readonly message: string;
	readonly path: DatumPath;
	readonly span: NonNullable<SpansByPath[DatumPath]>;
	readonly admittingLevel: (typeof LEVEL_KEYS)[number] | null;
};

export default LevelViolation;
