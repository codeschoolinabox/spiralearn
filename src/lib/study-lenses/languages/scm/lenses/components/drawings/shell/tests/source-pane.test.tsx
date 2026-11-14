// @vitest-environment jsdom

import { readFileSync } from 'node:fs';
import path from 'node:path';

import { cleanup, fireEvent, render } from '@testing-library/react';
import React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import segmentSource from '../../../../../lib/shapes/segment-source.js';
import skim from '../../../../../lib/skimming/skim.js';
import type {
	SexpPath,
	SpansByPath,
} from '../../../../../lib/skimming/types.js';
import type SourceFacts from '../../types/source-facts.js';
import SourcePane from '../source-pane.jsx';
import type HandedPaths from '../types/handed-paths.js';

// Wraps the real segmentSource so a test can count how often the pane cuts the
// source; every other test sees its real output.
vi.mock(
	'../../../../../lib/shapes/segment-source.js',
	async (importOriginal) => {
		const actual = await importOriginal<{
			default: typeof segmentSource;
		}>();
		return { default: vi.fn(actual.default) };
	},
);

afterEach(() => {
	cleanup();
	vi.clearAllMocks();
});

type ElementsFacts = SourceFacts & {
	readonly shape: 'elements';
	readonly source: string;
	readonly spans: SpansByPath;
};

function factsOf(source: string): ElementsFacts {
	const { tree, spans, failures } = skim(source);
	return {
		tree,
		spans,
		source,
		failures,
		kinds: {},
		cons: [],
		consSpans: null,
		shape: 'elements',
	};
}

function handedWith(paths: Partial<HandedPaths>): HandedPaths {
	return {
		hovered: null,
		selected: null,
		focus: null,
		annotations: [],
		...paths,
	};
}

type Callbacks = {
	readonly onHover: (path: SexpPath | null) => void;
	readonly onSelect: (path: SexpPath | null) => void;
};

function pane(
	facts: ElementsFacts,
	handed: HandedPaths,
	callbacks: Partial<Callbacks> = {},
): React.ReactElement {
	return (
		<SourcePane
			facts={facts}
			handed={handed}
			onHover={callbacks.onHover ?? vi.fn()}
			onSelect={callbacks.onSelect ?? vi.fn()}
		/>
	);
}

function preElement(): HTMLElement {
	const pre = document.querySelector<HTMLElement>('pre.source-pane');
	if (pre === null) throw new Error('no pre.source-pane rendered');
	return pre;
}

function spans(): HTMLElement[] {
	return Array.from(
		preElement().querySelectorAll<HTMLElement>(':scope > span'),
	);
}

function classes(): Array<string | null> {
	return spans().map((span) => span.getAttribute('class'));
}

function spanAt(index: number): HTMLElement {
	const span = spans()[index];
	if (span === undefined) throw new Error(`no span at ${index}`);
	return span;
}

function readSheet(): string {
	return readFileSync(
		path.join(import.meta.dirname, '..', 'source-pane.css'),
		'utf8',
	);
}

