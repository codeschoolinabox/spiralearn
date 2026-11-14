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

// A source with one of its parts, or with no path where it has no part.
const sourcesWithAPath = (): fc.Arbitrary<{
	source: string;
	path: string | null;
}> =>
	sources().chain((source) => {
		const paths = pathsOf(source);
		return paths.length === 0
			? fc.constant<{ source: string; path: string | null }>({
					source,
					path: null,
				})
			: fc.constantFrom(...paths).map((path) => ({ source, path }));
	});

// A source with at least one part, and two of its parts.
const sourcesWithTwoParts = () =>
	sources()
		.filter((source) => pathsOf(source).length > 0)
		.chain((source) =>
			fc
				.tuple(
					fc.constantFrom(...pathsOf(source)),
					fc.constantFrom(...pathsOf(source)),
				)
				.map(([hovered, selected]) => ({ source, hovered, selected })),
		);

// The text between the line's first “ and its last ”, empty if it quotes none.
function quotedIn(line: string): string {
	const open = line.indexOf('“');
	const close = line.lastIndexOf('”');
	return open === -1 || close <= open ? '' : line.slice(open + 1, close);
}

function unquoted(line: string): string {
	return line.replace(`“${quotedIn(line)}”`, '');
}

describe.skip('describeNode — properties', () => {
	it('with shape only on, the line quotes nothing', () => {
		fc.assert(
			fc.property(sourcesWithAPath(), ({ source, path }) => {
				expect(
					describeNode(
						skim(source),
						{ hovered: path, selected: null, focus: null },
						true,
					),
				).not.toMatch(/[“”]/u);
			}),
		);
	});

	it('the line never holds a path outside a quoted head', () => {
		fc.assert(
			fc.property(
				sourcesWithAPath(),
				fc.boolean(),
				({ source, path }, skeleton) => {
					expect(
						unquoted(
							describeNode(
								skim(source),
								{ hovered: path, selected: null, focus: null },
								skeleton,
							),
						),
					).not.toMatch(/\$/u);
				},
			),
		);
	});

	it('a quoted head is never longer than 14 characters', () => {
		fc.assert(
			fc.property(sourcesWithAPath(), ({ source, path }) => {
				expect(
					quotedIn(
						describeNode(
							skim(source),
							{ hovered: path, selected: null, focus: null },
							false,
						),
					).length,
				).toBeLessThanOrEqual(14);
			}),
		);
	});

	it('the hover, when it names a part, decides the line whatever is selected', () => {
		fc.assert(
			fc.property(sourcesWithTwoParts(), ({ source, hovered, selected }) => {
				expect(
					describeNode(
						skim(source),
						{ hovered, selected, focus: selected },
						false,
					),
				).toBe(
					describeNode(
						skim(source),
						{ hovered, selected: null, focus: null },
						false,
					),
				);
			}),
		);
	});
});
