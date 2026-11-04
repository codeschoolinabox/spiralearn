import { describe, expect, it } from 'vitest';
import readContextSize from '../read-context-size.mjs';

const MEASURED_QUALIFYING = String.raw`{"parentUuid": "ab941ef3-c8ab-4132-bfea-0027629157e7", "isSidechain": false, "message": {"model": "claude-opus-5-5", "id": "msg_011CgKnNofe6sZfvZeP1ya5W", "type": "message", "role": "assistant", "content": "<redacted>", "container": null, "stop_reason": "tool_use", "stop_sequence": null, "stop_details": null, "usage": {"input_tokens": 2, "cache_creation_input_tokens": 49009, "cache_read_input_tokens": 25276, "output_tokens": 415, "output_tokens_details": {"thinking_tokens": 106}, "server_tool_use": {"web_search_requests": 0, "web_fetch_requests": 0}, "service_tier": "standard", "cache_creation": {"ephemeral_1h_input_tokens": 49009, "ephemeral_5m_input_tokens": 0}, "inference_geo": "global", "iterations": [{"input_tokens": 2, "output_tokens": 415, "cache_read_input_tokens": 25276, "cache_creation_input_tokens": 49009, "cache_creation": {"ephemeral_5m_input_tokens": 0, "ephemeral_1h_input_tokens": 49009}, "type": "message"}], "speed": "standard", "fallback_credit": null}, "input_transformations": [], "diagnostics": null, "context_management": null}, "thinkingDurationMs": 1340, "thinkingDisplay": "updates", "serverClassifierRequest": "324c115a-2c87-4259-85a3-7883ae559d16", "apiBlockIndex": 0, "requestId": "req_011CgKnNoPG5H5k6kfFB8CoM", "requestRef": "e952d6ba-f2ec-46f7-8424-4bf6e171df72", "requestedModel": "claude-opus-5-5", "type": "assistant", "uuid": "a2ac1cd2-53ec-4b5e-9129-17f8ec06941b", "timestamp": "2026-10-23T20:15:39.763Z", "advisorModel": "claude-opus-5-5", "effort": "high", "perTurnEffort": "high", "userType": "external", "entrypoint": "claude-vscode", "cwd": "<cwd>", "sessionId": "0463b267-b00a-431a-bb63-48165ee9e2f6", "version": "2.1.309", "gitBranch": "governance-restructure", "slug": "pasted-content-id-53c5-write-the-zippy-pony"}`;

const MEASURED_QUALIFYING_SIZE = 2 + 25_276 + 49_009;

const MEASURED_COMPACT_FORM = String.raw`{"parentUuid":"624805d5-e413-4bfa-8879-a1248bc26176","isSidechain":false,"message":{"model":"claude-opus-5-5","id":"msg_011CgiBYpyJvGtdsw2B9b5m4","type":"message","role":"assistant","content":"<redacted>","container":null,"stop_reason":"tool_use","stop_sequence":null,"stop_details":null,"usage":{"input_tokens":2,"cache_creation_input_tokens":3083,"cache_read_input_tokens":328034,"output_tokens":1316,"output_tokens_details":{"thinking_tokens":0},"server_tool_use":{"web_search_requests":0,"web_fetch_requests":0},"service_tier":"standard","cache_creation":{"ephemeral_1h_input_tokens":3083,"ephemeral_5m_input_tokens":0},"inference_geo":"global","iterations":[],"speed":"standard","fallback_credit":null},"input_transformations":[],"diagnostics":null,"context_management":null},"serverClassifierRequest":"e14f9938-f398-40c5-9e42-18d26134b347","apiBlockIndex":0,"requestId":"req_011CgiBYpYWsKDTRj53mipH2","requestRef":"d04d69f1-08b1-47ae-8b9c-2c00cc06dd03","requestedModel":"claude-opus-5-5","type":"assistant","uuid":"f65e1cf6-5e1c-45b8-a55a-c2aca7aefb36","timestamp":"2026-11-04T16:12:35.623Z","effort":"high","perTurnEffort":"high","userType":"external","entrypoint":"claude-vscode","cwd":"<cwd>","sessionId":"cb97d546-9977-4827-b0b7-a9be09bddf22","version":"2.1.314","gitBranch":"governance-restructure","slug":"follow-the-handoff-prompt-indexed-zephyr"}`;

