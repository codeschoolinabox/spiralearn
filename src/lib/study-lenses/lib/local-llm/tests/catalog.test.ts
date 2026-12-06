import { prebuiltAppConfig } from '@mlc-ai/web-llm';
import { describe, expect, it } from 'vitest';

import DEFAULT_CATALOG from '../catalog.js';
import type { ModelCatalogEntry, RuntimeLoad, SizeClass } from '../types.js';

type WebllmLoad = Extract<RuntimeLoad, { runtime: 'webllm' }>;
type WebllmMember = ModelCatalogEntry['runtimes'][number] & {
	readonly load: WebllmLoad;
};

const prebuilt = (modelId: string) =>
	prebuiltAppConfig.model_list.find((record) => record.model_id === modelId);

// Each webllm runtime member, paired with its entry id, for per-load validation.
const webllmMembers: readonly [string, WebllmMember][] =
	DEFAULT_CATALOG.flatMap((entry) =>
		entry.runtimes
			.filter(
				(member): member is WebllmMember => member.load.runtime === 'webllm',
			)
			.map((member) => [entry.id, member] as [string, WebllmMember]),
	);

const entriesById: readonly [string, ModelCatalogEntry][] = DEFAULT_CATALOG.map(
	(entry) => [entry.id, entry] as [string, ModelCatalogEntry],
);

// The rows kept from the earlier ladder, checked live.
const KEPT_IDS = [
	'Qwen2.5-Coder-0.5B-Instruct-q4f16_1-MLC',
	'Qwen2.5-Coder-1.5B-Instruct-q4f16_1-MLC',
	'SmolLM2-360M-Instruct-q4f16_1-MLC',
	'Qwen3-4B-q4f16_1-MLC',
	'Phi-4-mini-instruct-q4f16_1-MLC',
	'gemma-2-2b-it-q4f16_1-MLC',
] as const;

const KEPT_LICENSES: readonly [string, string][] = [
	['Qwen2.5-Coder-0.5B-Instruct-q4f16_1-MLC', 'Apache-2.0'],
	['Qwen2.5-Coder-1.5B-Instruct-q4f16_1-MLC', 'Apache-2.0'],
	['SmolLM2-360M-Instruct-q4f16_1-MLC', 'Apache-2.0'],
	['Qwen3-4B-q4f16_1-MLC', 'Apache-2.0'],
	['Phi-4-mini-instruct-q4f16_1-MLC', 'MIT'],
	['gemma-2-2b-it-q4f16_1-MLC', 'Gemma'],
];

const KEPT_SIZE_CLASSES: readonly [string, SizeClass][] = [
	['Qwen2.5-Coder-0.5B-Instruct-q4f16_1-MLC', 'tiny'],
	['Qwen2.5-Coder-1.5B-Instruct-q4f16_1-MLC', 'small'],
	['SmolLM2-360M-Instruct-q4f16_1-MLC', 'tiny'],
	['Qwen3-4B-q4f16_1-MLC', 'mid'],
	['Phi-4-mini-instruct-q4f16_1-MLC', 'mid'],
	['gemma-2-2b-it-q4f16_1-MLC', 'small'],
];

// The rows the refresh adds.
const QWEN35_IDS = [
	'Qwen3.5-0.8B-q4f16_1-MLC',
	'Qwen3.5-2B-q4f16_1-MLC',
	'Qwen3.5-4B-q4f16_1-MLC',
] as const;

const QWEN35_SIZE_CLASSES: readonly [string, SizeClass][] = [
	['Qwen3.5-0.8B-q4f16_1-MLC', 'tiny'],
	['Qwen3.5-2B-q4f16_1-MLC', 'small'],
	['Qwen3.5-4B-q4f16_1-MLC', 'mid'],
];

const QWEN35_PARAMS: readonly [string, string][] = [
	['Qwen3.5-0.8B-q4f16_1-MLC', '0.8B'],
	['Qwen3.5-2B-q4f16_1-MLC', '2B'],
	['Qwen3.5-4B-q4f16_1-MLC', '4B'],
];

// The kept rows whose size the `@file` "The rows, exactly" sentence states.
const KEPT_STATED_PARAMS: readonly [string, string][] = [
	['Qwen2.5-Coder-0.5B-Instruct-q4f16_1-MLC', '0.5B'],
	['Qwen2.5-Coder-1.5B-Instruct-q4f16_1-MLC', '1.5B'],
	['SmolLM2-360M-Instruct-q4f16_1-MLC', '360M'],
	['Qwen3-4B-q4f16_1-MLC', '4B'],
	['gemma-2-2b-it-q4f16_1-MLC', '2B'],
];