function selectorsOf(sheet: string): string[] {
	return sheet
		.replaceAll(/\/\*[\s\S]*?\*\//gu, '')
		.split('}')
		.map((rule) => rule.split('{')[0]?.trim() ?? '')
		.filter((selector) => selector !== '');
}

function variablesOf(sheet: string): string[] {
	return Array.from(new Set(sheet.match(/var\(--[a-z-]+/gu)), (match) =>
		match.slice('var('.length),
	);
}

// (a b) c is cut as: ( a ␠ b ) ␠ c — owners $.0 $.0.0 $.0 $.0.1 $.0 none $.1.
const SOURCE = '(a b) c';

describe.skip('SourcePane', () => {
	describe('zero', () => {
		it('an empty source renders the pre with no span', () => {
			render(pane(factsOf(''), handedWith({})));
			expect(preElement().childNodes).toHaveLength(0);
		});

		it('nothing handed → no span carries a class', () => {
			render(pane(factsOf(SOURCE), handedWith({})));
			expect(classes()).toEqual([null, null, null, null, null, null, null]);
		});
	});

	describe('markup', () => {
		it.each([
			['a one-line program', SOURCE],
			['comments and newlines', "(a ; x\n b)\n; top\n'c"],
			['an unclosed form', '(a b'],
		])('%s — the pane’s text is the source exactly', (_name, source) => {
			render(pane(factsOf(source), handedWith({})));
			expect(preElement().textContent).toBe(source);
		});

		it('one span per segment, in order, and nothing else in the pre', () => {
			render(pane(factsOf(SOURCE), handedWith({})));
			expect(
				Array.from(preElement().childNodes, (node) => node.textContent),
			).toEqual(['(', 'a', ' ', 'b', ')', ' ', 'c']);
		});

		it('every child of the pre is a span', () => {
			render(pane(factsOf(SOURCE), handedWith({})));
			expect(
				Array.from(preElement().children, (child) => child.tagName),
			).toEqual(['SPAN', 'SPAN', 'SPAN', 'SPAN', 'SPAN', 'SPAN', 'SPAN']);
		});

		it('data-path is the owner, absent where no node owns the segment', () => {
			render(pane(factsOf(SOURCE), handedWith({})));
			expect(spans().map((span) => span.getAttribute('data-path'))).toEqual([
				'$.0',
				'$.0.0',
				'$.0',
				'$.0.1',
				'$.0',
				null,
				'$.1',
			]);
		});

		it('a comment between top-level forms is one span with no data-path', () => {
			render(pane(factsOf("(a b)\n; top\n'c"), handedWith({})));
			expect(spans()[5]?.hasAttribute('data-path')).toBe(false);
		});

		describe('text, never markup', () => {
			it('a source holding <b> renders no b element', () => {
				render(pane(factsOf('(display "<b>hi</b>")'), handedWith({})));
				expect(preElement().querySelector('b')).toBeNull();
			});

			it('the characters themselves are on the page', () => {
				render(pane(factsOf('(display "<b>hi</b>")'), handedWith({})));
				expect(spanAt(3).textContent).toBe('"<b>hi</b>"');
			});
		});

		it('the pre is labelled source', () => {
			render(pane(factsOf(SOURCE), handedWith({})));
			expect(preElement().getAttribute('aria-label')).toBe('source');
		});

		it('no span is focusable', () => {
			render(pane(factsOf(SOURCE), handedWith({})));
			expect(spans().map((span) => span.getAttribute('tabindex'))).toEqual([
				null,
				null,
				null,
				null,
				null,
				null,
				null,
			]);
		});
	});

	describe('classes — lightSource’s facts, in the order lit exact outside broken', () => {
		it('hovered $.0 → its span’s segments lit, its own exact', () => {
			render(pane(factsOf(SOURCE), handedWith({ hovered: '$.0' })));
			expect(classes()).toEqual([
				'lit exact',
				'lit',
				'lit exact',
				'lit',
				'lit exact',
				null,
				null,
			]);
		});

		it('selected $.0.1, nothing hovered → b lit and exact', () => {
			render(pane(factsOf(SOURCE), handedWith({ selected: '$.0.1' })));
			expect(classes()).toEqual([
				null,
				null,
				null,
				'lit exact',
				null,
				null,
				null,
			]);
		});

		it('the hover wins over the selection', () => {
			render(
				pane(factsOf(SOURCE), handedWith({ hovered: '$.1', selected: '$.0' })),
			);
			expect(classes()).toEqual([
				null,
				null,
				null,
				null,
				null,
				null,
				'lit exact',
			]);
		});

		it('a focus on $.0 → the segments outside its span are outside', () => {
			render(pane(factsOf(SOURCE), handedWith({ focus: '$.0' })));
			expect(classes()).toEqual([
				null,
				null,
				null,
				null,
				null,
				'outside',
				'outside',
			]);
		});

		it('lit, exact and outside together, in that order', () => {
			render(
				pane(factsOf(SOURCE), handedWith({ hovered: '$.1', focus: '$.0' })),
			);
			expect(spanAt(6).getAttribute('class')).toBe('lit exact outside');
		});

		it('a segment under a failure is broken', () => {
			render(pane(factsOf('(a b'), handedWith({})));
			expect(classes()).toEqual(['broken', null, null, null]);
		});

		it('all four, in order', () => {
			render(
				pane(factsOf('(a b) ('), handedWith({ hovered: '$.1', focus: '$.0' })),
			);
			expect(spans().at(-1)?.getAttribute('class')).toBe(
				'lit exact outside broken',
			);
		});

		it('an inner comment carries no class of its own', () => {
			render(pane(factsOf('(a ; x\n b)'), handedWith({})));
			expect(classes()).toEqual([null, null, null, null, null, null, null]);
		});

		it('an inner comment lights as its form', () => {
			render(pane(factsOf('(a ; x\n b)'), handedWith({ hovered: '$.0' })));
			expect(classes()).toEqual([
				'lit exact',
				'lit',
				'lit exact',
				'lit exact',
				'lit exact',
				'lit',
				'lit exact',
			]);
		});

		it('a new handed lights again', () => {
			const facts = factsOf(SOURCE);
			const { rerender } = render(pane(facts, handedWith({})));
			rerender(pane(facts, handedWith({ hovered: '$.1' })));
			expect(spanAt(6).getAttribute('class')).toBe('lit exact');
		});
	});

	describe('pointing', () => {
		describe('hover', () => {
			it('entering a segment reports its owner', () => {
				const onHover = vi.fn();
				render(pane(factsOf(SOURCE), handedWith({}), { onHover }));
				fireEvent.mouseEnter(spanAt(3));
				expect(onHover.mock.calls).toEqual([['$.0.1']]);
			});

			it('entering a segment no node owns reports null', () => {
				const onHover = vi.fn();
				render(pane(factsOf(SOURCE), handedWith({}), { onHover }));
				fireEvent.mouseEnter(spanAt(5));
				expect(onHover.mock.calls).toEqual([[null]]);
			});

			it('the owner is reported even when it is already the hover', () => {
				const onHover = vi.fn();
				render(
					pane(factsOf(SOURCE), handedWith({ hovered: '$.0.1' }), { onHover }),
				);
				fireEvent.mouseEnter(spanAt(3));
				expect(onHover.mock.calls).toEqual([['$.0.1']]);
			});

			it('crossing from one segment to the next reports no null between', () => {
				const onHover = vi.fn();
				render(pane(factsOf(SOURCE), handedWith({}), { onHover }));
				fireEvent.mouseOut(spanAt(1), { relatedTarget: spanAt(2) });
				expect(onHover.mock.calls).toEqual([['$.0']]);
			});

			it('leaving the pane reports null', () => {
				const onHover = vi.fn();
				render(pane(factsOf(SOURCE), handedWith({}), { onHover }));
				fireEvent.mouseLeave(preElement());
				expect(onHover.mock.calls).toEqual([[null]]);
			});

			it('a hover selects nothing', () => {
				const onSelect = vi.fn();
				render(pane(factsOf(SOURCE), handedWith({}), { onSelect }));
				fireEvent.mouseEnter(spanAt(3));
				expect(onSelect.mock.calls).toEqual([]);
			});
		});

		describe('click', () => {
			it('a click on a segment reports its owner', () => {
				const onSelect = vi.fn();
				render(pane(factsOf(SOURCE), handedWith({}), { onSelect }));
				fireEvent.click(spanAt(1));
				expect(onSelect.mock.calls).toEqual([['$.0.0']]);
			});

			it('a click on a segment no node owns reports null', () => {
				const onSelect = vi.fn();
				render(pane(factsOf(SOURCE), handedWith({}), { onSelect }));
				fireEvent.click(spanAt(5));
				expect(onSelect.mock.calls).toEqual([[null]]);
			});

			it('a click on the selection reports it again', () => {
				const onSelect = vi.fn();
				render(
					pane(factsOf(SOURCE), handedWith({ selected: '$.0.0' }), {
						onSelect,
					}),
				);
				fireEvent.click(spanAt(1));
				expect(onSelect.mock.calls).toEqual([['$.0.0']]);
			});

			it('a click hovers nothing', () => {
				const onHover = vi.fn();
				render(pane(factsOf(SOURCE), handedWith({}), { onHover }));
				fireEvent.click(spanAt(1));
				expect(onHover.mock.calls).toEqual([]);
			});
		});
	});

	describe('the source is cut again only when the elements facts change', () => {
		it('a new handed → cut once', () => {
			const facts = factsOf(SOURCE);
			const { rerender } = render(pane(facts, handedWith({})));
			rerender(pane(facts, handedWith({ hovered: '$.0' })));
			expect(vi.mocked(segmentSource).mock.calls).toHaveLength(1);
		});

		it('a new facts object holding the same four → cut once', () => {
			const facts = factsOf(SOURCE);
			const { rerender } = render(pane(facts, handedWith({})));
			rerender(pane({ ...facts }, handedWith({})));
			expect(vi.mocked(segmentSource).mock.calls).toHaveLength(1);
		});

		it('a new source → cut again', () => {
			const { rerender } = render(pane(factsOf(SOURCE), handedWith({})));
			rerender(pane(factsOf('(c d)'), handedWith({})));
			expect(vi.mocked(segmentSource).mock.calls).toHaveLength(2);
		});
	});

	describe('the sheet', () => {
		it.each(['lit', 'exact', 'outside', 'broken'])(
			'paints the class %s, under .source-pane',
			(name) => {
				expect(
					selectorsOf(readSheet()).filter((selector) =>
						new RegExp(`^\\.source-pane \\.${name}$`, 'u').test(selector),
					),
				).toHaveLength(1);
			},
		);

		it('scopes every rule under .source-pane', () => {
			expect(
				selectorsOf(readSheet()).filter(
					(selector) => !/^\.source-pane\b/u.test(selector),
				),
			).toEqual([]);
		});

		it('uses only the page variables the contract names', () => {
			expect(
				variablesOf(readSheet()).toSorted((left, right) =>
					left.localeCompare(right),
				),
			).toEqual(['--line', '--lit-bg', '--lit-line']);
		});

		it('gives every page variable a fallback', () => {
			expect(
				readSheet().match(/var\(--(?:line|lit-line|lit-bg)\s*\)/gu),
			).toBeNull();
		});
	});
});
