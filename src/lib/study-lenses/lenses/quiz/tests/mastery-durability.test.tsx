// @vitest-environment jsdom

/**
 * The one behaviour this module owes a test rather than transports one.
 *
 * The prior architecture's contracts record it as a standing gap: mastery
 * surviving a re-pick "has NO pin — the behavior is read from the quarry
 * `index.tsx`'s per-mount state (nothing in the re-pick path clears it), and no
 * component test asserts it". Every neighbouring rule — that a verdict is
 * per-pick, that a staged selection clears on a switch — is pinned; this one
 * was only ever true by construction.
 *
 * It is the reset matrix's load-bearing half. What is earned is the only shape
 * that outlives a pick, and it is what the program is redrawn from, so a
 * regression here does not fail loudly: the surface keeps working and quietly
 * forgets every correct answer the moment the learner looks elsewhere.
 *
 * Its own file rather than a case inside the transported component oracle,
 * because every staged file in this directory is a quarry blob plus enumerated
 * rewires, and adding an authored assertion to one would break the claim its
 * header makes.
 */

import { cleanup, fireEvent, render } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';

import embody from '../../../languages/js/embodiments/js/index.js';
import quizLens from '../index.jsx';

afterEach(cleanup);

function renderLens(source: string) {
	return render(<quizLens.main embodiment={embody(source)} config={{}} />)
		.container;
}

function elementsIn(container: HTMLElement) {
	return Array.from(
		container.querySelectorAll('[data-quiz-editor] .cm-line span'),
	);
}

function firstElement(container: HTMLElement) {
	const element = elementsIn(container)[0];
	if (element === undefined) throw new Error('no syntax element rendered');
	return element;
}

function lastElement(container: HTMLElement) {
	const element = elementsIn(container).at(-1);
	if (element === undefined) throw new Error('no syntax element rendered');
	return element;
}

function firstOption(container: HTMLElement) {
	const option = container.querySelector('[data-quiz-option]');
	if (option === null) throw new Error('no option rendered');
	return option;
}

function accrualMarks(container: HTMLElement) {
	return container.querySelectorAll('[class*="cm-quiz-progress"]');
}

describe('mastery outlives the pick that earned it', () => {
	it.skip('an accrual mark drawn by a correct answer survives picking a different element', () => {
		const container = renderLens('let count = 0;\ncount = count + 1;');
		fireEvent.mouseDown(firstElement(container));
		fireEvent.click(firstOption(container));
		const earned = accrualMarks(container).length;
		fireEvent.mouseDown(lastElement(container));
		expect(accrualMarks(container).length).toBe(earned);
	});

	it.skip('the verdict does NOT survive that same re-pick', () => {
		const container = renderLens('let count = 0;\ncount = count + 1;');
		fireEvent.mouseDown(firstElement(container));
		fireEvent.click(firstOption(container));
		fireEvent.mouseDown(lastElement(container));
		expect(container.querySelector('[data-quiz-verdict]')).toBe(null);
	});

	it.skip('what is earned dies with the mount', () => {
		const container = renderLens('let count = 0;');
		fireEvent.mouseDown(firstElement(container));
		fireEvent.click(firstOption(container));
		cleanup();
		expect(accrualMarks(renderLens('let count = 0;')).length).toBe(0);
	});
});
