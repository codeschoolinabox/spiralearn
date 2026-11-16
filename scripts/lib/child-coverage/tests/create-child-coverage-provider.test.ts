import { spawnSync } from 'node:child_process';
import {
	mkdtempSync,
	realpathSync,
	rmSync,
	writeFileSync,
	mkdirSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { V8CoverageProvider } from '@vitest/coverage-v8/dist/provider.js';
import libCoverage from 'istanbul-lib-coverage';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import CHILD_COVERAGE_CARRIER from '../child-coverage-carrier.mjs';
import createChildCoverageProvider from '../create-child-coverage-provider.mjs';

type Context = Parameters<V8CoverageProvider['initialize']>[0];
type Options = Parameters<V8CoverageProvider['generateCoverage']>[0];

// One statement per line, so each line's count is the count of the run that
// reached it.
const FIXTURE_SOURCE = [
	'const n = Number(process.argv[2]);',
	'if (n > 1) {',
	"\tconsole.log('big');",
	'}',
	'',
].join('\n');

// Two functions, each with a path no run here takes (n > 0 always): the
// argument names which functions a child calls.
const TWO_FUNCTIONS_SOURCE = [
	'function a(n) {',
	'\tif (n > 0) {',
	"\t\treturn 'a+';",
	'\t}',
	"\treturn 'a-';",
	'}',
	'function b(n) {',
	'\tif (n > 0) {',
	"\t\treturn 'b+';",
	'\t}',
	"\treturn 'b-';",
	'}',
	'const which = process.argv[2];',
	"if (which.includes('a')) a(1);",
	"if (which.includes('b')) b(1);",
	'',
].join('\n');

const OPTIONS = { allTestsRun: true } as Options;

let root: string;
let fixture: string;

// realpath: on macOS the temp folder sits under /var, a link to /private/var,
// and node writes a child's URLs with the link resolved.
beforeEach(() => {
	root = realpathSync(mkdtempSync(path.join(tmpdir(), 'child-provider-')));
	fixture = path.join(root, 'fixture.mjs');
	writeFileSync(fixture, FIXTURE_SOURCE);
	vi.stubEnv(CHILD_COVERAGE_CARRIER, 'before');
});

afterEach(() => {
	vi.restoreAllMocks();
	vi.unstubAllEnvs();
	rmSync(root, { recursive: true, force: true });
});

function context(
	coverage: Record<string, unknown> = {},
	shard?: { index: number; count: number },
): Context {
	return {
		version: '2.1.9',
		logger: { warn() {}, log() {}, error() {} },
		config: {
			root,
			shard,
			coverage: {
				all: false,
				include: ['fixture.mjs'],
				exclude: [],
				reportsDirectory: 'coverage',
				...coverage,
			},
		},
	} as unknown as Context;
}

function initialized(coverage: Record<string, unknown> = {}) {
	const provider = createChildCoverageProvider();
	provider.initialize(context(coverage));
	return provider;
}

function runChild(file: string, argument: string) {
	return spawnSync(process.execPath, [file, argument], {
		env: {
			...process.env,
			NODE_V8_COVERAGE: process.env[CHILD_COVERAGE_CARRIER],
		},
	}).status;
}

function stockMapOf(counts: Record<string, Record<string, number>>) {
	return libCoverage.createCoverageMap(
		Object.fromEntries(
			Object.entries(counts).map(([file, s]) => [
				file,
				{
					path: file,
					statementMap: Object.fromEntries(
						Object.keys(s).map((key) => [
							key,
							{
								start: { line: Number(key) + 1, column: 0 },
								end: { line: Number(key) + 1, column: 5 },
							},
						]),
					),
					fnMap: {},
					branchMap: {},
					s,
					f: {},
					b: {},
				},
			]),
		),
	);
}

function stubStock(counts: Record<string, Record<string, number>>) {
	return vi
		.spyOn(V8CoverageProvider.prototype, 'generateCoverage')
		.mockResolvedValue(stockMapOf(counts));
}

// Each branch path of the fixture, keyed by its location: whether any run
// took it. Starts from no child dump, so two calls in one test count apart.
async function takenBranchesOf(...argumentsPerChild: string[]) {
	rmSync(path.join(root, 'coverage'), { recursive: true, force: true });
	writeFileSync(fixture, TWO_FUNCTIONS_SOURCE);
	const provider = initialized();
	for (const argument of argumentsPerChild) runChild(fixture, argument);
	const coverage = (await provider.generateCoverage(OPTIONS)).fileCoverageFor(
		fixture,
	);
	return Object.fromEntries(
		Object.entries(coverage.b).map(([key, counts]) => [
			JSON.stringify(coverage.branchMap[key].loc),
			counts.some((count) => count > 0),
		]),
	);
}

describe('createChildCoverageProvider', () => {
	describe('the instance', () => {
		it('is a V8CoverageProvider', () => {
			expect(createChildCoverageProvider()).toBeInstanceOf(V8CoverageProvider);
		});

		it.each([['initialize'], ['generateCoverage']])(
			'has its own %s, replacing the prototype’s',
			(name) => {
				expect(Object.hasOwn(createChildCoverageProvider(), name)).toBe(true);
			},
		);

		it('its name is custom', () => {
			expect(createChildCoverageProvider().name).toBe('custom');
		});

		it('after initialize, the options it hands vitest name the custom provider', () => {
			const provider = createChildCoverageProvider();
			provider.initialize(context());
			expect(provider.resolveOptions().provider).toBe('custom');
		});

		it('two calls → two instances', () => {
			expect(createChildCoverageProvider()).not.toBe(
				createChildCoverageProvider(),
			);
		});
	});

	describe('initialize', () => {
		it('runs the stock initialize with the context', () => {
			const stock = vi.spyOn(V8CoverageProvider.prototype, 'initialize');
			const ctx = context();
			createChildCoverageProvider().initialize(ctx);
			expect(stock).toHaveBeenCalledWith(ctx);
		});

		it('sets the carrier to child-v8 in the reports directory’s .tmp', () => {
			initialized();
			expect(process.env[CHILD_COVERAGE_CARRIER]).toBe(
				path.join(root, 'coverage', '.tmp', 'child-v8'),
			);
		});

		it('a named reports directory → child-v8 in its .tmp', () => {
			initialized({ reportsDirectory: 'coverage/scripts/x' });
			expect(process.env[CHILD_COVERAGE_CARRIER]).toBe(
				path.join(root, 'coverage', 'scripts', 'x', '.tmp', 'child-v8'),
			);
		});

		it('under --shard → child-v8 in .tmp-<index>-<count>', () => {
			createChildCoverageProvider().initialize(
				context({}, { index: 1, count: 2 }),
			);
			expect(process.env[CHILD_COVERAGE_CARRIER]).toBe(
				path.join(root, 'coverage', '.tmp-1-2', 'child-v8'),
			);
		});
	});

	describe('generateCoverage', () => {
		describe('zero', () => {
			it('no child-dump folder → the stock map’s files', async () => {
				stubStock({ [path.join(root, 'other.mjs')]: { 0: 3 } });
				expect((await initialized().generateCoverage(OPTIONS)).files()).toEqual(
					[path.join(root, 'other.mjs')],
				);
			});

			it('no child-dump folder, no stub → an empty map', async () => {
				expect((await initialized().generateCoverage(OPTIONS)).files()).toEqual(
					[],
				);
			});

			it('a child that ran only an excluded file → an empty map', async () => {
				const provider = initialized();
				const outside = path.join(root, 'outside.mjs');
				writeFileSync(outside, FIXTURE_SOURCE);
				runChild(outside, '2');
				expect((await provider.generateCoverage(OPTIONS)).files()).toEqual([]);
			});
		});

		describe('one', () => {
			it('a child ran the fixture → the fixture is in the report', async () => {
				const provider = initialized();
				runChild(fixture, '2');
				expect((await provider.generateCoverage(OPTIONS)).files()).toEqual([
					fixture,
				]);
			});

			it('a child ran the fixture’s branch → its line counted once', async () => {
				const provider = initialized();
				runChild(fixture, '2');
				const map = await provider.generateCoverage(OPTIONS);
				expect(map.fileCoverageFor(fixture).getLineCoverage()[3]).toBe(1);
			});

			it('a child skipped the fixture’s branch → its line counted zero', async () => {
				const provider = initialized();
				runChild(fixture, '0');
				const map = await provider.generateCoverage(OPTIONS);
				expect(map.fileCoverageFor(fixture).getLineCoverage()[3]).toBe(0);
			});

			it('the child exits 0 under the carrier', () => {
				initialized();
				expect(runChild(fixture, '2')).toBe(0);
			});
		});

		describe('many', () => {
			it('two children ran the branch → its line counted twice', async () => {
				const provider = initialized();
				runChild(fixture, '2');
				runChild(fixture, '3');
				const map = await provider.generateCoverage(OPTIONS);
				expect(map.fileCoverageFor(fixture).getLineCoverage()[3]).toBe(2);
			});

			it.skip('two children ran different functions → each branch of one child that ran both, taken as there', async () => {
				const both = await takenBranchesOf('ab');
				expect(await takenBranchesOf('a', 'b')).toMatchObject(both);
			});

			it.skip('two children ran different functions → a path neither took counts zero', async () => {
				expect(Object.values(await takenBranchesOf('a', 'b'))).toContain(false);
			});

			it('a stock file the children never ran → kept as the stock map has it', async () => {
				const other = path.join(root, 'other.mjs');
				stubStock({ [other]: { 0: 3 } });
				const provider = initialized();
				runChild(fixture, '2');
				const map = await provider.generateCoverage(OPTIONS);
				expect(map.fileCoverageFor(other).s).toEqual({ 0: 3 });
			});

			it('a stock file and a child-only file → both in the report', async () => {
				const other = path.join(root, 'other.mjs');
				stubStock({ [other]: { 0: 3 } });
				const provider = initialized();
				runChild(fixture, '2');
				expect(
					(await provider.generateCoverage(OPTIONS)).files().sort(),
				).toEqual([fixture, other].sort());
			});
		});

		describe('in-process coverage wins', () => {
			it('a fixture a test ran in-process → its stock counts kept', async () => {
				stubStock({ [fixture]: { 0: 7 } });
				const provider = initialized();
				runChild(fixture, '2');
				const map = await provider.generateCoverage(OPTIONS);
				expect(map.fileCoverageFor(fixture).s).toEqual({ 0: 7 });
			});

			it('a fixture a test ran only partly → its stock counts kept', async () => {
				stubStock({ [fixture]: { 0: 0, 1: 3 } });
				const provider = initialized();
				runChild(fixture, '2');
				const map = await provider.generateCoverage(OPTIONS);
				expect(map.fileCoverageFor(fixture).s).toEqual({ 0: 0, 1: 3 });
			});

			it('the stock all-zero entry for the fixture → replaced by the child’s', async () => {
				stubStock({ [fixture]: { 0: 0, 1: 0 } });
				const provider = initialized();
				runChild(fixture, '2');
				const map = await provider.generateCoverage(OPTIONS);
				expect(map.fileCoverageFor(fixture).getLineCoverage()[3]).toBe(1);
			});

			it('a stock entry with no statements → replaced by the child’s', async () => {
				stubStock({ [fixture]: {} });
				const provider = initialized();
				runChild(fixture, '2');
				const map = await provider.generateCoverage(OPTIONS);
				expect(map.fileCoverageFor(fixture).getLineCoverage()[3]).toBe(1);
			});

			it('the stock all-zero entry for the fixture → removed, not merged with the child’s', async () => {
				const alone = initialized();
				runChild(fixture, '2');
				const expected = (
					await alone.generateCoverage(OPTIONS)
				).fileCoverageFor(fixture).statementMap;
				stubStock({ [fixture]: { 0: 0, 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0 } });
				const provider = initialized();
				runChild(fixture, '2');
				const map = await provider.generateCoverage(OPTIONS);
				expect(map.fileCoverageFor(fixture).statementMap).toEqual(expected);
			});
		});

		describe('interface', () => {
			it('runs the stock generateCoverage with the options', async () => {
				const stock = stubStock({});
				await initialized().generateCoverage(OPTIONS);
				expect(stock).toHaveBeenCalledWith(OPTIONS);
			});

			it('options with allTestsRun false → passed on as given', async () => {
				const stock = stubStock({});
				const options = { allTestsRun: false } as Options;
				await initialized().generateCoverage(options);
				expect(stock).toHaveBeenCalledWith({ allTestsRun: false });
			});

			it('converts only the child scripts the run includes', async () => {
				const convert = vi.spyOn(
					V8CoverageProvider.prototype as unknown as Record<
						'convertCoverage',
						(...args: unknown[]) => Promise<unknown>
					>,
					'convertCoverage',
				);
				const provider = initialized();
				const outside = path.join(root, 'outside.mjs');
				writeFileSync(outside, FIXTURE_SOURCE);
				runChild(outside, '2');
				runChild(fixture, '2');
				await provider.generateCoverage(OPTIONS);
				expect(
					(
						convert.mock.calls[0][0] as { result: { url: string }[] }
					).result.map((script) => script.url),
				).toEqual([pathToFileURL(fixture).href]);
			});

			it.skip('two children ran the fixture → converted as one script', async () => {
				const convert = vi.spyOn(
					V8CoverageProvider.prototype as unknown as Record<
						'convertCoverage',
						(...args: unknown[]) => Promise<unknown>
					>,
					'convertCoverage',
				);
				const provider = initialized();
				runChild(fixture, '2');
				runChild(fixture, '3');
				await provider.generateCoverage(OPTIONS);
				expect(
					(
						convert.mock.calls[0][0] as { result: { url: string }[] }
					).result.map((script) => script.url),
				).toEqual([pathToFileURL(fixture).href]);
			});

			it('converts with no transform mode', async () => {
				const convert = vi.spyOn(
					V8CoverageProvider.prototype as unknown as Record<
						'convertCoverage',
						(...args: unknown[]) => unknown
					>,
					'convertCoverage',
				);
				const provider = initialized();
				runChild(fixture, '2');
				await provider.generateCoverage(OPTIONS);
				expect(convert.mock.calls.map((call) => call[2])).toEqual([undefined]);
			});

			it('reads the folder it set, not the carrier as changed later', async () => {
				const provider = initialized();
				runChild(fixture, '2');
				vi.stubEnv(CHILD_COVERAGE_CARRIER, path.join(root, 'elsewhere'));
				expect((await provider.generateCoverage(OPTIONS)).files()).toEqual([
					fixture,
				]);
			});
		});

		describe('errors', () => {
			it('a dump that is not JSON → rejects, naming the dump', async () => {
				const provider = initialized();
				const folder = process.env[CHILD_COVERAGE_CARRIER] ?? '';
				mkdirSync(folder, { recursive: true });
				writeFileSync(path.join(folder, 'coverage-1-1-0.json'), '{');
				await expect(provider.generateCoverage(OPTIONS)).rejects.toThrow(
					path.join(folder, 'coverage-1-1-0.json'),
				);
			});

			it('a dump that is not JSON → the stock report is never built', async () => {
				const stock = stubStock({});
				const provider = initialized();
				const folder = process.env[CHILD_COVERAGE_CARRIER] ?? '';
				mkdirSync(folder, { recursive: true });
				writeFileSync(path.join(folder, 'coverage-1-1-0.json'), '{');
				await provider.generateCoverage(OPTIONS).catch(() => undefined);
				expect(stock).not.toHaveBeenCalled();
			});
		});
	});
});
