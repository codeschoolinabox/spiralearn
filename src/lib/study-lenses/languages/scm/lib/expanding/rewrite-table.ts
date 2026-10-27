import freezeInPlace from '../../../../lib/utils/freeze-in-place.js';

import rewriteAnd from './rewrite-and.js';
import rewriteCase from './rewrite-case.js';
import rewriteCond from './rewrite-cond.js';
import rewriteDefineProcedure from './rewrite-define-procedure.js';
import rewriteDo from './rewrite-do.js';
import rewriteLetStar from './rewrite-let-star.js';
import rewriteLet from './rewrite-let.js';
import rewriteLetrecStar from './rewrite-letrec-star.js';
import rewriteLetrec from './rewrite-letrec.js';
import rewriteNamedLet from './rewrite-named-let.js';
import rewriteOr from './rewrite-or.js';
import rewriteUnless from './rewrite-unless.js';
import rewriteWhen from './rewrite-when.js';
import type RuleName from './types/rule-name.js';

/**
 * Each head-selected rule's rewrite, by rule name.
 *
 * @remarks
 * `scan-out` has no entry: a body selects it, not a head, and the body walk
 * calls it directly. A null-prototype record, frozen.
 */
const REWRITE_TABLE: Readonly<
	Record<Exclude<RuleName, 'scan-out'>, typeof rewriteLet>
> = freezeInPlace(
	Object.assign(
		Object.create(null) as Record<
			Exclude<RuleName, 'scan-out'>,
			typeof rewriteLet
		>,
		{
			let: rewriteLet,
			'named-let': rewriteNamedLet,
			'let*': rewriteLetStar,
			letrec: rewriteLetrec,
			'letrec*': rewriteLetrecStar,
			'define-procedure': rewriteDefineProcedure,
			cond: rewriteCond,
			case: rewriteCase,
			and: rewriteAnd,
			or: rewriteOr,
			when: rewriteWhen,
			unless: rewriteUnless,
			do: rewriteDo,
		},
	),
);

export default REWRITE_TABLE;
