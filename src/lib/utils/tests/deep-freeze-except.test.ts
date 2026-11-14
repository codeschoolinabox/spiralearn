import { describe, expect, it } from 'vitest';

import deepFreezeExcept from '../deep-freeze-except.js';

describe('deepFreezeExcept', () => {
	describe('primitives', () => {
		it('returns null as-is', () => {
			expect(deepFreezeExcept(null)).toBe(null);
		});

		it('returns numbers as-is', () => {
			expect(deepFreezeExcept(42)).toBe(42);
		});
	});

	describe('empty object', () => {
		it('freezes it', () => {
			expect(Object.isFrozen(deepFreezeExcept({}))).toBe(true);
		});

		it('returns the same reference', () => {
			const object = {};
			expect(deepFreezeExcept(object)).toBe(object);
		});
	});

	describe('null property values', () => {
		it('freezes the sibling of a null property', () => {
			const object = { empty: null, inner: { value: 1 } };
			deepFreezeExcept(object);
			expect(Object.isFrozen(object.inner)).toBe(true);
		});
	});

	describe('nested structures', () => {
		it('freezes a nested object', () => {
			const object = { inner: { value: 1 } };
			deepFreezeExcept(object);
			expect(Object.isFrozen(object.inner)).toBe(true);
		});

		it('freezes objects inside an array', () => {
			const array = [{ a: 1 }];
			deepFreezeExcept(array);
			expect(Object.isFrozen(array[0])).toBe(true);
		});

		it('freezes the array itself, not just its elements', () => {
			const array = [{ a: 1 }];
			deepFreezeExcept(array);
			expect(Object.isFrozen(array)).toBe(true);
		});

		it('preserves nested reference identity', () => {
			const inner = { value: 1 };
			const object = { inner };
			deepFreezeExcept(object);
			expect(object.inner).toBe(inner);
		});
	});

	describe('except set', () => {
		it('does not freeze an excepted top-level object', () => {
			const foreign = { mutable: 1 };
			deepFreezeExcept({ foreign }, new Set([foreign]));
			expect(Object.isFrozen(foreign)).toBe(false);
		});

		it('does not freeze an excepted object nested inside an array', () => {
			const foreign = { mutable: 1 };
			deepFreezeExcept({ items: [foreign] }, new Set([foreign]));
			expect(Object.isFrozen(foreign)).toBe(false);
		});

		it('leaves an excepted object’s children mutable', () => {
			const foreign = { child: { deep: 1 } };
			deepFreezeExcept({ foreign }, new Set([foreign]));
			expect(Object.isFrozen(foreign.child)).toBe(false);
		});

		it('does not freeze an excepted object reached via two paths', () => {
			const foreign = { mutable: 1 };
			deepFreezeExcept(
				{ a: foreign, b: { nested: foreign } },
				new Set([foreign]),
			);
			expect(Object.isFrozen(foreign)).toBe(false);
		});

		it('still freezes a non-excepted sibling in the same call', () => {
			const foreign = { mutable: 1 };
			const sibling = { frozen: 1 };
			deepFreezeExcept({ foreign, sibling }, new Set([foreign]));
			expect(Object.isFrozen(sibling)).toBe(true);
		});

		it('does not freeze the root when the root itself is excepted', () => {
			const foreign = { mutable: 1 };
			deepFreezeExcept(foreign, new Set([foreign]));
			expect(Object.isFrozen(foreign)).toBe(false);
		});

		it('returns the same reference when except is populated', () => {
			const foreign = { mutable: 1 };
			const object = { foreign };
			expect(deepFreezeExcept(object, new Set([foreign]))).toBe(object);
		});
	});

	describe('functions', () => {
		it('returns a function by identity, unfrozen', () => {
			const attached = () => 1;
			const object = { attached };
			deepFreezeExcept(object);
			expect(object.attached).toBe(attached);
		});
	});

	describe('cycles', () => {
		it('terminates on a self-referential object', () => {
			const object: { self?: unknown } = {};
			object.self = object;
			expect(() => deepFreezeExcept(object)).not.toThrow();
		});

		it('freezes every node of a two-object cycle', () => {
			const a: { b?: unknown } = {};
			const b: { a?: unknown } = { a };
			a.b = b;
			deepFreezeExcept(a);
			expect(Object.isFrozen(b)).toBe(true);
		});

		it('freezes a cycle reached through an array', () => {
			const array: unknown[] = [];
			array.push(array);
			deepFreezeExcept(array);
			expect(Object.isFrozen(array)).toBe(true);
		});
	});

	describe('already-frozen input', () => {
		it('handles an already-frozen object without error', () => {
			const frozen = Object.freeze({ a: 1 });
			expect(() => deepFreezeExcept(frozen)).not.toThrow();
		});
	});

	describe('regular expressions', () => {
		it('leaves a RegExp unfrozen', () => {
			const object = { pattern: /find me/g };
			deepFreezeExcept(object);
			expect(Object.isFrozen(object.pattern)).toBe(false);
		});

		it('a global regex still matches after the freeze — lastIndex writes', () => {
			const object = { pattern: /a/g };
			deepFreezeExcept(object);
			const firstMatch = object.pattern.test('aa');
			const secondMatch = object.pattern.test('aa');
			expect(firstMatch && secondMatch).toBe(true);
		});
	});

	describe('a shared record', () => {
		it('records the root a completed call froze', () => {
			const record = new WeakSet<object>();
			const root = {};
			deepFreezeExcept(root, undefined, record);
			expect(record.has(root)).toBe(true);
		});

		it('records a nested object a completed call froze', () => {
			const record = new WeakSet<object>();
			const root = { inner: {} };
			deepFreezeExcept(root, undefined, record);
			expect(record.has(root.inner)).toBe(true);
		});

		it('does not record an object it excepted', () => {
			const record = new WeakSet<object>();
			const foreign = {};
			deepFreezeExcept({ foreign }, new Set([foreign]), record);
			expect(record.has(foreign)).toBe(false);
		});

		it('does not record a RegExp it skipped', () => {
			const record = new WeakSet<object>();
			const root = { pattern: /a/g };
			deepFreezeExcept(root, undefined, record);
			expect(record.has(root.pattern)).toBe(false);
		});

		it('returns a recorded root unread, even revoked since', () => {
			const record = new WeakSet<object>();
			const { proxy, revoke } = Proxy.revocable({}, {});
			deepFreezeExcept(proxy, undefined, record);
			revoke();
			expect(() => deepFreezeExcept(proxy, undefined, record)).not.toThrow();
		});

		it('does not read a recorded object a new wrapper holds', () => {
			const record = new WeakSet<object>();
			const { proxy, revoke } = Proxy.revocable({}, {});
			deepFreezeExcept(proxy, undefined, record);
			revoke();
			expect(() =>
				deepFreezeExcept({ inner: proxy }, undefined, record),
			).not.toThrow();
		});

		it('freezes the new wrapper that holds a recorded object', () => {
			const record = new WeakSet<object>();
			const shared = deepFreezeExcept({ deep: {} }, undefined, record);
			const wrapper = { shared };
			deepFreezeExcept(wrapper, undefined, record);
			expect(Object.isFrozen(wrapper)).toBe(true);
		});

		it('still walks an object frozen some other way', () => {
			const record = new WeakSet<object>();
			const inner = {};
			deepFreezeExcept({ outer: Object.freeze({ inner }) }, undefined, record);
			expect(Object.isFrozen(inner)).toBe(true);
		});

		it('freezes an object an earlier call excepted, once a later call reaches it', () => {
			const record = new WeakSet<object>();
			const foreign = {};
			deepFreezeExcept({ foreign }, new Set([foreign]), record);
			deepFreezeExcept({ foreign }, undefined, record);
			expect(Object.isFrozen(foreign)).toBe(true);
		});

		it('records nothing from a call with a non-empty except', () => {
			const record = new WeakSet<object>();
			const foreign = {};
			const root = { foreign };
			deepFreezeExcept(root, new Set([foreign]), record);
			expect(record.has(root)).toBe(false);
		});

		it('records nothing from a call that throws', () => {
			const record = new WeakSet<object>();
			const root = { bytes: new Uint8Array(1) };
			expect(() => deepFreezeExcept(root, undefined, record)).toThrow(
				TypeError,
			);
			expect(record.has(root)).toBe(false);
		});

		it('walks again, in a later call, what a throwing call froze', () => {
			const record = new WeakSet<object>();
			const reader = { read: (): number => failRead() };
			const child = {};
			const root = {
				get bad() {
					return reader.read();
				},
				child,
			};
			expect(() => deepFreezeExcept(root, undefined, record)).toThrow();
			reader.read = () => 0;
			deepFreezeExcept(root, undefined, record);
			expect(Object.isFrozen(child)).toBe(true);
		});

		it('starts each call without a record of its own passed', () => {
			const { proxy, revoke } = Proxy.revocable({}, {});
			deepFreezeExcept({ inner: proxy });
			revoke();
			expect(() => deepFreezeExcept({ inner: proxy })).toThrow(TypeError);
		});

		it('still skips a recorded object in a call with a non-empty except', () => {
			const record = new WeakSet<object>();
			const { proxy, revoke } = Proxy.revocable({}, {});
			deepFreezeExcept(proxy, undefined, record);
			revoke();
			expect(() =>
				deepFreezeExcept({ inner: proxy }, new Set([{}]), record),
			).not.toThrow();
		});

		it('does not read an excepted object', () => {
			const { proxy, revoke } = Proxy.revocable({}, {});
			revoke();
			expect(() =>
				deepFreezeExcept({ inner: proxy }, new Set([proxy])),
			).not.toThrow();
		});
	});

	describe('a long flat reference chain', () => {
		it('freezes fifty thousand chained objects without overflowing', () => {
			// the walk must not spend call-stack depth per object — a token
			// stream chains this shape through `next`
			type Link = { next?: Link };
			const head: Link = {};
			let tail = head;
			for (let index = 0; index < 50_000; index += 1) {
				const link: Link = {};
				tail.next = link;
				tail = link;
			}
			deepFreezeExcept(head);
			expect(Object.isFrozen(tail)).toBe(true);
		});
	});

	describe('prevents mutation', () => {
		it('throws when a frozen property is reassigned', () => {
			const object = deepFreezeExcept({ value: 1 });
			expect(() => {
				(object as { value: number }).value = 2;
			}).toThrow();
		});
	});
});

function failRead(): never {
	throw new Error('the read fails');
}
