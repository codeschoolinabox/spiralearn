import { describe, expect, it } from 'vitest';

import instrument from '../instrument.js';
import resolveOptions from '../resolve-options.js';
import createCollector from '../runtime/create-collector.js';

import traceInNode from './pipeline-harness.js';

describe('the statement layer — expressionStatement', () => {
	it('an expression statement events under its gate', () => {
		const { events } = traceInNode('1 + 2;', {
			resolve: false,
			expression: false,
			scopes: false,
		});
		expect(
			events.filter((event) => event.semantics !== 'lifecycle'),
		).toMatchObject([
			{
				step: 5,
				semantics: 'statement',
				category: 'expressionStatement',
				event: 'evaluate',
				nodePath: '$.body.0',
				type: 'ExpressionStatement',
				loc: { start: { line: 1, column: 0 }, end: { line: 1, column: 6 } },
				start: 0,
				end: 6,
				source: '1 + 2;',
			},
		]);
	});

	it('each expression statement events once, in order', () => {
		const { events } = traceInNode('1 + 2; 7;', {
			resolve: false,
			expression: false,
			scopes: false,
		});
		expect(
			events.filter((event) => event.semantics !== 'lifecycle'),
		).toMatchObject([
			{ nodePath: '$.body.0', step: 5 },
			{
				nodePath: '$.body.1',
				step: 6,
				start: 7,
				end: 9,
				loc: { start: { line: 1, column: 7 }, end: { line: 1, column: 9 } },
				source: '7;',
			},
		]);
	});

	it('a traced statement counts one visit per evaluation', () => {
		const { visitCounts } = traceInNode('1 + 2;', {
			resolve: false,
			expression: false,
			scopes: false,
		});
		expect(visitCounts['$.body.0']).toBe(1);
	});

	it('expressionStatement off bakes no statement event', () => {
		const { events } = traceInNode('1 + 2; 7;', {
			resolve: false,
			expression: false,
			scopes: false,
			statements: { expressionStatement: false },
		});
		expect(
			events.filter((event) => event.semantics !== 'lifecycle'),
		).toHaveLength(0);
	});

	it('a program with no expression statements instruments byte-identical', () => {
		const code = 'export const a = 1;';
		const program = instrument({
			code,
			sourceType: 'module',
			options: resolveOptions({}),
		});
		expect(program.code).toBe(code);
	});

	it('a mispaired collector call is a loud protocol defect', () => {
		const collector = createCollector({
			namespace: '__V__',
			programStamp: {
				loc: { start: { line: 1, column: 0 }, end: { line: 1, column: 0 } },
				start: 0,
				end: 0,
				source: '',
			},
			residual: {
				filters: {
					expression: {
						variables: { mode: 'none', names: [] },
						operators: { mode: 'none', names: [] },
						properties: { mode: 'none', names: [] },
						functions: { mode: 'none', names: [] },
					},
					statements: { variables: { mode: 'none', names: [] } },
				},
				range: null,
				data: { logs: true, dt: true },
			},
			maxSites: null,
			maxTime: null,
			maxIterations: null,
		});
		expect(() =>
			(collector.global['es'] as (index: number) => void)(0),
		).toThrow(/unregistered site/);
	});

	it('a second-line statement carries its own span', () => {
		const { events } = traceInNode('1 + 2;\n7;', {
			resolve: false,
			expression: false,
			scopes: false,
		});
		expect(
			events.filter((event) => event.semantics !== 'lifecycle'),
		).toMatchObject([
			{ nodePath: '$.body.0', start: 0, end: 6 },
			{
				nodePath: '$.body.1',
				start: 7,
				end: 9,
				loc: { start: { line: 2, column: 0 }, end: { line: 2, column: 2 } },
				source: '7;',
			},
		]);
	});
});
