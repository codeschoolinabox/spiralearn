// @vitest-environment jsdom

import { cleanup, fireEvent, render } from '@testing-library/react';
import React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import type LeafClass from '../../../../../lib/shapes/types/leaf-class.js';
import type LeavesByPath from '../../../../../lib/shapes/types/leaves-by-path.js';
import type { SexpPath } from '../../../../../lib/skimming/types.js';
import type Annotation from '../../types/annotation.js';
import type DrawingProperties from '../../types/drawing-properties.js';
import type Mark from '../../types/mark.js';
import Legend from '../legend.jsx';
import Tree from '../tree.jsx';

afterEach(() => {
	cleanup();
	vi.restoreAllMocks();
});

const SQUARE = [['define', ['square', 'x'], ['*', 'x', 'x']]];

function properties(
	overrides: Partial<DrawingProperties> = {},
): DrawingProperties {
	return {
		tree: [],
		spans: null,
		source: null,
		failures: [],
		kinds: kindsOf({}),
		cons: [],
		consSpans: null,
		shape: 'elements',
		mode: 'full',
		annotations: [],
		hovered: null,
		selected: null,
		onHover: vi.fn(),
		onSelect: vi.fn(),
		expandAbbreviations: false,
		weightMetric: 'sexps',
		focus: null,
		...overrides,
	};
}

function kindsOf(entries: Record<SexpPath, LeafClass>): LeavesByPath {
	return Object.assign(Object.create(null) as Record<SexpPath, LeafClass>, {
		...entries,
	});
}

function draw(overrides: Partial<DrawingProperties> = {}): HTMLElement {
	return render(<Tree {...properties(overrides)} />).container;
}

function picture(): SVGSVGElement | null {
	return document.querySelector<SVGSVGElement>('svg.scm-tree');
}

function nodes(): Element[] {
	return Array.from(document.querySelectorAll('svg.scm-tree > g.nodes > g'));
}

function node(id: string): Element | null {
	return document.querySelector(`svg.scm-tree > g.nodes > g[data-id="${id}"]`);
}

function ids(): Array<string | null> {
	return nodes().map((each) => each.getAttribute('data-id'));
}

function edges(): Element[] {
	return Array.from(document.querySelectorAll('svg.scm-tree > g.edges > path'));
}

function classOf(element: Element | null | undefined): string | null {
	return element?.getAttribute('class') ?? null;
}

function attributes(
	element: Element | null | undefined,
	names: string[],
): Array<string | null> {
	return names.map((name) => element?.getAttribute(name) ?? null);
}

function probes(): Array<string | null> {
	return Array.from(
		document.querySelectorAll('svg.scm-tree > g.probe > text.label'),
	).map((text) => text.textContent);
}

function blank(path: SexpPath): Annotation {
	return { as: 'blank', target: { kind: 'at', path } };
}

function mark(as: Mark, path: SexpPath): Annotation {
	return { as, target: { kind: 'at', path } };
}

function ghost(as: Mark, parent: SexpPath, index: number): Annotation {
	return { as, target: { kind: 'before', parent, index } };
}

// jsdom measures every element as 0 wide, so the page's width is stood in:
// every probe measures `width`.
function measureAs(width: number): void {
	vi.spyOn(Element.prototype, 'getBoundingClientRect').mockReturnValue({
		width,
		height: 0,
		x: 0,
		y: 0,
	} as DOMRect);
}

function classesIn(root: ParentNode, selector: string): Set<string> {
	return new Set(
		Array.from(root.querySelectorAll(`${selector} *`)).flatMap((element) =>
			Array.from(element.classList),
		),
	);
}

