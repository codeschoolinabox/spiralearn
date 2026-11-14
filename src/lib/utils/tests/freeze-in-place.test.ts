/**
 * @file Unit tests for `freezeInPlace` (the ownership comparison with `cloneAndFreeze` is in clone-and-freeze.test.ts).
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

import freezeInPlace from '../freeze-in-place.js';

// ============================================================================
// freezeInPlace
// ============================================================================

describe('freezeInPlace — Zero', () => {
	it('returns null as-is', () => {
		expect(freezeInPlace(null)).toBe(null);
	});

	it('returns undefined as-is', () => {
		// eslint-disable-next-line unicorn/no-useless-undefined -- undefined is the input under test
		expect(freezeInPlace(undefined)).toBe(undefined);
	});

	it('returns an empty object frozen in place', () => {
		const object = {};
		const result = freezeInPlace(object);
		expect(result).toBe(object);
		expect(Object.isFrozen(object)).toBe(true);
	});

	it('returns an empty array frozen in place', () => {
		const array: unknown[] = [];
		const result = freezeInPlace(array);
		expect(result).toBe(array);
		expect(Object.isFrozen(array)).toBe(true);
	});
});

describe('freezeInPlace — One (primitives and single-key objects)', () => {
	it('returns a number as-is', () => {
		expect(freezeInPlace(42)).toBe(42);
	});

	it('returns a string as-is', () => {
		expect(freezeInPlace('hello')).toBe('hello');
	});

	it('returns a boolean as-is', () => {
		expect(freezeInPlace(true)).toBe(true);
	});

	it('freezes a single-key object in place', () => {
		const object = { a: 1 };
		freezeInPlace(object);
		expect(Object.isFrozen(object)).toBe(true);
	});

	it('returns the same reference (identity preservation)', () => {
		const object = { a: 1 };
		expect(freezeInPlace(object)).toBe(object);
	});
});

describe('freezeInPlace — Many (nested structures)', () => {
	it('freezes nested objects in place', () => {
		const nested = { inner: 1 };
		const object = { nested };
		freezeInPlace(object);
		expect(Object.isFrozen(object.nested)).toBe(true);
	});

	it('freezes deeply nested objects (4 levels)', () => {
		const object = { a: { b: { c: { d: 1 } } } };
		freezeInPlace(object);
		expect(Object.isFrozen(object.a.b.c)).toBe(true);
	});

	it('freezes arrays in place', () => {
		const array = [1, 2, 3];
		freezeInPlace(array);
		expect(Object.isFrozen(array)).toBe(true);
	});

	it('freezes nested arrays', () => {
		const object = { items: [1, 2, 3] };
		freezeInPlace(object);
		expect(Object.isFrozen(object.items)).toBe(true);
	});

	it('freezes objects inside arrays', () => {
		const array = [{ a: 1 }, { b: 2 }];
		freezeInPlace(array);
		expect(Object.isFrozen(array[0])).toBe(true);
		expect(Object.isFrozen(array[1])).toBe(true);
	});

	it('preserves inner references (same nested ref as before)', () => {
		const nested = { value: 1 };
		const object = { nested };
		freezeInPlace(object);
		expect(object.nested).toBe(nested);
	});
});

describe('freezeInPlace — Boundaries (circular refs + already-frozen)', () => {
	it('handles circular references without infinite recursion', () => {
		type Cyclic = { value: number; self?: Cyclic };
		const object: Cyclic = { value: 1 };
		object.self = object;
		expect(() => freezeInPlace(object)).not.toThrow();
		expect(Object.isFrozen(object)).toBe(true);
	});

	it('handles parent back-references (ASTNode-style)', () => {
		type Node = { name: string; parent: Node | null; children: Node[] };
		const root: Node = { name: 'root', parent: null, children: [] };
		const child: Node = { name: 'child', parent: root, children: [] };
		root.children.push(child);
		expect(() => freezeInPlace(root)).not.toThrow();
		expect(Object.isFrozen(root)).toBe(true);
		expect(Object.isFrozen(child)).toBe(true);
	});

	it('handles an already-frozen object without error', () => {
		const frozen = Object.freeze({ a: 1 });
		expect(() => freezeInPlace(frozen)).not.toThrow();
	});

	it('handles a deeply-frozen object without error', () => {
		const object = { nested: Object.freeze({ value: 1 }) };
		Object.freeze(object);
		expect(() => freezeInPlace(object)).not.toThrow();
	});
});

describe('freezeInPlace — Interfaces (immutability contract)', () => {
	it('prevents property modification', () => {
		const object = freezeInPlace({ value: 1 });
		expect(() => {
			(object as { value: number }).value = 2;
		}).toThrow();
	});

	it('prevents property addition', () => {
		const object = freezeInPlace({ a: 1 });
		expect(() => {
			(object as Record<string, number>).b = 2;
		}).toThrow();
	});

	it('prevents property deletion', () => {
		const object = freezeInPlace({ a: 1 });
		expect(() => {
			delete (object as { a?: number }).a;
		}).toThrow();
	});

	it('prevents nested property modification', () => {
		const object = freezeInPlace({ outer: { inner: 1 } });
		expect(() => {
			(object.outer as { inner: number }).inner = 2;
		}).toThrow();
	});

	it('prevents array push', () => {
		const array = freezeInPlace([1, 2, 3]);
		expect(() => {
			// @ts-expect-error — testing that runtime rejects mutation on frozen readonly
			array.push(4);
		}).toThrow();
	});
});
