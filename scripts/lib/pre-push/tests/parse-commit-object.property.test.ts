import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import parseCommitObject from '../parse-commit-object.mjs';

function shaArbitrary() {
	return fc.stringMatching(/^[0-9a-f]{40}$/);
}

function messageArbitrary() {
	return fc
		.array(fc.constantFrom('a', 'b', ' ', '\n', '\t', 'é'), { maxLength: 24 })
		.map((characters) => characters.join(''));
}

describe.skip('parseCommitObject', () => {
	it('gives back every parent header, in order', () => {
		fc.assert(
			fc.property(
				shaArbitrary(),
				fc.array(shaArbitrary(), { maxLength: 4 }),
				messageArbitrary(),
				(tree, parents, message) => {
					expect(
						parseCommitObject(
							`tree ${tree}\n${parents.map((sha) => `parent ${sha}\n`).join('')}author a <a@x> 1 +0000\n\n${message}`,
						).parents,
					).toEqual(parents);
				},
			),
		);
	});

	it('gives back the message after the headers exactly, whatever it holds', () => {
		fc.assert(
			fc.property(
				shaArbitrary(),
				shaArbitrary(),
				messageArbitrary(),
				(tree, parent, message) => {
					expect(
						parseCommitObject(`tree ${tree}\nparent ${parent}\n\n${message}`)
							.rawMessage,
					).toBe(message);
				},
			),
		);
	});

	it('reads past any header continuation lines opening with a space', () => {
		fc.assert(
			fc.property(
				shaArbitrary(),
				fc.array(
					messageArbitrary().filter((line) => !line.includes('\n')),
					{
						maxLength: 4,
					},
				),
				messageArbitrary(),
				(tree, continuation, message) => {
					expect(
						parseCommitObject(
							`tree ${tree}\ngpgsig x\n${continuation.map((line) => ` ${line}\n`).join('')}\n${message}`,
						).rawMessage,
					).toBe(message);
				},
			),
		);
	});
});
