import { describe, expect, it } from 'vitest';

import traceInNode from './pipeline-harness.js';

describe('the lifecycle-anchor family', () => {
	it('a trace opens with the four lifecycle anchors', () => {
		const { events } = traceInNode('let x = 1;');
		expect(
			events
				.slice(0, 4)
				.map((event) => (event.semantics === 'lifecycle' ? event.phase : null)),
		).toEqual(['source', 'tokens', 'ast', 'environment']);
	});

	it('the anchor family passes every filter', () => {
		const { events } = traceInNode('let x = 1;', {
			expression: false,
			statements: false,
			scopes: false,
			resolve: { dependent: false },
		});
		expect(
			events.filter((event) => event.semantics === 'lifecycle'),
		).toHaveLength(4);
	});

	it('anchors carry the whole-program stamp at nodePath $', () => {
		const code = 'let x = 1;';
		const { events } = traceInNode(code);
		expect(events.slice(0, 4)).toMatchObject([
			{
				step: 1,
				semantics: 'lifecycle',
				category: 'lifecycle',
				phase: 'source',
				nodePath: '$',
				type: 'Program',
				loc: { start: { line: 1, column: 0 }, end: { line: 1, column: 10 } },
				start: 0,
				end: 10,
				source: code,
			},
			{ step: 2, phase: 'tokens', category: 'lifecycle', nodePath: '$' },
			{ step: 3, phase: 'ast', category: 'lifecycle', nodePath: '$' },
			{ step: 4, phase: 'environment', category: 'lifecycle', nodePath: '$' },
		]);
	});

	it('empty code traces to the anchor family', () => {
		const { events } = traceInNode('', { scopes: false });
		expect(events).toMatchObject([
			{ semantics: 'lifecycle', start: 0, end: 0, source: '' },
			{ semantics: 'lifecycle', start: 0, end: 0, source: '' },
			{ semantics: 'lifecycle', start: 0, end: 0, source: '' },
			{ semantics: 'lifecycle', start: 0, end: 0, source: '' },
		]);
	});
});
