// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import Knobs from '../knobs.jsx';
import type Knob from '../types/knob.js';

afterEach(cleanup);

const BLANKS: Knob = {
	kind: 'range',
	name: 'blanks',
	label: 'blanks',
	min: 0,
	max: 5,
	step: 1,
	value: 2,
	describe: (value) => `${value} of five leaves hidden`,
};

const ODDS: Knob = {
	kind: 'range',
	name: 'odd steps',
	label: 'odd steps',
	min: 1,
	max: 9,
	step: 2,
	value: 3,
	describe: (value) => `${value} steps`,
};

const SOURCE: Knob = {
	kind: 'toggle',
	name: 'source',
	label: 'show source',
	value: true,
	describe: (value) => (value ? 'the text is visible' : 'the text is hidden'),
};

const HIDDEN_SOURCE: Knob = {
	kind: 'toggle',
	name: 'source',
	label: 'show source',
	value: false,
	describe: null,
};

const WEIGHT: Knob = {
	kind: 'choice',
	name: 'weight',
	label: 'weight',
	value: 'leaf-count',
	options: [
		{ value: 'node-count', label: 'nodes' },
		{ value: 'leaf-count', label: 'leaves' },
		{ value: 'char-count', label: 'characters' },
	],
	describe: null,
};

const DESCRIBED_WEIGHT: Knob = {
	...WEIGHT,
	describe: (value: string) => `size is the ${value}`,
};

function mount(knobs: ReadonlyArray<Knob>): ReturnType<typeof vi.fn> {
	const onKnob = vi.fn();
	render(<Knobs knobs={knobs} onKnob={onKnob} />);
	return onKnob;
}

/** Resolves `aria-describedby` as assistive tech does: a list of id tokens. */
function describedBy(element: HTMLElement): string | null {
	const ids = element.getAttribute('aria-describedby');
	return ids === null
		? null
		: ids
				.split(/\s+/u)
				.map(
					(id) => document.querySelector(`[id="${id}"]`)?.textContent ?? null,
				)
				.join(' ');
}

