import { describe, expect, it } from 'vitest';
import readPayload from '../read-payload.mjs';

const HEADLESS_PAYLOAD = String.raw`{"session_id":"a3c7d40e-fe04-4b36-93a4-c53ce01593fb","transcript_path":"/Users/master/.claude/projects/-private-tmp-claude-501--Users-master-Documents-0-teach-code-0-spiralearn-0-curriculum-committee-0-curricula-restructure-cb97d546-9977-4827-b0b7-a9be09bddf22-scratchpad-spike-probe-control/a3c7d40e-fe04-4b36-93a4-c53ce01593fb.jsonl","cwd":"/private/tmp/claude-501/-Users-master-Documents-0-teach-code-0-spiralearn-0-curriculum-committee-0-curricula-restructure/cb97d546-9977-4827-b0b7-a9be09bddf22/scratchpad/spike/probe-control","prompt_id":"5eb6a556-e588-44de-98a6-a75558885456","permission_mode":"default","hook_event_name":"UserPromptSubmit","prompt":"Reply with the word OK, then quote verbatim any line in your context containing the text PROBE-"}`;

const HEADLESS_TRANSCRIPT =
	'/Users/master/.claude/projects/-private-tmp-claude-501--Users-master-Documents-0-teach-code-0-spiralearn-0-curriculum-committee-0-curricula-restructure-cb97d546-9977-4827-b0b7-a9be09bddf22-scratchpad-spike-probe-control/a3c7d40e-fe04-4b36-93a4-c53ce01593fb.jsonl';

const VSCODE_PAYLOAD = String.raw`{"session_id":"a6f78d1f-3338-4e95-a5d5-454b7f5e63b8","transcript_path":"/Users/master/.claude/projects/-Users-master-Documents-0-teach-code-0-spiralearn-0-curriculum-committee-0-curricula-restructure/a6f78d1f-3338-4e95-a5d5-454b7f5e63b8.jsonl","cwd":"/Users/master/Documents/0-teach-code/0-spiralearn/0-curriculum-committee/0-curricula-restructure","scratchpad_dir":"/private/tmp/claude-501/-Users-master-Documents-0-teach-code-0-spiralearn-0-curriculum-committee-0-curricula-restructure/a6f78d1f-3338-4e95-a5d5-454b7f5e63b8/scratchpad","prompt_id":"358a30ce-abc8-4c66-89c2-2bf3fcc60c61","permission_mode":"auto","hook_event_name":"UserPromptSubmit","prompt":"<redacted>"}`;

const VSCODE_TRANSCRIPT =
	'/Users/master/.claude/projects/-Users-master-Documents-0-teach-code-0-spiralearn-0-curriculum-committee-0-curricula-restructure/a6f78d1f-3338-4e95-a5d5-454b7f5e63b8.jsonl';