const REMOVED_ID = 'Qwen2.5-Coder-7B-Instruct-q4f16_1-MLC';

// The VRAM budget's top: half of the 8 GB device-memory cap (feasibility.ts).
const MAX_BUDGET_MB = 4096;

// A BCP 47 tag as the catalog writes it: a 2-3 letter primary subtag, then
// optional subtags (`en`, `zh`, `pt-BR`, `zh-Hant`).
const BCP47 = /^[a-z]{2,3}(-[A-Za-z0-9]{2,8})*$/;

const entriesWithHls = DEFAULT_CATALOG.filter(
	(entry) => entry.hls !== undefined,
).map((entry) => [entry.id, entry] as [string, ModelCatalogEntry]);

// What each model card names, read from the card itself, in the card's order.
// Every other card gives only a count ("201 languages and dialects", "100+
// languages") or names none, so those rows carry no `hls`.
const EXPECTED_HLS: readonly [string, readonly string[], string][] = [
	[
		'Phi-4-mini-instruct-q4f16_1-MLC',
		[
			'ar',
			'zh',
			'cs',
			'da',
			'nl',
			'en',
			'fi',
			'fr',
			'de',
			'he',
			'hu',
			'it',
			'ja',
			'ko',
			'no',
			'pl',
			'pt',
			'ru',
			'es',
			'sv',
			'th',
			'tr',
			'uk',
		],
		'https://huggingface.co/microsoft/Phi-4-mini-instruct',
	],
	[
		'gemma-2-2b-it-q4f16_1-MLC',
		['en'],
		'https://huggingface.co/google/gemma-2-2b-it',
	],
];

const ROWS_WITHOUT_HLS = DEFAULT_CATALOG.filter(
	(entry) => !EXPECTED_HLS.some(([id]) => id === entry.id),
).map((entry) => [entry.id, entry] as [string, ModelCatalogEntry]);

