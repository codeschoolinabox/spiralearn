// The browser-side interop pin (born as the increment-3 🔍 diagnostic):
// @babel/standalone marks __esModule while shipping no default, so a
// DEFAULT import interops to undefined under Vite's client pipeline while
// node hands the whole exports — the measured reason instrument.ts uses
// the NAMED import. Row one asserts the failure mode stays real; rows two
// and three pin the named surface and the full pipeline in a real browser.
import BabelDefault, { packages } from '@babel/standalone';
import { describe, expect, it } from 'vitest';

import instrument from '../instrument.js';
import resolveOptions from '../resolve-options.js';
import createCollector from '../runtime/create-collector.js';

describe('babel interop under the browser pipeline', () => {
	it('the default import is undefined here (the diagnosed page failure)', () => {
		expect(typeof BabelDefault).toBe('undefined');
	});

	it('the named packages import parses and generates', () => {
		const parsed = packages.parser.parse('1 + 2;', { sourceType: 'script' });
		expect(packages.generator.default(parsed).code).toBe('1 + 2;');
	});

	it('the full pipeline traces a statement in the browser', () => {
		const resolved = resolveOptions({
			resolve: false,
			expression: false,
			scopes: false,
		});
		const program = instrument({
			code: '1 + 2;',
			sourceType: 'script',
			options: resolved,
		});
		const collector = createCollector({
			namespace: program.namespace,
			programStamp: program.programStamp,
			residual: {
				filters: {
					expression: {
						variables: resolved.expression.variables.filter,
						operators: resolved.expression.operators.filter,
						properties: resolved.expression.properties.filter,
						functions: resolved.expression.functions.filter,
					},
					statements: { variables: resolved.statements.variables.filter },
				},
				range: resolved.range,
				data: { logs: resolved.data.logs, dt: resolved.data.dt },
			},
			maxSites: null,
			maxTime: null,
			maxIterations: null,
		});
		// eslint-disable-next-line @typescript-eslint/no-implied-eval, sonarjs/code-eval -- the probe executes the module's own instrumented output, the harness's own documented move
		new Function(program.namespace, program.code)(collector.global);
		expect(
			collector.events().filter((event) => event.semantics !== 'lifecycle'),
		).toMatchObject([
			{ category: 'expressionStatement', nodePath: '$.body.0' },
		]);
	});
});
