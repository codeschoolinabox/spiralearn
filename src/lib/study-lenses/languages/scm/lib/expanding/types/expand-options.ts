import type RuleName from './rule-name.js';

/**
 * How to expand: which derived forms are admitted.
 *
 * @remarks
 * `forms` is the admitted-form table, as plain data: the rules that may fire,
 * defaulting to the whole macro set. A derived form outside it stays as
 * written, and the expansion still walks its parts by their positions. The
 * option knows no language level: a level that admits a subset passes it.
 */
type ExpandOptions = {
	readonly forms?: readonly RuleName[];
};

export default ExpandOptions;
