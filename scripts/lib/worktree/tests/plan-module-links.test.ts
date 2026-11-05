import { describe, expect, it } from 'vitest';
import planModuleLinks from '../plan-module-links.mjs';

const INSTALL = [
	'.bin',
	'.cache',
	'.package-lock.json',
	'.vite',
	'@types',
	'fast-check',
	'vitest',
];

describe.skip('planModuleLinks', () => {
	describe('zero', () => {
		it('no entries → three empty lists', () => {
			expect(planModuleLinks([])).toEqual({ link: [], copy: [], skip: [] });
		});
	});

	describe('one', () => {
		it('one package → linked', () => {
			expect(planModuleLinks(['vitest'])).toEqual({
				link: ['vitest'],
				copy: [],
				skip: [],
			});
		});

		it('.bin alone → copied', () => {
			expect(planModuleLinks(['.bin'])).toEqual({
				link: [],
				copy: ['.bin'],
				skip: [],
			});
		});

		it('.cache alone → left out', () => {
			expect(planModuleLinks(['.cache'])).toEqual({
				link: [],
				copy: [],
				skip: ['.cache'],
			});
		});

		it('.vite alone → left out', () => {
			expect(planModuleLinks(['.vite'])).toEqual({
				link: [],
				copy: [],
				skip: ['.vite'],
			});
		});

		it('.package-lock.json alone → linked', () => {
			expect(planModuleLinks(['.package-lock.json'])).toEqual({
				link: ['.package-lock.json'],
				copy: [],
				skip: [],
			});
		});
	});

	describe('many', () => {
		it('a shared install → each entry in its list, in the given order', () => {
			expect(planModuleLinks(INSTALL)).toEqual({
				link: ['.package-lock.json', '@types', 'fast-check', 'vitest'],
				copy: ['.bin'],
				skip: ['.cache', '.vite'],
			});
		});

		it('the order given is kept, not sorted', () => {
			expect(planModuleLinks(['zod', '.vite', 'acorn', '.cache'])).toEqual({
				link: ['zod', 'acorn'],
				copy: [],
				skip: ['.vite', '.cache'],
			});
		});

		it('an entry given twice lands twice', () => {
			expect(planModuleLinks(['a', 'a', '.bin', '.bin'])).toEqual({
				link: ['a', 'a'],
				copy: ['.bin', '.bin'],
				skip: [],
			});
		});
	});

	describe('boundaries — each entry compared whole, case for case', () => {
		it.each([
			['.BIN'],
			['.Bin'],
			['.CACHE'],
			['.Vite'],
			['bin'],
			['.bin2'],
			['x.bin'],
			['.cache-x'],
			['vite'],
			['..bin'],
			['.bin '],
			[' .vite'],
			['.vite\n'],
			['a\\b'],
		])('%j → linked', (entry) => {
			expect(planModuleLinks([entry])).toEqual({
				link: [entry],
				copy: [],
				skip: [],
			});
		});

		it('a scope folder → one link for the whole folder', () => {
			expect(planModuleLinks(['@babel'])).toEqual({
				link: ['@babel'],
				copy: [],
				skip: [],
			});
		});
	});

	describe('exceptions — an entry that is not one path segment', () => {
		it.each([
			['the empty string', ''],
			['a dot', '.'],
			['two dots', '..'],
			['a slash', 'a/b'],
			['a leading slash', '/etc'],
			['a parent path', '../outside'],
			['a NUL character', `a${String.fromCodePoint(0)}b`],
		])('%s → a TypeError naming it', (_name, entry) => {
			expect(() => planModuleLinks(['vitest', entry])).toThrow(TypeError);
		});

		it.each([
			['the empty string', ''],
			['two dots', '..'],
			['a slash', 'a/b'],
			['a NUL character', `a${String.fromCodePoint(0)}b`],
		])('%s → the message names it as JSON writes it', (_name, entry) => {
			expect(() => planModuleLinks([entry])).toThrow(
				`the entry ${JSON.stringify(entry)} is not one path segment`,
			);
		});

		it('a bad entry after good ones still throws, returning no plan', () => {
			expect(() => planModuleLinks(['.bin', 'vitest', '..'])).toThrow(
				TypeError,
			);
		});
	});

	describe('interfaces', () => {
		it('leaves its argument unchanged', () => {
			const entries = [...INSTALL];
			planModuleLinks(entries);
			expect(entries).toEqual(INSTALL);
		});

		it('returns lists that are not the argument itself', () => {
			const entries = ['vitest'];
			expect(planModuleLinks(entries).link).not.toBe(entries);
		});
	});
});