const MEASURED_COMPACT_FORM_SIZE = 2 + 328_034 + 3083;

const MEASURED_SYNTHETIC = String.raw`{"parentUuid": "2428f934-3371-4e6c-b056-dc67db8e8464", "isSidechain": false, "type": "assistant", "uuid": "8887fa7e-1c07-4685-9b96-a768346ed855", "timestamp": "2026-10-26T17:08:30.986Z", "message": {"diagnostics": null, "id": "6af5d744-29e9-477d-8924-f2f90103e902", "container": null, "model": "<synthetic>", "role": "assistant", "stop_details": null, "stop_reason": "stop_sequence", "stop_sequence": "", "type": "message", "usage": {"output_tokens_details": null, "input_tokens": 0, "output_tokens": 0, "cache_creation_input_tokens": 0, "cache_read_input_tokens": 0, "server_tool_use": {"web_search_requests": 0, "web_fetch_requests": 0}, "service_tier": null, "cache_creation": {"ephemeral_1h_input_tokens": 0, "ephemeral_5m_input_tokens": 0}, "inference_geo": null, "iterations": null, "speed": null, "fallback_credit": null}, "content": "<redacted>", "context_management": null}, "requestId": "req_011CgRDXynHFE3HbJmCPXU8Q", "apiError": "usage_limit_reached", "apiErrorParams": {"rate_limit_info": {"status": "rejected", "resetsAt": 1793044800, "rateLimitType": "seven_day", "overageStatus": "rejected", "overageDisabledReason": "org_level_disabled", "isUsingOverage": false}}, "quotaLimits": {"status": "rejected", "resetsAt": 1793044800, "unifiedRateLimitFallbackAvailable": false, "rateLimitType": "seven_day", "overageStatus": "rejected", "overageDisabledReason": "org_level_disabled", "upgradePaths": ["upgrade_plan", "overage"], "isUsingOverage": false}, "error": "rate_limit", "isApiErrorMessage": true, "apiErrorStatus": 429, "perTurnEffort": "medium", "userType": "external", "entrypoint": "claude-vscode", "cwd": "<cwd>", "sessionId": "0463b267-b00a-431a-bb63-48165ee9e2f6", "version": "2.1.309", "gitBranch": "governance-restructure", "slug": "pasted-content-id-53c5-write-the-zippy-pony"}`;

const MEASURED_COMPACT_BOUNDARY = String.raw`{"parentUuid": null, "logicalParentUuid": "7ad62254-2605-4d3c-bb18-57c860b71898", "isSidechain": false, "type": "system", "subtype": "compact_boundary", "content": "<redacted>", "level": "info", "compactMetadata": {"trigger": "auto", "preTokens": 423069, "postTokens": 18607, "precomputed": true}, "uuid": "05686208-3468-4567-a3cf-f8fa832446b2", "timestamp": "2026-10-24T05:50:24.980Z", "userType": "external", "entrypoint": "claude-vscode", "cwd": "<cwd>", "sessionId": "0463b267-b00a-431a-bb63-48165ee9e2f6", "version": "2.1.309", "gitBranch": "governance-restructure", "slug": "pasted-content-id-53c5-write-the-zippy-pony"}`;

