import { afterEach, describe, expect, it, vi } from 'vitest';

import schemeModule from '../index.js';

// The states no source reaches on every engine: the expander throwing a
// SpiderMonkey `InternalError`, or a defect that is no stack overflow. The
// module mock forces them — `vi.mock` hoists, so it gets this file alone; the
// healthy suite lives in index.test.ts, untouched by it. This file pins which
// throws the build catches, and nothing else.
const expandMock = vi.hoisted(() => vi.fn());
vi.mock('../../../lib/expanding/expand.js', () => ({ default: expandMock }));

const resolved = (source: string) =>
	({ source, lang: 'scm', goal: undefined }) as const;

const named = (name: string): Error => {
	const error = new Error('too much recursion');
	error.name = name;
	return error;
};

afterEach(() => {
	expandMock.mockReset();
});

describe('schemeModule.build — an expander that throws', () => {
	it('publishes no expansion and no edge for a RangeError', async () => {
		expandMock.mockImplementation(() => {
			throw new RangeError('Maximum call stack size exceeded');
		});
		const { barringEdge, facts } = await schemeModule.build(resolved('(a)'));
		expect(facts.read.ok).toBe(true);
		expect(facts.expansion).toBe(null);
		expect(barringEdge).toBe(null);
	});

	it('publishes no expansion and no edge for an error named InternalError', async () => {
		expandMock.mockImplementation(() => {
			throw named('InternalError');
		});
		const { barringEdge, facts } = await schemeModule.build(resolved('(a)'));
		expect(facts.expansion).toBe(null);
		expect(barringEdge).toBe(null);
	});

	it('throws any other error the expander throws', () => {
		expandMock.mockImplementation(() => {
			throw new TypeError('a defect');
		});
		expect(() => schemeModule.build(resolved('(a)'))).toThrow(TypeError);
	});

	it('throws an error named otherwise, though it says too much recursion', () => {
		expandMock.mockImplementation(() => {
			throw named('Error');
		});
		expect(() => schemeModule.build(resolved('(a)'))).toThrow(
			'too much recursion',
		);
	});
});
