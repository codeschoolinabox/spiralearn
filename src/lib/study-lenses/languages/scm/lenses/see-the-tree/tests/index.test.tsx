// @vitest-environment jsdom

/**
 * Tests for the see-the-tree lens object: its gate, its fields, and what its
 * `main` hands the drawings' shell.
 *
 * @remarks
 * The shell's `Exercise` is replaced by a spy that renders nothing, so these
 * tests read the properties the lens hands it and call back as the shell
 * would; the shell's own behaviour is its tests'. The gate's property test is
 * `index.property.test.ts`. The shell's contract is held by `tsc` on
 * `ExerciseProperties`; the joined behaviour is the preview page's 🔍 check.
 */

import { act, cleanup, render } from '@testing-library/react';
import type { ReactNode } from 'react';
import React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import type { Embodiment } from '../../../../../contracts/embodiments/types.js';
import type { LensConfig } from '../../../../../contracts/lenses/types.js';
import schemeModule from '../../../embodiments/scm/index.js';
import Exercise from '../../components/drawings/shell/exercise.jsx';
import type ExerciseProperties from '../../components/drawings/shell/types/exercise-properties.js';
import tree from '../../components/drawings/tree/index.js';
import describeFailures from '../describe-failures.js';
import seeTheTreeLens from '../index.jsx';
import markFailures from '../mark-failures.js';
import readSettings from '../read-settings.js';

vi.mock('../../components/drawings/shell/exercise.jsx', () => ({
	default: vi.fn(() => null),
}));

afterEach(() => {
	cleanup();
	vi.clearAllMocks();
});

const SQUARE = '(define (square x) (* x x))';
const BROKEN = '(define (square x) (* x x)';

const resolved = (source: string) =>
	({ source, lang: 'scm', goal: undefined }) as const;

function embodimentOf(source: string): Embodiment {
	return schemeModule.build(resolved(source)) as Embodiment;
}

function mount(
	source: string,
	overrides: Partial<LensConfig> = {},
): Embodiment {
	const embodiment = embodimentOf(source);
	render(
		<seeTheTreeLens.main
			snippet={resolved(source)}
			embodiment={embodiment}
			config={readSettings(overrides)}
		/>,
	);
	return embodiment;
}

/** What the lens handed the shell on its latest render. */
function handed(): ExerciseProperties {
	return vi.mocked(Exercise).mock.lastCall?.[0] as ExerciseProperties;
}

/** Calls back as the shell would, inside `act`. */
function report(call: (properties: ExerciseProperties) => void): void {
	act(() => call(handed()));
}

function textOf(node: ReactNode): string {
	const { container } = render(<>{node}</>);
	return container.textContent ?? '';
}

function paragraphsOf(node: ReactNode): string[] {
	const { container } = render(<>{node}</>);
	return Array.from(container.querySelectorAll('p'), (p) => p.textContent);
}

const skimOf = (embodiment: Embodiment) =>
	(embodiment.facts as { readonly skim: unknown }).skim;

describe.skip('seeTheTreeLens — the lens object', () => {
	it('is named see-the-tree', () => {
		expect(seeTheTreeLens.name).toBe('see-the-tree');
	});

	it('is labelled for a learner', () => {
		expect(seeTheTreeLens.label).toBe('see the tree');
	});

	it('runs in the source phase', () => {
		expect(seeTheTreeLens.phase).toBe('source');
	});

	it('reads its configuration with readSettings', () => {
		expect(seeTheTreeLens.config).toBe(readSettings);
	});
});

describe.skip('seeTheTreeLens.applicability', () => {
	it('opens no snippet without an embodiment', () => {
		expect(seeTheTreeLens.applicability(resolved(SQUARE))).toBe(false);
	});

	it('opens a Scheme program the module built', () => {
		expect(
			seeTheTreeLens.applicability(resolved(SQUARE), embodimentOf(SQUARE)),
		).toBe(true);
	});

	it('opens a broken Scheme program too', () => {
		expect(
			seeTheTreeLens.applicability(resolved(BROKEN), embodimentOf(BROKEN)),
		).toBe(true);
	});

	it('refuses null facts', () => {
		expect(
			seeTheTreeLens.applicability(resolved(SQUARE), {
				barringEdge: null,
				facts: null,
			} as unknown as Embodiment),
		).toBe(false);
	});

	it('refuses facts another module built', () => {
		expect(
			seeTheTreeLens.applicability(resolved(SQUARE), {
				barringEdge: null,
				facts: { module: 'js', skim: {} },
			} as unknown as Embodiment),
		).toBe(false);
	});

	it("reads the embodiment, never the snippet's lang", () => {
		expect(
			seeTheTreeLens.applicability(
				{ source: SQUARE, lang: 'js', goal: undefined },
				embodimentOf(SQUARE),
			),
		).toBe(true);
	});
});

