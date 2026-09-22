import { describe, expect, it } from 'vitest';

import traceInNode, { matchesEvent, narrowEvent } from './pipeline-harness.js';

describe('the scope lifecycle', () => {
	it.skip('a block scope creates then enters', () => {
		const { events } = traceInNode('{ let inner = 1; }');
		const blockEvents = events.filter(
			(event) => event.category === 'scope' && event.kind === 'block',
		);
		expect(
			blockEvents
				.slice(0, 2)
				.map((event) => narrowEvent(event, { category: 'scope' }).event),
		).toEqual(['create', 'enter']);
	});

	it.skip('a for scope pushes per iteration', () => {
		const { events } = traceInNode('for (let i = 0; i < 2; i = i + 1) { i; }');
		expect(
			events.filter((event) =>
				matchesEvent(event, {
					category: 'scope',
					kind: 'for',
					event: 'create',
				}),
			),
		).toHaveLength(2);
	});

	it.skip('a function scope pushes per call', () => {
		const { events } = traceInNode('function f() {} f(); f();');
		expect(
			events.filter((event) =>
				matchesEvent(event, {
					category: 'scope',
					kind: 'function',
					event: 'create',
				}),
			),
		).toHaveLength(2);
	});

	it.skip('a break emits its pop reason before the jump', () => {
		const { events } = traceInNode('while (true) { break; } "after";');
		const pop = events.find((event) =>
			matchesEvent(event, { category: 'scope', reason: 'break' }),
		);
		const jump = events.find((event) => event.category === 'jump');
		expect(
			narrowEvent(pop, { category: 'scope', reason: 'break' }).step,
		).toBeLessThan(narrowEvent(jump, { category: 'jump' }).step);
	});

	it.skip('a catch scope creates on the caught path', () => {
		const { events } = traceInNode('try { missing; } catch (error) { error; }');
		expect(
			events.some(
				(event) => event.category === 'scope' && event.kind === 'catch',
			),
		).toBe(true);
	});

	it.skip('a scope declare burst carries every binding at entry', () => {
		const { events } = traceInNode('let a = 1; var b = 2;');
		const declares = events.filter((event) =>
			matchesEvent(event, { category: 'variable', event: 'declare' }),
		);
		expect(
			declares
				.map((event) => narrowEvent(event, { category: 'variable' }).name)
				.toSorted((left, right) => left.localeCompare(right)),
		).toEqual(['a', 'b']);
	});
});
