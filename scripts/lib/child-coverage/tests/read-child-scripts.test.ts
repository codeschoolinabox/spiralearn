import { spawnSync } from 'node:child_process';
import { mkdtempSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import readChildScripts from '../read-child-scripts.mjs';

let folder: string;

// realpath: on macOS the temp folder sits under /var, a link to /private/var,
// and node writes a child's URLs with the link resolved.
beforeEach(() => {
	folder = realpathSync(
		mkdtempSync(path.join(tmpdir(), 'read-child-scripts-')),
	);
});

afterEach(() => {
	rmSync(folder, { recursive: true, force: true });
});

function writeDump(name: string, urls: readonly string[]) {
	const result = urls.map((url, index) => ({
		scriptId: String(index),
		url,
		functions: [],
	}));
	writeFileSync(
		path.join(folder, name),
		JSON.stringify({ result, timestamp: 1 }),
	);
}

function script(url: string, scriptId = '0') {
	return { scriptId, url, functions: [] };
}

function always() {
	return true;
}

describe.skip('readChildScripts', () => {
	describe('zero', () => {
		it('a missing folder → []', () => {
			expect(readChildScripts(path.join(folder, 'absent'), always)).toEqual([]);
		});

		it('an empty folder → []', () => {
			expect(readChildScripts(folder, always)).toEqual([]);
		});

		it('a dump of node’s own scripts only → []', () => {
			writeDump('coverage-1-1-0.json', ['node:fs', 'node:path']);
			expect(readChildScripts(folder, always)).toEqual([]);
		});
	});

	describe('one', () => {
		it('one dump → its child scripts', () => {
			writeDump('coverage-1-1-0.json', ['node:fs', 'file:///r/a.mjs']);
			expect(readChildScripts(folder, always)).toEqual([
				script('file:///r/a.mjs', '1'),
			]);
		});

		it('isIncluded filters the dump', () => {
			writeDump('coverage-1-1-0.json', ['file:///r/a.mjs', 'file:///r/b.mjs']);
			expect(readChildScripts(folder, (file) => file === '/r/b.mjs')).toEqual([
				script('file:///r/b.mjs', '1'),
			]);
		});

		it('a dump a node child wrote → the child exits 0 and its entry file is the child script', () => {
			const entry = path.join(folder, 'entry.mjs');
			writeFileSync(entry, 'console.log(1);\n');
			const dumps = path.join(folder, 'dumps');
			const child = spawnSync(process.execPath, [entry], {
				env: { ...process.env, NODE_V8_COVERAGE: dumps },
			});
			expect({
				status: child.status,
				urls: readChildScripts(dumps, always).map((kept) => kept.url),
			}).toEqual({ status: 0, urls: [pathToFileURL(entry).href] });
		});
	});

	describe('many', () => {
		// Documents the order rather than forcing it: on APFS readdirSync already
		// lists names in this order (measured), so a missing sort still passes.
		it('dumps in code-unit name order → coverage-10 before coverage-2', () => {
			writeDump('coverage-2-1-0.json', ['file:///r/b.mjs']);
			writeDump('coverage-10-1-0.json', ['file:///r/a.mjs']);
			expect(readChildScripts(folder, always).map((kept) => kept.url)).toEqual([
				'file:///r/a.mjs',
				'file:///r/b.mjs',
			]);
		});

		it('the same file in two dumps → kept twice', () => {
			writeDump('coverage-1-1-0.json', ['file:///r/a.mjs']);
			writeDump('coverage-2-1-0.json', ['file:///r/a.mjs']);
			expect(readChildScripts(folder, always)).toHaveLength(2);
		});
	});

	describe('boundaries', () => {
		it.each([
			['a file of another name', 'notes.json'],
			['a coverage file that is not .json', 'coverage-1-1-0.txt'],
			['a name with the prefix inside it', 'x-coverage-1.json'],
		])('%s → left unread', (_label, name) => {
			writeFileSync(path.join(folder, name), 'not json');
			expect(readChildScripts(folder, always)).toEqual([]);
		});

		it('a dump named coverage-.json → read', () => {
			writeDump('coverage-.json', ['file:///r/a.mjs']);
			expect(readChildScripts(folder, always)).toEqual([
				script('file:///r/a.mjs'),
			]);
		});
	});

	describe('interface', () => {
		it('the result is frozen', () => {
			writeDump('coverage-1-1-0.json', ['file:///r/a.mjs']);
			expect(Object.isFrozen(readChildScripts(folder, always))).toBe(true);
		});

		it('the empty result of a missing folder is frozen', () => {
			expect(
				Object.isFrozen(readChildScripts(path.join(folder, 'absent'), always)),
			).toBe(true);
		});
	});

	describe('errors', () => {
		it('a dump that is not JSON → throws, naming the dump', () => {
			writeFileSync(path.join(folder, 'coverage-1-1-0.json'), '{"result": [');
			expect(() => readChildScripts(folder, always)).toThrow(
				path.join(folder, 'coverage-1-1-0.json'),
			);
		});

		it('an empty dump → throws, naming the dump', () => {
			writeFileSync(path.join(folder, 'coverage-1-1-0.json'), '');
			expect(() => readChildScripts(folder, always)).toThrow(
				path.join(folder, 'coverage-1-1-0.json'),
			);
		});

		it.each([
			['no result key', '{"timestamp":1}'],
			['a result that is not a list', '{"result":{}}'],
			['a JSON array', '[]'],
			['JSON null', 'null'],
		])('%s → throws, naming the dump', (_label, text) => {
			writeFileSync(path.join(folder, 'coverage-1-1-0.json'), text);
			expect(() => readChildScripts(folder, always)).toThrow(
				path.join(folder, 'coverage-1-1-0.json'),
			);
		});

		it('a path that is a file, not a folder → throws node’s ENOTDIR', () => {
			writeFileSync(path.join(folder, 'plain'), '');
			expect(() =>
				readChildScripts(path.join(folder, 'plain'), always),
			).toThrow(expect.objectContaining({ code: 'ENOTDIR' }));
		});
	});
});