const MEASURED_HOOK_SUCCESS = String.raw`{"parentUuid": "44c5eefc-703a-49c8-b6ea-d2c1dbb39c69", "isSidechain": false, "attachment": {"type": "hook_success", "hookName": "UserPromptSubmit", "toolUseID": "21c10c04-40f8-4d68-b22f-4f2d422f9bcc", "hookEvent": "UserPromptSubmit", "content": "<redacted>", "stdout": "<redacted>", "stderr": "", "exitCode": 0, "command": "<redacted>", "durationMs": 5}, "type": "attachment", "uuid": "2d46b12f-5f56-4e0c-a024-3ac4ae3fb806", "timestamp": "2026-11-03T23:32:47.590Z", "rendered": [{"content": "<system-reminder>\nUserPromptSubmit hook success: S10I-PROBE-UPS-MARKER\n</system-reminder>"}], "renderedRole": "system", "userType": "external", "entrypoint": "claude-vscode", "cwd": "<cwd>", "sessionId": "a6f78d1f-3338-4e95-a5d5-454b7f5e63b8", "version": "2.1.314", "gitBranch": "governance-restructure", "slug": "run-s10i-from-the-dazzling-beacon"}`;

const EARLIER = qualifying({ input: 1, read: 2, creation: 3 });
const EARLIER_SIZE = 6;

function qualifying({
	input,
	read,
	creation,
}: {
	input: unknown;
	read: unknown;
	creation: unknown;
}): string {
	return JSON.stringify({
		type: 'assistant',
		isSidechain: false,
		message: {
			model: 'claude-opus-5-5',
			usage: {
				input_tokens: input,
				cache_read_input_tokens: read,
				cache_creation_input_tokens: creation,
			},
		},
	});
}

function withField(
	line: string,
	edit: (value: Record<string, any>) => void,
): string {
	const value = JSON.parse(line);
	edit(value);
	return JSON.stringify(value);
}

function tail(lines: string[], fromStart = true) {
	return { text: lines.map((line) => `${line}\n`).join(''), fromStart };
}

