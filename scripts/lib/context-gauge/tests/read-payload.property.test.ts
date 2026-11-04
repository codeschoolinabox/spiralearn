import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import readPayload from '../read-payload.mjs';

describe.skip('readPayload', () => {
	it('gives back any non-empty string path, whatever other keys the payload holds', () => {
		fc.assert(
			fc.property(
				fc.string({ unit: 'binary', minLength: 1 }),
				fc.dictionary(
					fc.string().filter((key) => key !== 'transcript_path'),
					fc.jsonValue(),
				),
				(path, others) => {
					expect(
						readPayload(JSON.stringify({ ...others, transcript_path: path })),
					).toBe(path);
				},
			),
		);
	});

	it('gives null for any JSON value that is not a plain object', () => {
		fc.assert(
			fc.property(
				fc
					.jsonValue()
					.filter(
						(value) =>
							value === null ||
							typeof value !== 'object' ||
							Array.isArray(value),
					),
				(value) => {
					expect(readPayload(JSON.stringify(value))).toBeNull();
				},
			),
		);
	});

	it('gives null for an object whose transcript_path is not a non-empty string', () => {
		fc.assert(
			fc.property(
				fc.oneof(
					fc.constant(''),
					fc.jsonValue().filter((value) => typeof value !== 'string'),
				),
				fc.dictionary(
					fc.string().filter((key) => key !== 'transcript_path'),
					fc.jsonValue(),
				),
				(path, others) => {
					expect(
						readPayload(JSON.stringify({ ...others, transcript_path: path })),
					).toBeNull();
				},
			),
		);
	});

	it('gives null for any text that does not parse as JSON', () => {
		fc.assert(
			fc.property(
				fc.string({ unit: 'binary' }).filter((text) => !parsesAsJson(text)),
				(text) => {
					expect(readPayload(text)).toBeNull();
				},
			),
		);
	});

	it('reads only the top level: a path nested one level down gives null', () => {
		fc.assert(
			fc.property(
				fc.string().filter((key) => key !== 'transcript_path'),
				fc.string({ unit: 'binary', minLength: 1 }),
				(key, path) => {
					expect(
						readPayload(JSON.stringify({ [key]: { transcript_path: path } })),
					).toBeNull();
				},
			),
		);
	});
});

function parsesAsJson(text: string): boolean {
	try {
		JSON.parse(text);
		return true;
	} catch {
		return false;
	}
}