describe.skip('Knobs', () => {
	describe('zero', () => {
		it('no knobs, an empty container', () => {
			mount([]);
			expect(document.querySelector('div.knobs')?.childElementCount).toBe(0);
		});
	});

	describe('one — a range', () => {
		it('is a range input labelled by its label', () => {
			mount([BLANKS]);
			expect(screen.getByLabelText('blanks')).toHaveProperty('type', 'range');
		});

		it('carries its min, max, step and value', () => {
			mount([BLANKS]);
			const input = screen.getByLabelText<HTMLInputElement>('blanks');
			expect([input.min, input.max, input.step, input.value]).toEqual([
				'0',
				'5',
				'1',
				'2',
			]);
		});

		it('carries another min, max, step and value', () => {
			mount([ODDS]);
			const input = screen.getByLabelText<HTMLInputElement>('odd steps');
			expect([input.min, input.max, input.step, input.value]).toEqual([
				'1',
				'9',
				'2',
				'3',
			]);
		});

		it('is described by what its value means now', () => {
			mount([BLANKS]);
			expect(describedBy(screen.getByLabelText('blanks'))).toBe(
				'2 of five leaves hidden',
			);
		});

		it('its description is a paragraph in the row, after the control', () => {
			mount([BLANKS]);
			const says = screen.getByText('2 of five leaves hidden');
			expect([
				says.tagName,
				says.className,
				says.parentElement?.className,
				says.previousElementSibling?.tagName,
			]).toEqual(['P', 'knob-says', 'knob', 'OUTPUT']);
		});

		it('reads out its place in the range as a percentage', () => {
			mount([BLANKS]);
			expect(document.querySelector('output')?.textContent).toBe('40%');
		});

		it('reads out another place', () => {
			mount([ODDS]);
			expect(document.querySelector('output')?.textContent).toBe('25%');
		});

		it('reads out a place between percentages rounded to the nearest', () => {
			mount([{ ...BLANKS, min: 0, max: 3, value: 2 }]);
			expect(document.querySelector('output')?.textContent).toBe('67%');
		});

		it('a knob whose name holds a space is still described', () => {
			mount([ODDS]);
			expect(describedBy(screen.getByLabelText('odd steps'))).toBe('3 steps');
		});

		it('reads out 100% where max equals min', () => {
			mount([{ ...BLANKS, min: 3, max: 3, value: 3 }]);
			expect(document.querySelector('output')?.textContent).toBe('100%');
		});

		it('a change reports the new value as a number', () => {
			const onKnob = mount([BLANKS]);
			fireEvent.change(screen.getByLabelText('blanks'), {
				target: { value: '4' },
			});
			expect(onKnob).toHaveBeenCalledWith('blanks', 4);
		});

		it('"−" reports one step less', () => {
			const onKnob = mount([ODDS]);
			fireEvent.click(screen.getByRole('button', { name: 'less odd steps' }));
			expect(onKnob).toHaveBeenCalledWith('odd steps', 1);
		});

		it('"+" reports one step more', () => {
			const onKnob = mount([ODDS]);
			fireEvent.click(screen.getByRole('button', { name: 'more odd steps' }));
			expect(onKnob).toHaveBeenCalledWith('odd steps', 5);
		});

		it('the steppers say − and +, before and after the input', () => {
			mount([BLANKS]);
			const input = screen.getByLabelText('blanks');
			expect([
				input.previousElementSibling?.textContent,
				input.nextElementSibling?.textContent,
			]).toEqual(['−', '+']);
		});

		it('a new value from the lens changes the description', () => {
			const onKnob = vi.fn();
			const { rerender } = render(<Knobs knobs={[BLANKS]} onKnob={onKnob} />);
			rerender(<Knobs knobs={[{ ...BLANKS, value: 4 }]} onKnob={onKnob} />);
			expect(screen.getByText('4 of five leaves hidden')).toBeTruthy();
		});
	});

	describe('one — a toggle', () => {
		it('is a checkbox, checked when its value is true', () => {
			mount([SOURCE]);
			expect(screen.getByLabelText('show source')).toHaveProperty(
				'checked',
				true,
			);
		});

		it('is unchecked when its value is false', () => {
			mount([HIDDEN_SOURCE]);
			expect(screen.getByLabelText('show source')).toHaveProperty(
				'checked',
				false,
			);
		});

		it('a click on a checked box reports false', () => {
			const onKnob = mount([SOURCE]);
			fireEvent.click(screen.getByLabelText('show source'));
			expect(onKnob).toHaveBeenCalledWith('source', false);
		});

		it('a click on an unchecked box reports true', () => {
			const onKnob = mount([HIDDEN_SOURCE]);
			fireEvent.click(screen.getByLabelText('show source'));
			expect(onKnob).toHaveBeenCalledWith('source', true);
		});

		it('with a describe it is described by what its value means', () => {
			mount([SOURCE]);
			expect(describedBy(screen.getByLabelText('show source'))).toBe(
				'the text is visible',
			);
		});

		it('with no describe it has no description and no aria-describedby', () => {
			mount([HIDDEN_SOURCE]);
			expect([
				document.querySelector('p.knob-says'),
				screen.getByLabelText('show source').getAttribute('aria-describedby'),
			]).toEqual([null, null]);
		});
	});

	describe('one — a choice', () => {
		it('is a group named by its label', () => {
			mount([WEIGHT]);
			expect(screen.getByRole('group', { name: 'weight' })).toBeTruthy();
		});

		it('has one button per option, in order, saying its label', () => {
			mount([WEIGHT]);
			expect(
				screen.getAllByRole('button').map((button) => button.textContent),
			).toEqual(['nodes', 'leaves', 'characters']);
		});

		it('presses only the option whose value is the value', () => {
			mount([WEIGHT]);
			expect(
				screen
					.getAllByRole('button')
					.map((button) => button.getAttribute('aria-pressed')),
			).toEqual(['false', 'true', 'false']);
		});

		it('a click reports the option’s value, not its label', () => {
			const onKnob = mount([WEIGHT]);
			fireEvent.click(screen.getByRole('button', { name: 'characters' }));
			expect(onKnob).toHaveBeenCalledWith('weight', 'char-count');
		});

		it('a click on the pressed option reports it too', () => {
			const onKnob = mount([WEIGHT]);
			fireEvent.click(screen.getByRole('button', { name: 'leaves' }));
			expect(onKnob).toHaveBeenCalledWith('weight', 'leaf-count');
		});

		it('with no describe it has no description and no aria-describedby', () => {
			mount([WEIGHT]);
			expect([
				document.querySelector('p.knob-says'),
				screen.getByRole('group').getAttribute('aria-describedby'),
			]).toEqual([null, null]);
		});

		it('with a describe the group is described by what its value means', () => {
			mount([DESCRIBED_WEIGHT]);
			expect(describedBy(screen.getByRole('group'))).toBe(
				'size is the leaf-count',
			);
		});
	});

	describe('many', () => {
		it('draws one row per knob, in the order given', () => {
			mount([WEIGHT, BLANKS, SOURCE]);
			expect(
				Array.from(document.querySelectorAll('div.knobs > div.knob')).map(
					(row) => row.firstElementChild?.textContent,
				),
			).toEqual(['weight', 'blanks', 'show source']);
		});

		it('two Knobs from the same knobs on one page share no id', () => {
			render(
				<>
					<Knobs knobs={[BLANKS, SOURCE, DESCRIBED_WEIGHT]} onKnob={vi.fn()} />
					<Knobs knobs={[BLANKS, SOURCE, DESCRIBED_WEIGHT]} onKnob={vi.fn()} />
				</>,
			);
			const ids = Array.from(document.querySelectorAll('[id]')).map(
				(element) => element.id,
			);
			expect(new Set(ids).size).toBe(ids.length);
		});

		it('two Knobs on one page each describe their own control', () => {
			render(
				<>
					<Knobs knobs={[BLANKS]} onKnob={vi.fn()} />
					<Knobs knobs={[{ ...BLANKS, value: 4 }]} onKnob={vi.fn()} />
				</>,
			);
			expect(
				screen
					.getAllByLabelText('blanks')
					.map((control) => describedBy(control)),
			).toEqual(['2 of five leaves hidden', '4 of five leaves hidden']);
		});
	});

	describe('boundary — the steppers stop at the ends', () => {
		it('"−" is disabled at min', () => {
			mount([{ ...BLANKS, value: 0 }]);
			expect(
				screen.getByRole('button', { name: 'less blanks' }),
			).toHaveProperty('disabled', true);
		});

		it('"+" is disabled at max', () => {
			mount([{ ...BLANKS, value: 5 }]);
			expect(
				screen.getByRole('button', { name: 'more blanks' }),
			).toHaveProperty('disabled', true);
		});

		it('"−" short of a step from min reports min', () => {
			const onKnob = mount([{ ...ODDS, min: 0, value: 1 }]);
			fireEvent.click(screen.getByRole('button', { name: 'less odd steps' }));
			expect(onKnob).toHaveBeenCalledWith('odd steps', 0);
		});

		it('"+" short of a step from max reports max', () => {
			const onKnob = mount([{ ...ODDS, max: 4, value: 3 }]);
			fireEvent.click(screen.getByRole('button', { name: 'more odd steps' }));
			expect(onKnob).toHaveBeenCalledWith('odd steps', 4);
		});
	});

	describe('exception — the value is the lens’s', () => {
		it('a change is reported, not kept: the input keeps the lens’s value', () => {
			mount([BLANKS]);
			fireEvent.change(screen.getByLabelText('blanks'), {
				target: { value: '4' },
			});
			expect(screen.getByLabelText<HTMLInputElement>('blanks').value).toBe('2');
		});

		it('a click is reported, not kept: the pressed option stays', () => {
			mount([WEIGHT]);
			fireEvent.click(screen.getByRole('button', { name: 'nodes' }));
			expect(
				screen
					.getByRole('button', { name: 'leaves' })
					.getAttribute('aria-pressed'),
			).toBe('true');
		});

		it('a label that looks like markup reaches the page as text', () => {
			mount([{ ...SOURCE, label: '<i>source</i>' }]);
			expect(screen.getByLabelText('<i>source</i>')).toBeTruthy();
		});

		it('a description that looks like markup reaches the page as text', () => {
			mount([{ ...BLANKS, describe: () => '<b>two</b>' }]);
			expect(screen.getByText('<b>two</b>').tagName).toBe('P');
		});

		it('an option label that looks like markup reaches the page as text', () => {
			mount([
				{
					...WEIGHT,
					options: [{ value: 'leaf-count', label: '<em>leaves</em>' }],
				},
			]);
			expect(
				screen.getByRole('button', { name: '<em>leaves</em>' }),
			).toBeTruthy();
		});
	});
});