describe.skip('Tree', () => {
	describe('zero — no nodes', () => {
		it('an empty program says no forms', () => {
			const container = draw();
			expect(container.textContent).toBe('no forms');
		});

		it('says it in a p.scm-tree-empty', () => {
			draw();
			expect(document.querySelector('p.scm-tree-empty')?.textContent).toBe(
				'no forms',
			);
		});

		it('draws no svg', () => {
			draw();
			expect(picture()).toBeNull();
		});

		describe('a ghost on $ at index 0 is drawn in place of no forms', () => {
			it('the ghost is the one node drawn', () => {
				draw({ annotations: [ghost('target', '$', 0)] });
				expect(ids()).toEqual(['$~0']);
			});

			it('no forms is not said', () => {
				draw({ annotations: [ghost('target', '$', 0)] });
				expect(document.querySelector('p.scm-tree-empty')).toBeNull();
			});
		});
	});

	describe('one — a single leaf, measured by the stand-in width', () => {
		it('one node, a leaf', () => {
			draw({ tree: ['x'] });
			expect(nodes().map((each) => classOf(each))).toEqual(['node role-leaf']);
		});

		it('the svg is the placed size, its viewBox the same', () => {
			draw({ tree: ['x'] });
			expect(attributes(picture(), ['width', 'height', 'viewBox'])).toEqual([
				'57.25',
				'56',
				'0 0 57.25 56',
			]);
		});

		it('the node sits at its placed position', () => {
			draw({ tree: ['x'] });
			expect(node('$.0')?.getAttribute('transform')).toBe('translate(16 16)');
		});

		it('its style carries its wash as --d', () => {
			draw({ tree: ['x'] });
			expect(
				(node('$.0') as SVGGElement | null)?.style.getPropertyValue('--d'),
			).toBe('0');
		});

		it('its box: width 2·9 + 7.25 per code point, height 24, rx 7', () => {
			draw({ tree: ['x'] });
			expect(
				attributes(node('$.0')?.querySelector('rect.box'), [
					'width',
					'height',
					'rx',
				]),
			).toEqual(['25.25', '24', '7']);
		});

		it('its label is centred in the box', () => {
			draw({ tree: ['x'] });
			expect(
				attributes(node('$.0')?.querySelector('text.label'), [
					'x',
					'y',
					'text-anchor',
				]),
			).toEqual(['12.625', '12', 'middle']);
		});

		it('its label says the leaf', () => {
			draw({ tree: ['x'] });
			expect(node('$.0')?.querySelector('text.label')?.textContent).toBe('x');
		});

		it('the stand-in width counts code points, not UTF-16 units', () => {
			draw({ tree: ['😀😀'] });
			expect(
				node('$.0')?.querySelector('rect.box')?.getAttribute('width'),
			).toBe('32.5');
		});

		it('a label reaches the page as text, never markup', () => {
			draw({ tree: ['<b>x</b>'] });
			expect(document.querySelector('svg.scm-tree b')).toBeNull();
		});
	});

	describe('a form with a pill — (a)', () => {
		it('the box, then its head', () => {
			draw({ tree: [['a']] });
			expect(ids()).toEqual(['$.0', '$.0.0']);
		});

		it('the box is headed', () => {
			draw({ tree: [['a']] });
			expect(classOf(node('$.0'))).toBe('node role-headed');
		});

		it('its label sits at x 9, y 12', () => {
			draw({ tree: [['a']] });
			expect(
				attributes(node('$.0')?.querySelector('text.label'), [
					'x',
					'y',
					'text-anchor',
				]),
			).toEqual(['9', '12', null]);
		});

		it('its pill: right of the label, y 5, height 14, rx 7', () => {
			draw({ tree: [['a']] });
			expect(
				attributes(node('$.0')?.querySelector('rect.arity'), [
					'x',
					'y',
					'width',
					'height',
					'rx',
				]),
			).toEqual(['22.25', '5', '19.25', '14', '7']);
		});

		it('its count at the pill centre', () => {
			draw({ tree: [['a']] });
			expect(
				attributes(node('$.0')?.querySelector('text.arity-n'), [
					'x',
					'y',
					'text-anchor',
				]),
			).toEqual(['31.875', '12', 'middle']);
		});

		it('its count says the arity', () => {
			draw({ tree: [['a']] });
			expect(node('$.0')?.querySelector('text.arity-n')?.textContent).toBe('1');
		});

		it('one edge, to the head', () => {
			draw({ tree: [['a']] });
			expect(edges().map((edge) => classOf(edge))).toEqual(['edge head']);
		});

		it('the edge runs bottom centre to top centre, a half-way Bézier', () => {
			draw({ tree: [['a']] });
			expect(edges()[0]?.getAttribute('d')).toBe(
				'M 41.25 40 C 41.25 59, 41.25 59, 41.25 78',
			);
		});

		it('a pip at the parent bottom centre, r 2', () => {
			draw({ tree: [['a']] });
			expect(
				Array.from(
					document.querySelectorAll('svg.scm-tree > g.edges > circle.pip'),
				).map((pip) => attributes(pip, ['cx', 'cy', 'r'])),
			).toEqual([['41.25', '40', '2']]);
		});

		it('the edges group comes before the nodes group, the probe first', () => {
			draw({ tree: [['a']] });
			expect(
				Array.from(picture()?.children ?? []).map((child) => classOf(child)),
			).toEqual(['probe', 'edges', 'nodes']);
		});
	});

	describe('two children — (a b)', () => {
		it.each([
			['$.0', 'translate(23 16)'],
			['$.0.0', 'translate(16 78)'],
			['$.0.1', 'translate(55.25 78)'],
		])('%s sits at %s', (id, transform) => {
			draw({ tree: [['a', 'b']] });
			expect(node(id)?.getAttribute('transform')).toBe(transform);
		});

		it('each edge bends from the parent centre to its child centre', () => {
			draw({ tree: [['a', 'b']] });
			expect(edges().map((edge) => edge.getAttribute('d'))).toEqual([
				'M 48.25 40 C 48.25 59, 28.625 59, 28.625 78',
				'M 48.25 40 C 48.25 59, 67.875 59, 67.875 78',
			]);
		});

		it('the pip sits under the centred parent', () => {
			draw({ tree: [['a', 'b']] });
			expect(
				attributes(
					document.querySelector('svg.scm-tree > g.edges > circle.pip'),
					['cx', 'cy'],
				),
			).toEqual(['48.25', '40']);
		});

		it('a width within 0.05 of the stored one is not stored', () => {
			measureAs(30);
			const { rerender } = render(<Tree {...properties({ tree: ['x'] })} />);
			measureAs(30.04);
			rerender(<Tree {...properties({ tree: ['x', 'y'] })} />);
			expect(
				node('$.0')?.querySelector('rect.box')?.getAttribute('width'),
			).toBe('48');
		});

		it('a measured arity moves the pill and its count', () => {
			measureAs(30);
			draw({ tree: [['a']] });
			expect([
				node('$.0')?.querySelector('rect.arity')?.getAttribute('x'),
				node('$.0')?.querySelector('text.arity-n')?.getAttribute('x'),
			]).toEqual(['45', '66']);
		});
	});

	describe('many — (define (square x) (* x x))', () => {
		it('nodes in pre-order, by id', () => {
			draw({ tree: SQUARE });
			expect(ids()).toEqual([
				'$.0',
				'$.0.0',
				'$.0.1',
				'$.0.1.0',
				'$.0.1.1',
				'$.0.2',
				'$.0.2.0',
				'$.0.2.1',
				'$.0.2.2',
			]);
		});

		it('the thick edge goes to each head', () => {
			draw({ tree: SQUARE });
			expect(edges().map((edge) => classOf(edge))).toEqual([
				'edge head',
				'edge',
				'edge head',
				'edge',
				'edge',
				'edge head',
				'edge',
				'edge',
			]);
		});

		it('one pip per parent', () => {
			draw({ tree: SQUARE });
			expect(
				document.querySelectorAll('svg.scm-tree > g.edges > circle.pip'),
			).toHaveLength(3);
		});

		it('a depth-2 node washes at 2', () => {
			draw({ tree: SQUARE });
			expect(
				(node('$.0.1.0') as SVGGElement | null)?.style.getPropertyValue('--d'),
			).toBe('2');
		});

		it('the probe holds each distinct label and arity once, in node order', () => {
			draw({ tree: SQUARE });
			expect(probes()).toEqual(['define', '3', 'square', '2', 'x', '*']);
		});

		it('the probe is hidden from sight and from the accessibility tree', () => {
			draw({ tree: SQUARE });
			expect(
				attributes(document.querySelector('svg.scm-tree > g.probe'), [
					'visibility',
					'aria-hidden',
				]),
			).toEqual(['hidden', 'true']);
		});
	});

	describe('the face channels, as classes', () => {
		it('a leaf hue is k-<lexical>', () => {
			draw({
				tree: ['42'],
				kinds: kindsOf({ '$.0': { lexical: 'integer', special: false } }),
			});
			expect(classOf(node('$.0'))).toBe('node role-leaf k-integer');
		});

		it('a special form is k-symbol and special, on the box and its head', () => {
			draw({
				tree: [['define', 'x']],
				kinds: kindsOf({ '$.0.0': { lexical: 'symbol', special: true } }),
			});
			expect([classOf(node('$.0')), classOf(node('$.0.0'))]).toEqual([
				'node role-headed k-symbol special',
				'node role-leaf k-symbol special',
			]);
		});

		it('skeleton mode paints no hue', () => {
			draw({
				tree: ['42'],
				mode: 'skeleton',
				kinds: kindsOf({ '$.0': { lexical: 'integer', special: false } }),
			});
			expect(classOf(node('$.0'))).toBe('node role-leaf');
		});

		it('skeleton mode: a box with no label draws its pill and no label text', () => {
			draw({ tree: [['a', 'b']], mode: 'skeleton' });
			expect(
				Array.from(node('$.0')?.children ?? []).map((child) => classOf(child)),
			).toEqual(['box', 'arity', 'arity-n']);
		});

		it('skeleton mode: a leaf says •', () => {
			draw({ tree: ['a'], mode: 'skeleton' });
			expect(node('$.0')?.querySelector('text.label')?.textContent).toBe('•');
		});

		it('a mark is mark-<mark>', () => {
			draw({ tree: ['x'], annotations: [mark('wrong', '$.0')] });
			expect(classOf(node('$.0'))).toBe('node role-leaf mark-wrong');
		});

		it('a blank is role-blank with the blank label', () => {
			draw({ tree: ['x'], annotations: [blank('$.0')] });
			expect([
				classOf(node('$.0')),
				node('$.0')?.querySelector('text.label')?.textContent,
			]).toEqual(['node role-blank', '▁▁▁▁']);
		});

		it('a blanked branch draws no children', () => {
			draw({ tree: SQUARE, annotations: [blank('$.0.1')] });
			expect(ids()).toEqual([
				'$.0',
				'$.0.0',
				'$.0.1',
				'$.0.2',
				'$.0.2.0',
				'$.0.2.1',
				'$.0.2.2',
			]);
		});

		it('a ghost draws a box and no label', () => {
			draw({ tree: [['a']], annotations: [ghost('target', '$.0', 1)] });
			expect(
				Array.from(node('$.0~1')?.children ?? []).map((child) =>
					classOf(child),
				),
			).toEqual(['box']);
		});

		it('the edge into a ghost is dashed: edge ghost', () => {
			draw({ tree: [['a']], annotations: [ghost('target', '$.0', 1)] });
			expect(edges().map((edge) => classOf(edge))).toEqual([
				'edge head',
				'edge ghost',
			]);
		});

		it('a ghost moves its sibling aside', () => {
			draw({ tree: [['a', 'b']], annotations: [ghost('target', '$.0', 1)] });
			expect(ids()).toEqual(['$.0', '$.0.0', '$.0~1', '$.0.1']);
		});
	});

	describe('under a focus', () => {
		it('only the focused subtree is drawn, its ids real', () => {
			draw({ tree: SQUARE, focus: '$.0.1' });
			expect(ids()).toEqual(['$.0.1', '$.0.1.0', '$.0.1.1']);
		});

		it('the wash rebases: the focused root is --d 0', () => {
			draw({ tree: SQUARE, focus: '$.0.1' });
			expect(
				(node('$.0.1') as SVGGElement | null)?.style.getPropertyValue('--d'),
			).toBe('0');
		});
	});

	describe('pointing lights kin', () => {
		it('a hovered node makes the svg has-active', () => {
			draw({ tree: SQUARE, hovered: '$.0.1' });
			expect(classOf(picture())).toBe('scm-tree has-active');
		});

		it('a hover naming no drawn node dims nothing', () => {
			draw({ tree: SQUARE, hovered: '$.0.9' });
			expect(classOf(picture())).toBe('scm-tree');
		});

		it('a selected node makes the svg has-active too', () => {
			draw({ tree: SQUARE, selected: '$.0.2' });
			expect(classOf(picture())).toBe('scm-tree has-active');
		});

		it('kin carry hovered-<relation>, the rest nothing', () => {
			draw({ tree: SQUARE, hovered: '$.0.1' });
			expect(nodes().map((each) => classOf(each))).toEqual([
				'node role-headed hovered-ancestor',
				'node role-leaf',
				'node role-headed hovered-self',
				'node role-leaf hovered-descendant',
				'node role-leaf hovered-descendant',
				'node role-headed',
				'node role-leaf',
				'node role-leaf',
				'node role-leaf',
			]);
		});

		it('a node both hovered and selected carries both classes', () => {
			draw({ tree: ['x'], hovered: '$.0', selected: '$.0' });
			expect(classOf(node('$.0'))).toBe(
				'node role-leaf hovered-self selected-self',
			);
		});

		it('an edge between two kin of the hovered node is lit', () => {
			draw({ tree: SQUARE, hovered: '$.0.1' });
			expect(edges().map((edge) => edge.classList.contains('lit'))).toEqual([
				false,
				true,
				true,
				true,
				false,
				false,
				false,
				false,
			]);
		});

		it('an edge between two kin of the selected node is lit', () => {
			draw({ tree: SQUARE, selected: '$.0.2' });
			expect(edges().map((edge) => edge.classList.contains('lit'))).toEqual([
				false,
				false,
				false,
				false,
				true,
				true,
				true,
				true,
			]);
		});
	});

	describe('reporting', () => {
		it('mouseenter on a node reports its id to onHover', () => {
			const onHover = vi.fn();
			draw({ tree: SQUARE, onHover });
			fireEvent.mouseEnter(node('$.0.1') as Element);
			expect(onHover.mock.calls).toEqual([['$.0.1']]);
		});

		it('a click on a node reports its id to onSelect', () => {
			const onSelect = vi.fn();
			draw({ tree: SQUARE, onSelect });
			fireEvent.click(node('$.0.2.1') as Element);
			expect(onSelect.mock.calls).toEqual([['$.0.2.1']]);
		});

		it('a click on a node stops there', () => {
			const around = vi.fn();
			render(
				<div onClick={around}>
					<Tree {...properties({ tree: SQUARE })} />
				</div>,
			);
			fireEvent.click(node('$.0') as Element);
			expect(around).not.toHaveBeenCalled();
		});

		it('a click between nodes reports nothing', () => {
			const onSelect = vi.fn();
			draw({ tree: SQUARE, onSelect });
			fireEvent.click(picture() as Element);
			expect(onSelect).not.toHaveBeenCalled();
		});

		it('leaving the picture reports onHover(null)', () => {
			const onHover = vi.fn();
			draw({ tree: SQUARE, onHover });
			fireEvent.mouseLeave(picture() as Element);
			expect(onHover.mock.calls).toEqual([[null]]);
		});

		it('a real node takes tabIndex 0', () => {
			draw({ tree: SQUARE });
			expect(node('$.0.1')?.getAttribute('tabindex')).toBe('0');
		});

		it('focus on a node reports its id to onHover', () => {
			const onHover = vi.fn();
			draw({ tree: SQUARE, onHover });
			fireEvent.focus(node('$.0.1') as Element);
			expect(onHover.mock.calls).toEqual([['$.0.1']]);
		});

		it('blur on a node reports onHover(null)', () => {
			const onHover = vi.fn();
			draw({ tree: SQUARE, onHover });
			fireEvent.blur(node('$.0.1') as Element);
			expect(onHover.mock.calls).toEqual([[null]]);
		});

		it.each(['Enter', ' '])(
			'%j on a node reports its id to onSelect',
			(key) => {
				const onSelect = vi.fn();
				draw({ tree: SQUARE, onSelect });
				fireEvent.keyDown(node('$.0.1') as Element, { key });
				expect(onSelect.mock.calls).toEqual([['$.0.1']]);
			},
		);

		it.each(['Enter', ' '])('%j on a node prevents its default', (key) => {
			draw({ tree: SQUARE });
			expect(fireEvent.keyDown(node('$.0.1') as Element, { key })).toBe(false);
		});

		it('another key reports nothing', () => {
			const onSelect = vi.fn();
			draw({ tree: SQUARE, onSelect });
			fireEvent.keyDown(node('$.0.1') as Element, { key: 'a' });
			expect(onSelect).not.toHaveBeenCalled();
		});

		describe('a ghost reports nothing', () => {
			it('on mouseenter', () => {
				const onHover = vi.fn();
				draw({
					tree: [['a']],
					annotations: [ghost('target', '$.0', 1)],
					onHover,
				});
				fireEvent.mouseEnter(node('$.0~1') as Element);
				expect(onHover).not.toHaveBeenCalled();
			});

			it('on click', () => {
				const onSelect = vi.fn();
				draw({
					tree: [['a']],
					annotations: [ghost('target', '$.0', 1)],
					onSelect,
				});
				fireEvent.click(node('$.0~1') as Element);
				expect(onSelect).not.toHaveBeenCalled();
			});

			it('and takes no focus', () => {
				draw({ tree: [['a']], annotations: [ghost('target', '$.0', 1)] });
				expect(node('$.0~1')?.getAttribute('tabindex')).toBeNull();
			});
		});
	});

	describe('measuring in the page', () => {
		it('a measured width sizes the box', () => {
			measureAs(30);
			draw({ tree: ['x'] });
			expect(
				node('$.0')?.querySelector('rect.box')?.getAttribute('width'),
			).toBe('48');
		});

		it('a page measuring zero keeps the stand-in width', () => {
			measureAs(0);
			draw({ tree: ['x'] });
			expect(
				node('$.0')?.querySelector('rect.box')?.getAttribute('width'),
			).toBe('25.25');
		});

		it('a render with the same probe set measures nothing again', () => {
			measureAs(30);
			const { rerender } = render(<Tree {...properties({ tree: ['x'] })} />);
			measureAs(50);
			rerender(<Tree {...properties({ tree: ['x'] })} />);
			expect(
				node('$.0')?.querySelector('rect.box')?.getAttribute('width'),
			).toBe('48');
		});

		it('a render whose probe set changed measures again', () => {
			measureAs(30);
			const { rerender } = render(<Tree {...properties({ tree: ['x'] })} />);
			measureAs(50);
			rerender(<Tree {...properties({ tree: ['x', 'y'] })} />);
			expect(
				node('$.0')?.querySelector('rect.box')?.getAttribute('width'),
			).toBe('68');
		});
	});

	describe('the legend and the picture paint with one vocabulary', () => {
		it('every class the legend shows is a class the tree paints', () => {
			render(<Legend />);
			const legend = classesIn(document, 'ul.scm-tree-legend svg.scm-tree');
			cleanup();
			draw({
				tree: [['define', ['f', 'x'], '"hi"', '42', 'y', 'z', 'w']],
				kinds: kindsOf({
					'$.0.0': { lexical: 'symbol', special: true },
					'$.0.2': { lexical: 'string', special: false },
					'$.0.3': { lexical: 'integer', special: false },
				}),
				annotations: [
					blank('$.0.1.1'),
					mark('dim', '$.0.1'),
					mark('target', '$.0.4'),
					mark('right', '$.0.5'),
					mark('wrong', '$.0.6'),
					ghost('target', '$.0', 7),
				],
			});
			const tree = classesIn(document, 'svg.scm-tree');
			expect(Array.from(tree)).toEqual(
				expect.arrayContaining(Array.from(legend)),
			);
		});
	});
});
