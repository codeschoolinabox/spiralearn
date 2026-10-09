import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import findSettingsLine from '../find-settings-line.mjs';

describe('findSettingsLine — properties', () => {
	it.skip('an empty twin-doc: followed by any dial after any separator is never recognized', () => {
		fc.assert(
			fc.property(
				fc.constantFrom('ceremony', 'ddd', 'tests', 'review', 'security'),
				fc.constantFrom(' · ', ' , ', ' ; ', ' ', '\t'),
				fc.stringMatching(/^[a-z]{1,8}$/),
				(key, separator, value) => {
					expect(
						findSettingsLine([
							`work: software · twin-doc:${separator}${key}: ${value} · prospective`,
						]),
					).toBeNull();
				},
			),
		);
	});

	it.skip('a twin-doc value wrapped in <…> is never recognized', () => {
		fc.assert(
			fc.property(
				fc
					.stringMatching(/^[a-z0-9 ,']{0,24}$/)
					.filter((inner) => !/(pro|retro)spective/.test(inner)),
				(inner) => {
					expect(
						findSettingsLine([
							`work: software · twin-doc: <${inner}> · prospective`,
						]),
					).toBeNull();
				},
			),
		);
	});

	it.skip('a work value wrapped in <…> is never recognized', () => {
		fc.assert(
			fc.property(
				fc
					.stringMatching(/^[a-z0-9 ,']{0,24}$/)
					.filter((inner) => !/(pro|retro)spective/.test(inner)),
				(inner) => {
					expect(
						findSettingsLine([
							`work: <${inner}> · twin-doc: none · prospective`,
						]),
					).toBeNull();
				},
			),
		);
	});
});
