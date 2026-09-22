import { describe, expect, it } from 'vitest';

import mintNodePath from '../mint-node-path.js';

describe('mintNodePath — the deterministic path grammar', () => {
	it('a keyed child extends its parent with the key', () => {
		expect(mintNodePath('$.body.0', 'expression')).toBe('$.body.0.expression');
	});

	it('an indexed child extends with key and index', () => {
		expect(mintNodePath('$', 'body', 0)).toBe('$.body.0');
	});

	it('a nested non-body spine reads as the adopted grammar', () => {
		expect(mintNodePath(mintNodePath('$.body.0', 'test'), 'left')).toBe(
			'$.body.0.test.left',
		);
	});
});
