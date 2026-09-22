import { describe, expect, it } from 'vitest';

import deriveCapturePlan from '../derive-capture-plan.js';
import resolveOptions from '../resolve-options.js';

describe('deriveCapturePlan — resolved options to transform decisions', () => {
	it('an on gate plans capture', () => {
		const plan = deriveCapturePlan(resolveOptions({}));
		expect(plan.statements.expressionStatement).toBe('capture');
	});

	it('an off gate plans the count-only touch', () => {
		const plan = deriveCapturePlan(
			resolveOptions({ statements: { expressionStatement: false } }),
		);
		expect(plan.statements.expressionStatement).toBe('count-only');
	});
});
