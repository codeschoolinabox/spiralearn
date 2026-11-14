import fc from 'fast-check';
import { describe, expect, it } from 'vitest';

import walkSexps from '../../../lib/shapes/walk-sexps.js';
import skim from '../../../lib/skimming/skim.js';
import describeNode from '../describe-node.js';

const sources = () =>
	fc.oneof(
		fc.string({ unit: 'binary', maxLength: 30 }),
		fc
			.array(fc.constantFrom('(', ')', ' ', '\n', 'ab', 'x', '"s"', "'"), {
				maxLength: 16,
			})
			.map((pieces) => pieces.join('')),
	);

function pathsOf(source: string): string[] {
	const paths: string[] = [];
	walkSexps(skim(source).tree, (_sexp, path) => paths.push(path));
	return paths;
}

// The text between the line's first “ and its last ”, if it quotes any.
function quotedIn(line: string): string | undefined {
	const open = line.indexOf('“');
	const close = line.lastIndexOf('”');
	return open === -1 || close <= open ? undefined : line.slice(open + 1, close);
}

describe.skip('describeNode — properties', () => {
	it('with shape only on, the line quotes nothing', () => {
		fc.assert(
			fc.property(sources(), fc.nat(), (source, pick) => {
				const result = skim(source);
				const paths = pathsOf(source);
				const hovered = paths.length === 0 ? null : paths[pick % paths.length];
				const line = describeNode(
					result,
					{ hovered: hovered ?? null, selected: null, focus: null },
					true,
				);
				expect(line).not.toMatch(/[“”]/u);
			}),
		);
	});

	it('the line never holds a path', () => {
		fc.assert(
			fc.property(
				sources(),
				fc.nat(),
				fc.boolean(),
				(source, pick, skeleton) => {
					const paths = pathsOf(source);
					const hovered =
						paths.length === 0 ? null : (paths[pick % paths.length] ?? null);
					const line = describeNode(
						skim(source),
						{ hovered, selected: null, focus: null },
						skeleton,
					);
					const quoted = quotedIn(line) ?? '';
					expect(line.replace(quoted, '')).not.toMatch(/\$/u);
				},
			),
		);
	});

	it('a quoted head is never longer than 14 characters', () => {
		fc.assert(
			fc.property(sources(), fc.nat(), (source, pick) => {
				const paths = pathsOf(source);
				const hovered =
					paths.length === 0 ? null : (paths[pick % paths.length] ?? null);
				const quoted = quotedIn(
					describeNode(
						skim(source),
						{ hovered, selected: null, focus: null },
						false,
					),
				);
				if (quoted !== undefined) expect(quoted.length).toBeLessThanOrEqual(14);
			}),
		);
	});

	it('the hover, when it names a part, decides the line whatever is selected', () => {
		fc.assert(
			fc.property(sources(), fc.nat(), fc.nat(), (source, a, b) => {
				const paths = pathsOf(source);
				if (paths.length === 0) return;
				const hovered = paths[a % paths.length] ?? null;
				const selected = paths[b % paths.length] ?? null;
				const result = skim(source);
				expect(
					describeNode(result, { hovered, selected, focus: selected }, false),
				).toBe(
					describeNode(result, { hovered, selected: null, focus: null }, false),
				);
			}),
		);
	});
});
