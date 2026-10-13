import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import relativeLink from '../relative-link.mjs';
import resolveFrom from '../resolve-from.mjs';

function pathArbitrary() {
	return fc
		.array(fc.stringMatching(/^[a-z]{1,3}$/), { minLength: 0, maxLength: 3 })
		.chain((folders) =>
			fc
				.stringMatching(/^[a-z]{1,3}$/)
				.map((name) => [...folders, `${name}.md`].join('/')),
		);
}

describe('relativeLink', () => {
	it.skip('resolves back, from the linking document, to the path it points at', () => {
		fc.assert(
			fc.property(pathArbitrary(), pathArbitrary(), (fromPath, toPath) => {
				expect(
					resolveFrom(fromPath, relativeLink(fromPath, toPath, null)),
				).toBe(toPath);
			}),
		);
	});

	it.skip('ends with the fragment when one is given', () => {
		fc.assert(
			fc.property(
				pathArbitrary(),
				pathArbitrary(),
				fc.stringMatching(/^[a-z][a-z-]{0,8}$/),
				(fromPath, toPath, fragment) => {
					expect(
						relativeLink(fromPath, toPath, fragment).endsWith(`#${fragment}`),
					).toBe(true);
				},
			),
		);
	});
});