describe.skip('SeeTheTree — mount', () => {
	it('throws a TypeError for a pair the gate refused', () => {
		expect(() =>
			render(
				<seeTheTreeLens.main
					snippet={resolved(SQUARE)}
					embodiment={undefined}
					config={readSettings()}
				/>,
			),
		).toThrow(TypeError);
	});

	it('renders the shell and nothing of its own', () => {
		const { container } = render(
			<seeTheTreeLens.main
				snippet={resolved(SQUARE)}
				embodiment={embodimentOf(SQUARE)}
				config={readSettings()}
			/>,
		);
		expect(container.innerHTML).toBe('');
	});

	it("hands the shell the lens's id", () => {
		mount(SQUARE);
		expect(handed().id).toBe('see-the-tree');
	});

	it('hands the task', () => {
		mount(SQUARE);
		expect(textOf(handed().task)).toBe(
			'Point at any part of the picture or of the text beside it: each lights the other. Click a part to make it the whole picture; the trail above it climbs back out.',
		);
	});

	it('hands the help, three paragraphs, the cons lesson last', () => {
		mount(SQUARE);
		expect(paragraphsOf(handed().help)).toEqual([
			'A form is a box; the parts inside it hang below it, in order. Point at a box or at its text and both light up, brackets and all.',
			'Shape only draws every leaf the same and names nothing, so you read the shape alone; the text steps aside while it is on.',
			'In the cons shape, a list is a chain of pairs. A pair in the middle of the chain stands for the rest of the list — a sublist nobody typed — so no text belongs to it, and pointing at it lights nothing.',
		]);
	});

	it('hands the whole program as the status, with nothing pointed at', () => {
		mount(SQUARE);
		expect(textOf(handed().status)).toBe('The whole program: 1 part');
	});

	it('hands the origin: the snippet source and the very skim', () => {
		const embodiment = mount(SQUARE);
		expect(handed().origin).toEqual({
			source: SQUARE,
			skim: skimOf(embodiment),
		});
	});

	it('hands the skim itself in the origin, not a copy', () => {
		const embodiment = mount(SQUARE);
		expect((handed().origin as { readonly skim: unknown }).skim).toBe(
			skimOf(embodiment),
		);
	});

	it('starts the pointing at nothing, with no marks for a program read whole', () => {
		mount(SQUARE);
		expect(handed().handed).toEqual({
			hovered: null,
			selected: null,
			focus: null,
			annotations: [],
		});
	});

	it('hands no feedback for a program read whole', () => {
		mount(SQUARE);
		expect(handed().feedback).toBeNull();
	});

	it("hands a broken program's failure message", () => {
		const embodiment = mount(BROKEN);
		const skim = skimOf(embodiment) as Parameters<typeof markFailures>[0];
		expect(handed().feedback).toEqual(describeFailures(skim.failures));
	});

	it("hands a broken program's failure marks", () => {
		const embodiment = mount(BROKEN);
		const skim = skimOf(embodiment) as Parameters<typeof markFailures>[0];
		expect(handed().handed.annotations).toEqual(markFailures(skim));
	});

	it('hands the tree drawing alone, chosen', () => {
		mount(SQUARE);
		expect([handed().drawings, handed().drawingId]).toEqual([[tree], 'tree']);
	});

	it("hands tree's own entry", () => {
		mount(SQUARE);
		expect(handed().drawings[0]).toBe(tree);
	});

	it('declares both shapes, the source shown, no shape-only skeleton and marks alone', () => {
		mount(SQUARE);
		expect(handed().needs).toEqual({
			shapes: ['elements', 'cons'],
			sourceShown: true,
			shapeOnlySkeleton: false,
			channels: ['mark'],
		});
	});

	it('draws abbreviations as written and weighs forms by their sexps', () => {
		mount(SQUARE);
		expect([handed().expandAbbreviations, handed().weightMetric]).toEqual([
			false,
			'sexps',
		]);
	});

	it('starts in the elements shape and full mode by default', () => {
		mount(SQUARE);
		expect([handed().shape, handed().mode]).toEqual(['elements', 'full']);
	});

	it('starts in the shape the settings give', () => {
		mount(SQUARE, { shape: 'cons' });
		expect(handed().shape).toBe('cons');
	});

	it('starts in skeleton mode when the settings turn shape only on', () => {
		mount(SQUARE, { skeleton: true });
		expect(handed().mode).toBe('skeleton');
	});

	it('hands one knob, shape only, off by default', () => {
		mount(SQUARE);
		expect(
			handed().knobs.map(({ kind, name, label, value }) => ({
				kind,
				name,
				label,
				value,
			})),
		).toEqual([
			{ kind: 'toggle', name: 'skeleton', label: 'shape only', value: false },
		]);
	});

	it("shows shape only's starting state on its knob", () => {
		mount(SQUARE, { skeleton: true });
		expect(handed().knobs[0]?.value).toBe(true);
	});

	it('describes shape only, on and off', () => {
		mount(SQUARE);
		const describe = handed().knobs[0]?.describe as (value: boolean) => string;
		expect([describe(true), describe(false)]).toEqual([
			'every leaf the same mark, nothing named, the text set aside',
			'every name showing, the text beside the picture',
		]);
	});

	it('reads the configuration once: a later config changes nothing', () => {
		const embodiment = embodimentOf(SQUARE);
		const { rerender } = render(
			<seeTheTreeLens.main
				snippet={resolved(SQUARE)}
				embodiment={embodiment}
				config={readSettings()}
			/>,
		);
		rerender(
			<seeTheTreeLens.main
				snippet={resolved(SQUARE)}
				embodiment={embodiment}
				config={readSettings({ shape: 'cons', skeleton: true })}
			/>,
		);
		expect([handed().shape, handed().mode]).toEqual(['elements', 'full']);
	});
});