describe.skip('readContextSize', () => {
	describe('zero', () => {
		it('an empty tail → null', () => {
			expect(readContextSize({ text: '', fromStart: true })).toBeNull();
		});

		it('a tail of newlines only → null', () => {
			expect(readContextSize({ text: '\n\n', fromStart: true })).toBeNull();
		});

		it('an empty tail that does not start the file → null', () => {
			expect(readContextSize({ text: '', fromStart: false })).toBeNull();
		});

		it('a qualifying line whose counts are all zero → 0', () => {
			expect(
				readContextSize(tail([qualifying({ input: 0, read: 0, creation: 0 })])),
			).toBe(0);
		});
	});

	describe('one', () => {
		it('a measured qualifying line → its three input counts summed', () => {
			expect(readContextSize(tail([MEASURED_QUALIFYING]))).toBe(
				MEASURED_QUALIFYING_SIZE,
			);
		});

		it('a measured line in the harness’s compact form → its sum', () => {
			expect(readContextSize(tail([MEASURED_COMPACT_FORM]))).toBe(
				MEASURED_COMPACT_FORM_SIZE,
			);
		});

		it('a built qualifying line → input + cache read + cache creation', () => {
			expect(
				readContextSize(
					tail([qualifying({ input: 7, read: 300, creation: 40 })]),
				),
			).toBe(347);
		});

		it('a whole last line with no newline after it → its sum', () => {
			expect(readContextSize({ text: EARLIER, fromStart: true })).toBe(
				EARLIER_SIZE,
			);
		});
	});

	describe('many', () => {
		it('two qualifying lines, the larger first → the last one’s sum', () => {
			expect(
				readContextSize(
					tail([qualifying({ input: 900_000, read: 0, creation: 0 }), EARLIER]),
				),
			).toBe(EARLIER_SIZE);
		});

		it('two qualifying lines, the smaller first → the last one’s sum', () => {
			expect(
				readContextSize(
					tail([EARLIER, qualifying({ input: 10, read: 20, creation: 30 })]),
				),
			).toBe(60);
		});

		it('a <synthetic> line after a qualifying one → the qualifying one’s sum', () => {
			expect(readContextSize(tail([EARLIER, MEASURED_SYNTHETIC]))).toBe(
				EARLIER_SIZE,
			);
		});

		it('a hook attachment after a qualifying line → the qualifying one’s sum', () => {
			expect(readContextSize(tail([EARLIER, MEASURED_HOOK_SUCCESS]))).toBe(
				EARLIER_SIZE,
			);
		});

		it('a compact boundary after the last qualifying line → null', () => {
			expect(
				readContextSize(tail([MEASURED_QUALIFYING, MEASURED_COMPACT_BOUNDARY])),
			).toBeNull();
		});

		it('a reply after the compact boundary → the reply’s sum', () => {
			expect(
				readContextSize(
					tail([
						MEASURED_QUALIFYING,
						MEASURED_COMPACT_BOUNDARY,
						MEASURED_COMPACT_FORM,
					]),
				),
			).toBe(MEASURED_COMPACT_FORM_SIZE);
		});

		it('a boundary, then other lines, no reply yet → null', () => {
			expect(
				readContextSize(
					tail([
						MEASURED_QUALIFYING,
						MEASURED_COMPACT_BOUNDARY,
						MEASURED_HOOK_SUCCESS,
						MEASURED_SYNTHETIC,
					]),
				),
			).toBeNull();
		});

		it('the four measured shapes in transcript order → null', () => {
			expect(
				readContextSize(
					tail([
						MEASURED_QUALIFYING,
						MEASURED_SYNTHETIC,
						MEASURED_COMPACT_BOUNDARY,
						MEASURED_HOOK_SUCCESS,
					]),
				),
			).toBeNull();
		});
	});

	describe('boundaries — a tail that does not start the file', () => {
		it('its first line qualifying and alone → null, the line dropped unread', () => {
			expect(readContextSize(tail([EARLIER], false))).toBeNull();
		});

		it('the same text starting the file → that line’s sum', () => {
			expect(readContextSize(tail([EARLIER], true))).toBe(EARLIER_SIZE);
		});

		it('a dropped first line, then a qualifying line → the second one’s sum', () => {
			expect(
				readContextSize(
					tail(
						[qualifying({ input: 900_000, read: 0, creation: 0 }), EARLIER],
						false,
					),
				),
			).toBe(EARLIER_SIZE);
		});

		it('a dropped first line that is a compact boundary, then a reply → the reply’s sum', () => {
			expect(
				readContextSize(tail([MEASURED_COMPACT_BOUNDARY, EARLIER], false)),
			).toBe(EARLIER_SIZE);
		});
	});

	describe('boundaries — cut lines and counts', () => {
		it('a cut last line after a qualifying one → the qualifying one’s sum', () => {
			const cut = qualifying({ input: 600_000, read: 0, creation: 0 }).slice(
				0,
				-5,
			);
			expect(
				readContextSize({ text: `${EARLIER}\n${cut}`, fromStart: true }),
			).toBe(EARLIER_SIZE);
		});

		it('a count at Number.MAX_SAFE_INTEGER, the others zero → that count', () => {
			expect(
				readContextSize(
					tail([
						qualifying({
							input: Number.MAX_SAFE_INTEGER,
							read: 0,
							creation: 0,
						}),
					]),
				),
			).toBe(Number.MAX_SAFE_INTEGER);
		});

		it('safe counts whose sum passes Number.MAX_SAFE_INTEGER → the line does not qualify', () => {
			expect(
				readContextSize(
					tail([
						EARLIER,
						qualifying({
							input: Number.MAX_SAFE_INTEGER,
							read: 1,
							creation: 0,
						}),
					]),
				),
			).toBe(EARLIER_SIZE);
		});

		it('a line ended by a carriage return before its newline → its sum', () => {
			expect(readContextSize({ text: `${EARLIER}\r\n`, fromStart: true })).toBe(
				EARLIER_SIZE,
			);
		});
	});

	describe('interfaces — each count must be a non-negative safe integer', () => {
		const counts = ['input', 'read', 'creation'] as const;
		const bad: [string, unknown][] = [
			['missing', undefined],
			['negative', -1],
			['fractional', 1.5],
			['past the safe integers', 2 ** 53],
			['written 1e21', 1e21],
			['a numeric string', '5'],
			['null', null],
			['a boolean', true],
		];

		it.each(
			counts.flatMap((count) =>
				bad.map(([kind, value]) => [count, kind, value] as const),
			),
		)(
			'a later line whose %s count is %s → the earlier line’s sum',
			(count, _kind, value) => {
				const counted = {
					input: 600_000,
					read: 1,
					creation: 1,
					[count]: value,
				};
				expect(readContextSize(tail([EARLIER, qualifying(counted)]))).toBe(
					EARLIER_SIZE,
				);
			},
		);
	});

	describe('interfaces — the qualifying line’s other conditions', () => {
		const LATER = qualifying({ input: 10, read: 20, creation: 30 });
		const LATER_SIZE = 60;

		it.each([
			['its type is user', (v: Record<string, any>) => (v.type = 'user')],
			['it has no type', (v: Record<string, any>) => delete v.type],
			[
				'its message is a string',
				(v: Record<string, any>) => (v.message = 'm'),
			],
			['its message is null', (v: Record<string, any>) => (v.message = null)],
			[
				'its message is an array',
				(v: Record<string, any>) => (v.message = [v.message]),
			],
			[
				'its model is <synthetic>',
				(v: Record<string, any>) => (v.message.model = '<synthetic>'),
			],
			['it has no model', (v: Record<string, any>) => delete v.message.model],
			[
				'its model is a number',
				(v: Record<string, any>) => (v.message.model = 42),
			],
			[
				'it is marked an API error',
				(v: Record<string, any>) => (v.isApiErrorMessage = true),
			],
			[
				'it is marked a sidechain',
				(v: Record<string, any>) => (v.isSidechain = true),
			],
			['it has no usage', (v: Record<string, any>) => delete v.message.usage],
			[
				'its usage is an array',
				(v: Record<string, any>) => (v.message.usage = [v.message.usage]),
			],
			[
				'its usage is null',
				(v: Record<string, any>) => (v.message.usage = null),
			],
		])('a later line where %s → the earlier line’s sum', (_condition, edit) => {
			expect(readContextSize(tail([EARLIER, withField(LATER, edit)]))).toBe(
				EARLIER_SIZE,
			);
		});

		it.each([
			[
				'its model is claude-sonnet-5-5',
				(v: Record<string, any>) => (v.message.model = 'claude-sonnet-5-5'),
			],
			[
				'its model is the empty string',
				(v: Record<string, any>) => (v.message.model = ''),
			],
			[
				'isApiErrorMessage is false',
				(v: Record<string, any>) => (v.isApiErrorMessage = false),
			],
			[
				'isApiErrorMessage is the string "true"',
				(v: Record<string, any>) => (v.isApiErrorMessage = 'true'),
			],
			[
				'isSidechain is absent',
				(v: Record<string, any>) => delete v.isSidechain,
			],
			[
				'isSidechain is the string "true"',
				(v: Record<string, any>) => (v.isSidechain = 'true'),
			],
			[
				'usage.iterations differs from the top level',
				(v: Record<string, any>) =>
					(v.message.usage.iterations = [
						{
							input_tokens: 900_000,
							cache_read_input_tokens: 0,
							cache_creation_input_tokens: 0,
						},
					]),
			],
			[
				'usage.iterations holds two entries',
				(v: Record<string, any>) => (v.message.usage.iterations = [{}, {}]),
			],
		])(
			'a later line where %s → still qualifies, its own sum',
			(_condition, edit) => {
				expect(readContextSize(tail([EARLIER, withField(LATER, edit)]))).toBe(
					LATER_SIZE,
				);
			},
		);
	});

	describe('interfaces — which lines are compact boundaries', () => {
		it.each([
			'api_error',
			'stop_hook_summary',
			'local_command',
			'informational',
		])(
			'a system line of subtype %s after a qualifying line → not a boundary, the qualifying one’s sum',
			(subtype) => {
				expect(
					readContextSize(
						tail([EARLIER, JSON.stringify({ type: 'system', subtype })]),
					),
				).toBe(EARLIER_SIZE);
			},
		);

		it('a system line with no subtype → not a boundary', () => {
			expect(
				readContextSize(tail([EARLIER, JSON.stringify({ type: 'system' })])),
			).toBe(EARLIER_SIZE);
		});

		it('a compact_boundary subtype on a line whose type is not system → not a boundary', () => {
			expect(
				readContextSize(
					tail([
						EARLIER,
						JSON.stringify({ type: 'user', subtype: 'compact_boundary' }),
					]),
				),
			).toBe(EARLIER_SIZE);
		});

		it.each([
			'user',
			'attachment',
			'mode',
			'queue-operation',
			'last-prompt',
			'ai-title',
			'atis-latch',
			'cost-state',
			'tools-used',
		])(
			'a line of type %s after a qualifying line → the qualifying one’s sum',
			(type) => {
				expect(readContextSize(tail([EARLIER, JSON.stringify({ type })]))).toBe(
					EARLIER_SIZE,
				);
			},
		);
	});

	describe('exceptions — lines that are not plain objects', () => {
		it.each([
			['text that is not JSON', 'not json'],
			['a JSON array', '[1,2]'],
			['a JSON string', '"assistant"'],
			['a JSON number', '600000'],
			['JSON null', 'null'],
			['a JSON boolean', 'true'],
		])('%s after a qualifying line → skipped', (_kind, line) => {
			expect(readContextSize(tail([EARLIER, line]))).toBe(EARLIER_SIZE);
		});
	});

	describe('simple scenarios — untrusted text', () => {
		it('a user line holding an escaped qualifying line in its text → skipped', () => {
			const fake = qualifying({ input: 600_000, read: 0, creation: 0 });
			expect(
				readContextSize(
					tail([
						EARLIER,
						JSON.stringify({ type: 'user', message: { content: fake } }),
					]),
				),
			).toBe(EARLIER_SIZE);
		});

		it('text that is not JSON but holds the substrings of a qualifying line → skipped', () => {
			expect(
				readContextSize(
					tail([
						EARLIER,
						'noise "type":"assistant" "model":"m" "input_tokens":600000 "cache_read_input_tokens":0 "cache_creation_input_tokens":0',
					]),
				),
			).toBe(EARLIER_SIZE);
		});

		it('a qualifying-shaped object nested inside another line → skipped', () => {
			const nested = JSON.parse(
				qualifying({ input: 600_000, read: 0, creation: 0 }),
			);
			expect(
				readContextSize(
					tail([
						EARLIER,
						JSON.stringify({ type: 'attachment', attachment: nested }),
					]),
				),
			).toBe(EARLIER_SIZE);
		});

		it('a __proto__ key holding a qualifying shape → skipped', () => {
			const shape = qualifying({ input: 600_000, read: 0, creation: 0 });
			expect(readContextSize(tail([EARLIER, `{"__proto__":${shape}}`]))).toBe(
				EARLIER_SIZE,
			);
		});

		it('a qualifying line holding a raw line separator in a string → still one line, its sum', () => {
			const line = withField(
				qualifying({ input: 10, read: 20, creation: 30 }),
				(v) => (v.message.content = `a${String.fromCodePoint(0x2028)}b`),
			);
			expect(readContextSize(tail([EARLIER, line]))).toBe(60);
		});

		it('a qualifying line holding a raw carriage return in a string → does not parse, skipped', () => {
			const line = qualifying({ input: 10, read: 20, creation: 30 }).replace(
				'"type":"assistant"',
				`"note":"a${String.fromCodePoint(0x0d)}b","type":"assistant"`,
			);
			expect(readContextSize(tail([EARLIER, line]))).toBe(EARLIER_SIZE);
		});
	});
});