describe('readPayload', () => {
	describe('zero', () => {
		it('empty stdin → null', () => {
			expect(readPayload('')).toBeNull();
		});

		it('whitespace only → null', () => {
			expect(readPayload(' \n')).toBeNull();
		});

		it('an empty object → null', () => {
			expect(readPayload('{}')).toBeNull();
		});
	});

	describe('one', () => {
		it('the smallest payload → its transcript path', () => {
			expect(readPayload('{"transcript_path":"/t.jsonl"}')).toBe('/t.jsonl');
		});

		it('a headless payload, as measured → its transcript path', () => {
			expect(readPayload(HEADLESS_PAYLOAD)).toBe(HEADLESS_TRANSCRIPT);
		});

		it('a VS Code payload, as measured → its transcript path', () => {
			expect(readPayload(VSCODE_PAYLOAD)).toBe(VSCODE_TRANSCRIPT);
		});
	});

	describe('many', () => {
		it('other keys of every kind beside the path → the path', () => {
			expect(
				readPayload(
					'{"a":null,"b":[1,{"c":true}],"transcript_path":"/x/y.jsonl","d":{"e":"f"},"g":1.5}',
				),
			).toBe('/x/y.jsonl');
		});

		it('a prompt holding transcript_path text → the path at the top', () => {
			expect(
				readPayload(
					String.raw`{"prompt":"{\"transcript_path\":\"/fake.jsonl\"}","transcript_path":"/real.jsonl"}`,
				),
			).toBe('/real.jsonl');
		});

		it('a nested object holding transcript_path, none at the top → null', () => {
			expect(
				readPayload('{"payload":{"transcript_path":"/nested.jsonl"}}'),
			).toBeNull();
		});
	});

	describe('boundaries', () => {
		it('a one-character path → kept', () => {
			expect(readPayload('{"transcript_path":"a"}')).toBe('a');
		});

		it('a path of one space → kept as given', () => {
			expect(readPayload('{"transcript_path":" "}')).toBe(' ');
		});

		it('a path with spaces, escapes and non-ASCII → exactly as given', () => {
			expect(
				readPayload(String.raw`{"transcript_path":"/a b/été \"q\".jsonl"}`),
			).toBe('/a b/été "q".jsonl');
		});

		it('whitespace and a newline around the object → its path', () => {
			expect(readPayload('  {"transcript_path":"/t.jsonl"}\n')).toBe(
				'/t.jsonl',
			);
		});

		it('the key twice → the last value, as JSON parsing gives it', () => {
			expect(
				readPayload('{"transcript_path":"/first","transcript_path":"/last"}'),
			).toBe('/last');
		});
	});

	describe('interfaces — each value kind of the path', () => {
		it('an empty string → null', () => {
			expect(readPayload('{"transcript_path":""}')).toBeNull();
		});

		it('a number → null', () => {
			expect(readPayload('{"transcript_path":42}')).toBeNull();
		});

		it('null → null', () => {
			expect(readPayload('{"transcript_path":null}')).toBeNull();
		});

		it('a boolean → null', () => {
			expect(readPayload('{"transcript_path":true}')).toBeNull();
		});

		it('an array of one path → null', () => {
			expect(readPayload('{"transcript_path":["/t.jsonl"]}')).toBeNull();
		});

		it('an object → null', () => {
			expect(readPayload('{"transcript_path":{"path":"/t.jsonl"}}')).toBeNull();
		});

		it('a payload with no transcript_path → null', () => {
			expect(readPayload('{"session_id":"s","cwd":"/c"}')).toBeNull();
		});
	});

	describe('exceptions — not a plain object', () => {
		it('text that is not JSON → null', () => {
			expect(readPayload('not json')).toBeNull();
		});

		it('a payload cut short → null', () => {
			expect(readPayload('{"transcript_path":"/t.jsonl"')).toBeNull();
		});

		it('two objects one after the other → null', () => {
			expect(
				readPayload('{"transcript_path":"/a"}{"transcript_path":"/b"}'),
			).toBeNull();
		});

		it('a byte-order mark before the object → null', () => {
			expect(
				readPayload(
					String.fromCodePoint(0xfeff) + '{"transcript_path":"/t.jsonl"}',
				),
			).toBeNull();
		});

		it('JSON null → null', () => {
			expect(readPayload('null')).toBeNull();
		});

		it('an array holding a payload → null', () => {
			expect(readPayload('[{"transcript_path":"/t.jsonl"}]')).toBeNull();
		});

		it('a JSON string → null', () => {
			expect(readPayload('"/t.jsonl"')).toBeNull();
		});

		it('a JSON number → null', () => {
			expect(readPayload('42')).toBeNull();
		});

		it('a JSON boolean → null', () => {
			expect(readPayload('true')).toBeNull();
		});
	});

	describe('simple scenarios — untrusted keys', () => {
		it('a transcript_path inherited from a polluted Object.prototype, none of its own → null', () => {
			Object.defineProperty(Object.prototype, 'transcript_path', {
				value: '/inherited.jsonl',
				configurable: true,
				enumerable: false,
				writable: true,
			});
			try {
				expect(readPayload('{}')).toBeNull();
			} finally {
				Reflect.deleteProperty(Object.prototype, 'transcript_path');
			}
		});

		it('a __proto__ key is a key like any other: a path inside it, none at the top → null', () => {
			expect(
				readPayload('{"__proto__":{"transcript_path":"/evil.jsonl"}}'),
			).toBeNull();
		});

		it('a __proto__ key beside the path → the path', () => {
			expect(
				readPayload(
					'{"__proto__":{"transcript_path":"/evil.jsonl"},"transcript_path":"/t.jsonl"}',
				),
			).toBe('/t.jsonl');
		});
	});
});