describe.skip('SeeTheTree — what the shell reports', () => {
	it('a hover becomes the hovered part', () => {
		mount(SQUARE);
		report((shell) => shell.onHover('$.0.2'));
		expect(handed().handed.hovered).toBe('$.0.2');
	});

	it('a hover is named in the status line', () => {
		mount(SQUARE);
		report((shell) => shell.onHover('$.0.2'));
		expect(textOf(handed().status)).toBe(
			'A form of 3 parts, headed by “*”, starting on line 1',
		);
	});

	it('a hover on nothing lets go', () => {
		mount(SQUARE);
		report((shell) => shell.onHover('$.0.2'));
		report((shell) => shell.onHover(null));
		expect(handed().handed.hovered).toBeNull();
	});

	it('a click goes in: the selection and the focus', () => {
		mount(SQUARE);
		report((shell) => shell.onSelect('$.0.2'));
		expect([handed().handed.selected, handed().handed.focus]).toEqual([
			'$.0.2',
			'$.0.2',
		]);
	});

	it('a second click on the selected part comes all the way out', () => {
		mount(SQUARE);
		report((shell) => shell.onSelect('$.0.2'));
		report((shell) => shell.onSelect('$.0.2'));
		expect([handed().handed.selected, handed().handed.focus]).toEqual([
			null,
			null,
		]);
	});

	it('a click keeps the hover', () => {
		mount(SQUARE);
		report((shell) => shell.onHover('$.0.1'));
		report((shell) => shell.onSelect('$.0.2'));
		expect(handed().handed.hovered).toBe('$.0.1');
	});

	it('a trail step climbs out: the focus and the selection', () => {
		mount(SQUARE);
		report((shell) => shell.onSelect('$.0.2.0'));
		report((shell) => shell.onFocus('$.0'));
		expect([handed().handed.selected, handed().handed.focus]).toEqual([
			'$.0',
			'$.0',
		]);
	});

	it('a trail step on the selected part stays in, as a second click would not', () => {
		mount(SQUARE);
		report((shell) => shell.onSelect('$.0.2'));
		report((shell) => shell.onFocus('$.0.2'));
		expect([handed().handed.selected, handed().handed.focus]).toEqual([
			'$.0.2',
			'$.0.2',
		]);
	});

	it("the trail's root crumb clears both", () => {
		mount(SQUARE);
		report((shell) => shell.onSelect('$.0.2'));
		report((shell) => shell.onFocus(null));
		expect([handed().handed.selected, handed().handed.focus]).toEqual([
			null,
			null,
		]);
	});

	it('the shape-only knob turns skeleton mode on', () => {
		mount(SQUARE);
		report((shell) => shell.onKnob('skeleton', true));
		expect(handed().mode).toBe('skeleton');
	});

	it('the shape-only knob shows its new state', () => {
		mount(SQUARE);
		report((shell) => shell.onKnob('skeleton', true));
		expect(handed().knobs[0]?.value).toBe(true);
	});

	it('the shape-only knob turns skeleton mode back off', () => {
		mount(SQUARE, { skeleton: true });
		report((shell) => shell.onKnob('skeleton', false));
		expect(handed().mode).toBe('full');
	});

	it('with shape only on, the status line names no head', () => {
		mount(SQUARE);
		report((shell) => shell.onKnob('skeleton', true));
		report((shell) => shell.onHover('$.0.2'));
		expect(textOf(handed().status)).toBe(
			'A form of 3 parts, starting on line 1',
		);
	});

	it('another knob name changes nothing', () => {
		mount(SQUARE);
		report((shell) => shell.onKnob('shape', true));
		expect(handed().mode).toBe('full');
	});

	it('a knob value that is not a boolean changes nothing', () => {
		mount(SQUARE);
		report((shell) => shell.onKnob('skeleton', 'true'));
		expect(handed().mode).toBe('full');
	});

	it('a shape becomes the shape', () => {
		mount(SQUARE);
		report((shell) => shell.onShape('cons'));
		expect(handed().shape).toBe('cons');
	});

	it('a drawing becomes the drawing chosen, as given', () => {
		mount(SQUARE);
		report((shell) => shell.onDrawing('boxes'));
		expect(handed().drawingId).toBe('boxes');
	});

	it('a shape change keeps the pointing', () => {
		mount(SQUARE);
		report((shell) => shell.onSelect('$.0.2'));
		report((shell) => shell.onShape('cons'));
		expect([handed().handed.selected, handed().handed.focus]).toEqual([
			'$.0.2',
			'$.0.2',
		]);
	});

	it('a knob change keeps the pointing', () => {
		mount(SQUARE);
		report((shell) => shell.onSelect('$.0.2'));
		report((shell) => shell.onKnob('skeleton', true));
		expect(handed().handed.focus).toBe('$.0.2');
	});

	it('a drawing change keeps the pointing', () => {
		mount(SQUARE);
		report((shell) => shell.onSelect('$.0.2'));
		report((shell) => shell.onDrawing('boxes'));
		expect(handed().handed.focus).toBe('$.0.2');
	});

	it('the failure message is the same object after the knob', () => {
		mount(BROKEN);
		const before = handed().feedback;
		report((shell) => shell.onKnob('skeleton', true));
		expect(handed().feedback).toBe(before);
	});

	it('the failure marks are the same array after a shape change', () => {
		mount(BROKEN);
		const before = handed().handed.annotations;
		report((shell) => shell.onShape('cons'));
		expect(handed().handed.annotations).toBe(before);
	});

	it('the origin is the same object after a hover', () => {
		mount(SQUARE);
		const before = handed().origin;
		report((shell) => shell.onHover('$.0.2'));
		expect(handed().origin).toBe(before);
	});

	it('the failure message is the same object after a hover', () => {
		mount(BROKEN);
		const before = handed().feedback;
		report((shell) => shell.onHover('$.0'));
		expect(handed().feedback).toBe(before);
	});

	it('the failure marks are the same array after a click', () => {
		mount(BROKEN);
		const before = handed().handed.annotations;
		report((shell) => shell.onSelect('$.0'));
		expect(handed().handed.annotations).toBe(before);
	});

	it('the origin is the same object after a shape change', () => {
		mount(SQUARE);
		const before = handed().origin;
		report((shell) => shell.onShape('cons'));
		expect(handed().origin).toBe(before);
	});
});
