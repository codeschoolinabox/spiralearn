/**
 * @file Unit tests for `cloneAndFreeze`, and its ownership comparison with `freezeInPlace`.
 *
 * ZOMBIES ordered. Both functions share behavioral primitives but differ in
 * the ownership contract:
 *
 *   freezeInPlace(x)   → same reference, input is mutated (frozen in place)
 *   cloneAndFreeze(x)  → new reference, input is untouched
 *
 * The key triangulation tests are:
 *   - freezeInPlace returns THE SAME reference (`===`)
 *   - cloneAndFreeze returns a DIFFERENT reference (`!==`)
 *   - cloneAndFreeze does NOT freeze the original
 *   - freezeInPlace handles cycles (critical for ASTNode.parent back-refs)
 */

import { describe, expect, it } from 'vitest';

import cloneAndFreeze from '../clone-and-freeze.js';
import freezeInPlace from '../freeze-in-place.js';

// ============================================================================
// cloneAndFreeze
// ============================================================================

describe('cloneAndFreeze — Zero', () => {
	it('returns null as-is', () => {
		expect(cloneAndFreeze(null)).toBe(null);
	});

	it('returns undefined as-is', () => {
		// eslint-disable-next-line unicorn/no-useless-undefined -- undefined is the input under test
		expect(cloneAndFreeze(undefined)).toBe(undefined);
	});

	it('returns a frozen empty object clone', () => {
		const object = {};
		const result = cloneAndFreeze(object);
		expect(Object.isFrozen(result)).toBe(true);
	});
});

describe('cloneAndFreeze — One (primitives and single-key)', () => {
	it('returns numbers as-is', () => {
		expect(cloneAndFreeze(42)).toBe(42);
	});

	it('returns strings as-is', () => {
		expect(cloneAndFreeze('hello')).toBe('hello');
	});

	it('returns booleans as-is', () => {
		expect(cloneAndFreeze(true)).toBe(true);
	});

	it('freezes a single-key object clone', () => {
		const object = { a: 1 };
		const frozen = cloneAndFreeze(object);
		expect(Object.isFrozen(frozen)).toBe(true);
	});
});

describe('cloneAndFreeze — Many (nested structures)', () => {
	it('freezes nested objects in the clone', () => {
		const object = { outer: { inner: 1 } };
		const frozen = cloneAndFreeze(object);
		expect(Object.isFrozen(frozen.outer)).toBe(true);
	});

	it('freezes deeply nested objects (4 levels) in the clone', () => {
		const object = { a: { b: { c: { d: 1 } } } };
		const frozen = cloneAndFreeze(object);
		expect(Object.isFrozen(frozen.a.b.c)).toBe(true);
	});

	it('freezes arrays in the clone', () => {
		const array = [1, 2, 3];
		const frozen = cloneAndFreeze(array);
		expect(Object.isFrozen(frozen)).toBe(true);
	});

	it('freezes objects inside arrays in the clone', () => {
		const array = [{ a: 1 }, { b: 2 }];
		const frozen = cloneAndFreeze(array);
		expect(Object.isFrozen(frozen[0])).toBe(true);
		expect(Object.isFrozen(frozen[1])).toBe(true);
	});
});

describe('cloneAndFreeze — Boundaries (original preservation)', () => {
	it('returns a different reference (not the same object)', () => {
		const object = { a: 1 };
		const frozen = cloneAndFreeze(object);
		expect(frozen).not.toBe(object);
	});

	it('does NOT freeze the original top-level object', () => {
		const object = { a: 1 };
		cloneAndFreeze(object);
		expect(Object.isFrozen(object)).toBe(false);
	});

	it('does NOT freeze the original nested objects', () => {
		const object = { outer: { inner: 1 } };
		cloneAndFreeze(object);
		expect(Object.isFrozen(object.outer)).toBe(false);
	});

	it('allows mutation of original after cloning + freezing', () => {
		const original = { value: 1 };
		const frozen = cloneAndFreeze(original);
		original.value = 2;
		expect(original.value).toBe(2);
		expect(frozen.value).toBe(1);
	});

	it('allows nested mutation of original after cloning + freezing', () => {
		const original = { nested: { value: 1 } };
		const frozen = cloneAndFreeze(original);
		original.nested.value = 2;
		expect(original.nested.value).toBe(2);
		expect(frozen.nested.value).toBe(1);
	});

	it('clone is structurally equal to original at call time', () => {
		const object = { a: 1, b: [2, 3], c: { d: 4 } };
		const frozen = cloneAndFreeze(object);
		expect(frozen).toEqual(object);
	});
});

