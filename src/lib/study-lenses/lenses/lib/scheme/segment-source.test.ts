import { describe, expect, it } from 'vitest';

import skim from '../../../lib/scheming/skimming/skim.js';

import indexSource from './index-source.js';
import samples from './samples.js';
import segmentSource from './segment-source.js';

function segmentsOf(source: string) {
	const result = skim(source);
	const index = indexSource(source, result.tree, result.spans);
	return segmentSource(source, index, result.failures);
}

describe('segmentSource', () => {
	describe('zero', () => {
		it('empty source cuts into no runs at all', () => {
			expect(segmentsOf('')).toEqual([]);
		});
	});

	describe('one', () => {
		it('a source with one owner throughout is a single run', () => {
			expect(segmentsOf('42')).toHaveLength(1);
		});

		it('a form cuts at every owner change — brackets are the branch, the leaf is not', () => {
			const runs = segmentsOf('(a)');
			expect(runs.map((run) => run.path)).toEqual(['$.0', '$.0.0', '$.0']);
		});
	});

	describe('many — the covering property, on every fixture', () => {
		it('runs cover the source exactly: no gaps, no overlaps', () => {
			for (const { label, source } of samples) {
				const segments = segmentsOf(source);
				let at = 0;
				for (const segment of segments) {
					expect(`${label}: ${segment.start}`).toBe(`${label}: ${at}`);
					at = segment.end;
				}
				expect(`${label}: ${at}`).toBe(`${label}: ${source.length}`);
			}
		});

		it('concatenating the runs reproduces the source', () => {
			for (const { label, source } of samples) {
				const joined = segmentsOf(source)
					.map((segment) => segment.text)
					.join('');
				expect(`${label}: ${joined}`).toBe(`${label}: ${source}`);
			}
		});

		it('adjacent runs never share both an owner and a verdict', () => {
			for (const { label, source } of samples) {
				const segments = segmentsOf(source);
				for (let at = 1; at < segments.length; at += 1) {
					const previous = segments[at - 1];
					const current = segments[at];
					const merged =
						previous.path === current.path &&
						previous.broken === current.broken &&
						previous.residue === current.residue;
					expect(`${label}@${current.start}: ${merged}`).toBe(
						`${label}@${current.start}: false`,
					);
				}
			}
		});
	});

	describe('boundary', () => {
		it('a run with no owner reports null rather than a neighbour', () => {
			const unowned = segmentsOf('(a b) ; note').find(
				(segment) => segment.path === null,
			);
			expect(unowned).toBeDefined();
			expect(unowned?.text).toContain(';');
		});

		it('a failure span running past the end of the source is clamped', () => {
			const source = '(a';
			const result = skim(source);
			const index = indexSource(source, result.tree, result.spans);
			expect(() =>
				segmentSource(source, index, [
					{
						cause: 'unclosed-list',
						span: {
							start: 0,
							end: 999,
							startPosition: { line: 1, column: 0 },
							endPosition: { line: 1, column: 999 },
						},
					},
				]),
			).not.toThrow();
		});
	});

	describe('exception — leniency', () => {
		it('a broken run is marked broken', () => {
			expect(segmentsOf('(a b').some((segment) => segment.broken)).toBe(true);
		});

		it('a well-formed source marks nothing broken', () => {
			expect(segmentsOf('(a b)').some((segment) => segment.broken)).toBe(false);
		});

		it('a run carries what the reader made of it, not only who owns it', () => {
			const runs = segmentsOf("(a ')");
			const dropped = runs.find((run) => run.residue === 'dropped');
			expect(dropped).toBeDefined();
			expect(dropped?.path).toBe('$.0');
		});
	});
});
