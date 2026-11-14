import React, { useId } from 'react';
import type { ReactElement } from 'react';

import type KnobValue from './types/knob-value.js';
import type Knob from './types/knob.js';

type KnobsProperties = {
	readonly knobs: ReadonlyArray<Knob>;
	readonly onKnob: (name: string, value: KnobValue) => void;
};

/**
 * Draw each declared knob with its label and what its value means now.
 *
 * @remarks
 * A `<div class="knobs">` holding one `<div class="knob">` row per knob, in the
 * order given; no knobs, the container is empty. Each row's elements are its
 * direct children, in the order given here: the knob's `label`, then its
 * control, then — when it has one — its description: a `<p class="knob-says">`
 * under the control, not beside it, holding the text of `describe(value)`, the
 * control `aria-describedby` it. Every id is made
 * from React's `useId()` and the row's index, never from `name`, so two
 * `Knobs` on one page never share an id and a name with a space never breaks
 * the link. As `./ux/wireframes.md` § The knob row draws it:
 *
 * - `range` → a `<label>` with the label for an `<input type="range">` with
 *   `min`, `max`, `step` and `value`, between two buttons: before it a "−"
 *   button named "less <label>", after it a "+" button named "more <label>",
 *   then an `<output>` with the readout:
 *   `Math.round(((value - min) / (max - min)) * 100)` and "%", or "100%"
 *   where `max` equals `min`. A change of the input calls
 *   `onKnob(name, Number(the input's value))`; "−" calls
 *   `onKnob(name, Math.max(min, value - step))` and is disabled at `min`;
 *   "+" calls `onKnob(name, Math.min(max, value + step))` and is disabled at
 *   `max`. Its description is always there: every range says what its value
 *   means now.
 * - `toggle` → a `<label>` with the label for an `<input type="checkbox">`,
 *   checked when `value`; a change calls `onKnob(name, the input's checked)`.
 * - `choice` → a `<span>` with the label naming (`aria-labelledby`) a
 *   `role="group"` of one `<button type="button">` per option, in order, its
 *   text the option's `label`, `aria-pressed="true"` on the one whose `value`
 *   is `value` and `"false"` on the rest; a click calls
 *   `onKnob(name, the option's value)` — pressed or not. The group carries the
 *   `aria-describedby`.
 *
 * On a toggle or a choice whose `describe` is null, the row has no description
 * and its control no `aria-describedby`. The knob's value is the lens's: a
 * change is reported, never kept here, so every control shows `value` until
 * the lens hands a new one. Labels, option labels and descriptions reach the
 * page as text. Stated limit: a stepper's `value ± step` is not rounded, so a
 * step that binary cannot hold exactly (`0.1`) reports float noise; the
 * bench's fixture steps are whole numbers. Transported from the prototype
 * bench's `Knobs`, its `<select>` replaced by the twin's pressed buttons, its
 * range given the twin's steppers and readout, and the description now always
 * linked to its control.
 *
 * @remarks No property tests: UI component.
 *
 * @remarks No Stryker: UI component.
 */
export default function Knobs({
	knobs,
	onKnob,
}: KnobsProperties): ReactElement {
	const base = useId();
	return (
		<div className="knobs">
			{knobs.map((knob, index) => (
				<div className="knob" key={`${base}-${String(index)}`}>
					{drawRow(knob, `${base}-${String(index)}`, onKnob)}
				</div>
			))}
		</div>
	);
}

function drawRow(
	knob: Knob,
	id: string,
	onKnob: KnobsProperties['onKnob'],
): ReactElement {
	const saysId = `${id}-says`;
	if (knob.kind === 'range') {
		const { name, label, min, max, step, value } = knob;
		const percent =
			max === min ? 100 : Math.round(((value - min) / (max - min)) * 100);
		return (
			<>
				<label htmlFor={id}>{label}</label>
				<button
					type="button"
					aria-label={`less ${label}`}
					disabled={value <= min}
					onClick={() => onKnob(name, Math.max(min, value - step))}
				>
					−
				</button>
				<input
					id={id}
					type="range"
					min={min}
					max={max}
					step={step}
					value={value}
					aria-describedby={saysId}
					onChange={(event) => onKnob(name, Number(event.currentTarget.value))}
				/>
				<button
					type="button"
					aria-label={`more ${label}`}
					disabled={value >= max}
					onClick={() => onKnob(name, Math.min(max, value + step))}
				>
					+
				</button>
				<output>{`${String(percent)}%`}</output>
				<p className="knob-says" id={saysId}>
					{knob.describe(value)}
				</p>
			</>
		);
	}
	if (knob.kind === 'toggle') {
		const { name, label, value, describe } = knob;
		return (
			<>
				<label htmlFor={id}>{label}</label>
				<input
					id={id}
					type="checkbox"
					checked={value}
					aria-describedby={describe === null ? undefined : saysId}
					onChange={(event) => onKnob(name, event.currentTarget.checked)}
				/>
				{describe === null ? null : (
					<p className="knob-says" id={saysId}>
						{describe(value)}
					</p>
				)}
			</>
		);
	}
	const { name, label, value, options, describe } = knob;
	return (
		<>
			<span id={id}>{label}</span>
			<div
				role="group"
				aria-labelledby={id}
				aria-describedby={describe === null ? undefined : saysId}
			>
				{options.map((option) => (
					<button
						type="button"
						key={option.value}
						aria-pressed={option.value === value ? 'true' : 'false'}
						onClick={() => onKnob(name, option.value)}
					>
						{option.label}
					</button>
				))}
			</div>
			{describe === null ? null : (
				<p className="knob-says" id={saysId}>
					{describe(value)}
				</p>
			)}
		</>
	);
}