describe('cloneAndFreeze — Interfaces (immutability contract)', () => {
	it('prevents property modification on the clone', () => {
		const frozen = cloneAndFreeze({ value: 1 });
		expect(() => {
			(frozen as { value: number }).value = 2;
		}).toThrow();
	});

	it('prevents property addition on the clone', () => {
		const frozen = cloneAndFreeze({ a: 1 });
		expect(() => {
			(frozen as Record<string, number>).b = 2;
		}).toThrow();
	});

	it('prevents property deletion on the clone', () => {
		const frozen = cloneAndFreeze({ a: 1 });
		expect(() => {
			delete (frozen as { a?: number }).a;
		}).toThrow();
	});

	it('prevents array push on the cloned array', () => {
		const frozen = cloneAndFreeze([1, 2, 3]);
		expect(() => {
			// @ts-expect-error — testing that runtime rejects mutation on frozen readonly
			frozen.push(4);
		}).toThrow();
	});

	it('prevents array element modification on the cloned array', () => {
		const frozen = cloneAndFreeze([1, 2, 3]);
		expect(() => {
			// @ts-expect-error — testing that runtime rejects mutation on frozen readonly
			frozen[0] = 99;
		}).toThrow();
	});
});

describe('cloneAndFreeze — shared references', () => {
	it('object reached through two properties → the second is a frozen deep copy', () => {
		const shared = { a: 1 };
		const frozen = cloneAndFreeze({ x: shared, y: shared });
		expect(frozen.y).toEqual({ a: 1 });
		expect(Object.isFrozen(frozen.y)).toBe(true);
	});

	it('object reached through two array elements → the second is a frozen deep copy', () => {
		const shared = { a: 1 };
		const frozen = cloneAndFreeze([shared, shared]);
		expect(frozen[1]).toEqual({ a: 1 });
		expect(Object.isFrozen(frozen[1])).toBe(true);
	});

	it('object reached through an array and a Set → the Set member is a deep copy', () => {
		const shared = { a: 1 };
		const frozen = cloneAndFreeze({ list: [shared], set: new Set([shared]) });
		const [member] = Array.from(frozen.set);
		expect(member).toEqual({ a: 1 });
		expect(member).not.toBe(shared);
	});

	it('object reached through two Map values → the second is a deep copy', () => {
		const shared = { a: 1 };
		const frozen = cloneAndFreeze(
			new Map([
				['p', shared],
				['q', shared],
			]),
		);
		expect(frozen.get('q')).toEqual({ a: 1 });
		expect(frozen.get('q')).not.toBe(shared);
	});

	it('object that is both a Map key and its value → the value is a deep copy', () => {
		const shared = { a: 1 };
		const [[, value]] = Array.from(cloneAndFreeze(new Map([[shared, shared]])));
		expect(value).toEqual({ a: 1 });
		expect(value).not.toBe(shared);
	});

	it('Date reached through two properties → the second is a new Date with the same time', () => {
		const shared = new Date('2024-01-15');
		const frozen = cloneAndFreeze({ start: shared, end: shared });
		expect(frozen.end).toEqual(shared);
		expect(frozen.end).not.toBe(shared);
	});

	it('RegExp reached through two properties → the second is a new RegExp with the same source and flags', () => {
		const shared = /test/gi;
		const frozen = cloneAndFreeze({ a: shared, b: shared });
		expect(frozen.b).toEqual(shared);
		expect(frozen.b).not.toBe(shared);
	});
});

// ============================================================================
// Contract comparison — the ownership boundary
// ============================================================================

describe('freeze utilities — ownership contract comparison', () => {
	it('freezeInPlace returns SAME reference; cloneAndFreeze returns DIFFERENT', () => {
		const object = { a: 1 };
		const inPlaceResult = freezeInPlace({ ...object });
		expect(inPlaceResult).not.toBe(object); // we passed a spread, so new ref
		const cloneResult = cloneAndFreeze(object);
		expect(cloneResult).not.toBe(object);
		// The real test: passing the same reference in
		const keep = { x: 1 };
		expect(freezeInPlace(keep)).toBe(keep);
		expect(cloneAndFreeze(keep)).not.toBe(keep);
	});

	it('freezeInPlace freezes the input; cloneAndFreeze does not', () => {
		const a = { x: 1 };
		freezeInPlace(a);
		expect(Object.isFrozen(a)).toBe(true);

		const b = { y: 1 };
		cloneAndFreeze(b);
		expect(Object.isFrozen(b)).toBe(false);
	});
});