describe('DEFAULT_CATALOG', () => {
	describe('seeds the verified browser ladder', () => {
		it.each(KEPT_IDS)('contains an entry with id %s', (id) => {
			expect(DEFAULT_CATALOG.some((entry) => entry.id === id)).toBe(true);
		});

		it.each(KEPT_LICENSES)('%s license is %s', (id, license) => {
			expect(DEFAULT_CATALOG.find((entry) => entry.id === id)?.license).toBe(
				license,
			);
		});

		it.each(KEPT_SIZE_CLASSES)('%s sizeClass is %s', (id, sizeClass) => {
			expect(DEFAULT_CATALOG.find((entry) => entry.id === id)?.sizeClass).toBe(
				sizeClass,
			);
		});
	});

	describe('the refreshed ladder: the 7B row out, Qwen3.5 in', () => {
		it.each(QWEN35_PARAMS)('%s params is %s', (id, params) => {
			expect(DEFAULT_CATALOG.find((entry) => entry.id === id)?.params).toBe(
				params,
			);
		});

		it.each(KEPT_STATED_PARAMS)('%s params is %s', (id, params) => {
			expect(DEFAULT_CATALOG.find((entry) => entry.id === id)?.params).toBe(
				params,
			);
		});

		it('code-specializes exactly the two Qwen2.5-Coder rows', () => {
			expect(
				new Set(
					DEFAULT_CATALOG.filter((entry) => entry.codeSpecialized).map(
						(entry) => entry.id,
					),
				),
			).toEqual(
				new Set([
					'Qwen2.5-Coder-0.5B-Instruct-q4f16_1-MLC',
					'Qwen2.5-Coder-1.5B-Instruct-q4f16_1-MLC',
				]),
			);
		});

		it.each(QWEN35_IDS)('contains an entry with id %s', (id) => {
			expect(DEFAULT_CATALOG.some((entry) => entry.id === id)).toBe(true);
		});

		it('no longer carries the 7B row', () => {
			expect(DEFAULT_CATALOG.some((entry) => entry.id === REMOVED_ID)).toBe(
				false,
			);
		});

		it('contains exactly the kept rows and the Qwen3.5 rows', () => {
			expect(DEFAULT_CATALOG.length).toBe(KEPT_IDS.length + QWEN35_IDS.length);
		});

		it.each(QWEN35_IDS)('%s license is Apache-2.0', (id) => {
			expect(DEFAULT_CATALOG.find((entry) => entry.id === id)?.license).toBe(
				'Apache-2.0',
			);
		});

		it.each(QWEN35_SIZE_CLASSES)('%s sizeClass is %s', (id, sizeClass) => {
			expect(DEFAULT_CATALOG.find((entry) => entry.id === id)?.sizeClass).toBe(
				sizeClass,
			);
		});

		it.each(QWEN35_IDS)('%s is not code-specialized', (id) => {
			expect(
				DEFAULT_CATALOG.find((entry) => entry.id === id)?.codeSpecialized,
			).toBe(false);
		});

		it.each(webllmMembers)(
			'%s fits the largest VRAM budget a device can report',
			(_id, member) => {
				expect(member.load.vramRequiredMB ?? 0).toBeLessThanOrEqual(
					MAX_BUDGET_MB,
				);
			},
		);
	});

	describe('every webllm load is real (validated against prebuiltAppConfig)', () => {
		it.each(webllmMembers)(
			'%s modelId is in the prebuilt list',
			(_id, member) => {
				expect(prebuilt(member.load.modelId)).toBeDefined();
			},
		);

		it.each(webllmMembers)(
			'%s vramRequiredMB matches prebuilt',
			(_id, member) => {
				expect(member.load.vramRequiredMB).toBe(
					prebuilt(member.load.modelId)?.vram_required_MB,
				);
			},
		);

		it.each(webllmMembers)(
			'%s contextWindowSize matches prebuilt',
			(_id, member) => {
				expect(member.load.contextWindowSize).toBe(
					prebuilt(member.load.modelId)?.overrides?.context_window_size,
				);
			},
		);

		it.each(webllmMembers)(
			'%s lowResourceRequired matches prebuilt',
			(_id, member) => {
				expect(member.load.lowResourceRequired).toBe(
					prebuilt(member.load.modelId)?.low_resource_required,
				);
			},
		);

		it.each(webllmMembers)(
			'%s requiredFeatures matches prebuilt (catches omission)',
			(_id, member) => {
				expect(member.load.requiredFeatures ?? []).toEqual(
					prebuilt(member.load.modelId)?.required_features ?? [],
				);
			},
		);
	});

	describe('structural interfaces', () => {
		it('all ids are unique', () => {
			expect(new Set(DEFAULT_CATALOG.map((entry) => entry.id)).size).toBe(
				DEFAULT_CATALOG.length,
			);
		});

		it.each(entriesById)('%s has at least one webllm runtime', (_id, entry) => {
			expect(
				entry.runtimes.some((member) => member.load.runtime === 'webllm'),
			).toBe(true);
		});

		it.each(webllmMembers)(
			'%s fetchUrl contains its modelId',
			(_id, member) => {
				expect(member.fetchUrl.includes(member.load.modelId)).toBe(true);
			},
		);

		it.each(webllmMembers)('%s quant is q4f16_1', (_id, member) => {
			expect(member.load.quant).toBe('q4f16_1');
		});
	});

	describe('human languages (hls)', () => {
		it.each(EXPECTED_HLS)(
			'%s names the languages its card names',
			(id, hls) => {
				expect(DEFAULT_CATALOG.find((entry) => entry.id === id)?.hls).toEqual(
					hls,
				);
			},
		);

		it.each(EXPECTED_HLS)('%s cites its card in sources', (id, _hls, card) => {
			expect(
				DEFAULT_CATALOG.find((entry) => entry.id === id)?.sources,
			).toContain(card);
		});

		it.each(ROWS_WITHOUT_HLS)('%s carries no hls', (_id, entry) => {
			expect(entry.hls).toBeUndefined();
		});

		it.each(entriesWithHls)('%s names at least one language', (_id, entry) => {
			expect(entry.hls?.length ?? 0).toBeGreaterThan(0);
		});

		it.each(entriesWithHls)(
			'%s writes each language as a BCP 47 tag',
			(_id, entry) => {
				expect((entry.hls ?? []).filter((tag) => !BCP47.test(tag))).toEqual([]);
			},
		);

		it.each(entriesWithHls)('%s names each language once', (_id, entry) => {
			expect(new Set(entry.hls).size).toBe(entry.hls?.length);
		});

		it.each(entriesWithHls)(
			'%s cites its model card in sources',
			(_id, entry) => {
				expect(
					(entry.sources ?? []).some((source) =>
						source.startsWith('https://huggingface.co/'),
					),
				).toBe(true);
			},
		);
	});

	describe('shape', () => {
		it('is deep-frozen', () => {
			expect(Object.isFrozen(DEFAULT_CATALOG)).toBe(true);
		});
	});
});
