import { describe, expect, it } from 'vitest';

import type {
	LifecyclePhaseName,
	StageCause,
} from '../../../languages/js/embodiments/js/types.js';
import type { EmptyCount, Station } from '../../types.js';
import deriveCaption from '../derive-caption.js';

const ORDER: ReadonlyArray<LifecyclePhaseName> = [
	'source',
	'tokens',
	'ast',
	'environment',
	'evaluation',
];

function buildStations(
	standings: ReadonlyArray<Station['standing']>,
): ReadonlyArray<Station> {
	return standings.map((standing, index): Station => {
		const phase = ORDER[index];
		if (standing === 'openable') {
			return {
				phase,
				standing,
				tray: [{ lens: 'parsons', label: 'rebuild the order' }] as const,
			};
		}
		return { phase, standing };
	});
}

const ALL_OPENABLE: ReadonlyArray<Station['standing']> = [
	'openable',
	'openable',
	'openable',
	'openable',
	'openable',
];
const AST_BREAK: StageCause = {
	stage: 'ast',
	message: 'Unexpected token (2:8).',
};
const TOKENS_BREAK: StageCause = {
	stage: 'tokens',
	message: 'Invalid or unexpected token.',
};
const ENTWINED_BREAK: StageCause = {
	stage: 'entwined',
	message: 'the syntax tree does not span its source.',
};
const TOKENS_BARRED = buildStations([
	'openable',
	'bare',
	'waiting',
	'waiting',
	'waiting',
]);
const AST_BARRED = buildStations([
	'openable',
	'bare',
	'bare',
	'waiting',
	'waiting',
]);

describe('deriveCaption', () => {
	describe('every phase served and none barred (Zero)', () => {
		it('the caption holds nothing', () => {
			expect(deriveCaption(buildStations(ALL_OPENABLE), null).holds).toBe(
				'nothing',
			);
		});

		it('freezes the nothing arm too', () => {
			expect(
				Object.isFrozen(deriveCaption(buildStations(ALL_OPENABLE), null)),
			).toBe(true);
		});
	});

	describe('one accessible phase is empty (One)', () => {
		it('the caption holds the count line', () => {
			const stations = buildStations([
				'openable',
				'bare',
				'openable',
				'openable',
				'openable',
			]);
			expect(deriveCaption(stations, null).holds).toBe('count');
		});

		it('a bare phase other than tokens still holds the count line', () => {
			const stations = buildStations([
				'bare',
				'openable',
				'openable',
				'openable',
				'openable',
			]);
			expect(deriveCaption(stations, null).holds).toBe('count');
		});

		it('the count reads one', () => {
			const stations = buildStations([
				'openable',
				'bare',
				'openable',
				'openable',
				'openable',
			]);
			const caption = deriveCaption(stations, null);
			expect(caption.holds === 'count' && caption.empty).toBe(1);
		});
	});

	describe('several accessible phases are empty (Many)', () => {
		it('the count reads how many stations stand bare', () => {
			const stations = buildStations([
				'openable',
				'bare',
				'bare',
				'bare',
				'bare',
			]);
			const caption = deriveCaption(stations, null);
			expect(caption.holds === 'count' && caption.empty).toBe(4);
		});

		it.each<{
			standings: ReadonlyArray<Station['standing']>;
			empty: EmptyCount;
		}>([
			{
				standings: ['bare', 'openable', 'bare', 'openable', 'openable'],
				empty: 2,
			},
			{ standings: ['bare', 'openable', 'bare', 'openable', 'bare'], empty: 3 },
		])(
			'the count reads $empty however the bare stations are scattered',
			({ standings, empty }) => {
				const caption = deriveCaption(buildStations(standings), null);
				expect(caption.holds === 'count' && caption.empty).toBe(empty);
			},
		);

		it('the count reads five when every station stands bare', () => {
			const stations = buildStations(['bare', 'bare', 'bare', 'bare', 'bare']);
			const caption = deriveCaption(stations, null);
			expect(caption.holds === 'count' && caption.empty).toBe(5);
		});
	});

	describe('a barring edge is drawn (Boundaries)', () => {
		it('the cause line takes the caption', () => {
			expect(deriveCaption(TOKENS_BARRED, TOKENS_BREAK).holds).toBe('cause');
		});

		it('the count line does not render even with a bare station present', () => {
			expect(deriveCaption(TOKENS_BARRED, TOKENS_BREAK)).not.toHaveProperty(
				'empty',
			);
		});

		it('the unreached count counts what waits, not what is empty', () => {
			const caption = deriveCaption(TOKENS_BARRED, TOKENS_BREAK);
			expect(caption.holds === 'cause' && caption.unreached).toBe(3);
		});

		it('an ast break leaves two waiting rather than three', () => {
			const caption = deriveCaption(AST_BARRED, AST_BREAK);
			expect(caption.holds === 'cause' && caption.unreached).toBe(2);
		});

		it.each<{
			stations: ReadonlyArray<Station>;
			cause: StageCause;
		}>([
			{
				stations: buildStations([
					'openable',
					'openable',
					'openable',
					'waiting',
					'waiting',
				]),
				cause: AST_BREAK,
			},
			{
				stations: buildStations([
					'openable',
					'openable',
					'waiting',
					'waiting',
					'waiting',
				]),
				cause: TOKENS_BREAK,
			},
		])(
			'the cause line takes the caption even with no bare station at all ($cause.stage)',
			({ stations, cause }) => {
				expect(deriveCaption(stations, cause).holds).toBe('cause');
			},
		);

		it('freezes the cause arm it builds', () => {
			expect(Object.isFrozen(deriveCaption(AST_BARRED, AST_BREAK))).toBe(true);
		});

		it('never freezes a cause it did not build', () => {
			const cause: StageCause = {
				stage: 'ast',
				message: 'a cause this test still owns.',
			};
			deriveCaption(AST_BARRED, cause);
			expect(Object.isFrozen(cause)).toBe(false);
		});

		it('never freezes what hangs off a cause it did not build', () => {
			const position = { line: 2, column: 8 };
			deriveCaption(AST_BARRED, {
				stage: 'ast',
				message: 'a cause whose position this test still owns.',
				position,
			});
			expect(Object.isFrozen(position)).toBe(false);
		});

		it('never rebuilds the cause it was handed', () => {
			const cause: StageCause = {
				stage: 'ast',
				message: 'a cause this test still owns.',
			};
			const caption = deriveCaption(AST_BARRED, cause);
			expect(caption.holds === 'cause' && caption.cause).toBe(cause);
		});
	});

	describe('the two arms differ in shape (Interfaces)', () => {
		it('the cause arm carries its cause and its unreached count', () => {
			expect(
				Object.keys(deriveCaption(AST_BARRED, AST_BREAK)).toSorted(
					(left, right) => left.localeCompare(right),
				),
			).toEqual(['cause', 'holds', 'unreached']);
		});

		it('the count arm carries one count and nothing else', () => {
			const stations = buildStations([
				'openable',
				'bare',
				'bare',
				'bare',
				'bare',
			]);
			expect(
				Object.keys(deriveCaption(stations, null)).toSorted((left, right) =>
					left.localeCompare(right),
				),
			).toEqual(['empty', 'holds']);
		});

		it('the empty caption carries no arm at all', () => {
			expect(
				Object.keys(deriveCaption(buildStations(ALL_OPENABLE), null)),
			).toEqual(['holds']);
		});
	});

	describe('the stage crosses the boundary (Exceptions)', () => {
		it('carries the machine own message unrewritten', () => {
			const caption = deriveCaption(AST_BARRED, AST_BREAK);
			expect(caption.holds === 'cause' && caption.cause.message).toBe(
				'Unexpected token (2:8).',
			);
		});

		it('an ast break and an entwined break over the same standings differ in stage', () => {
			const fromAst = deriveCaption(AST_BARRED, AST_BREAK);
			const fromEntwined = deriveCaption(AST_BARRED, ENTWINED_BREAK);
			expect([
				fromAst.holds === 'cause' && fromAst.cause.stage,
				fromEntwined.holds === 'cause' && fromEntwined.cause.stage,
			]).toEqual(['ast', 'entwined']);
		});

		it('throws when a barring edge is drawn and no cause arrives', () => {
			expect(() => deriveCaption(AST_BARRED, null)).toThrow('no cause arrived');
		});

		it('throws when a cause arrives and no station waits', () => {
			const stations = buildStations([
				'openable',
				'bare',
				'bare',
				'bare',
				'bare',
			]);
			expect(() => deriveCaption(stations, AST_BREAK)).toThrow(
				'every phase is reachable',
			);
		});

		it('throws when a cause arrives and no phase is even empty to count', () => {
			expect(() =>
				deriveCaption(buildStations(ALL_OPENABLE), TOKENS_BREAK),
			).toThrow('every phase is reachable');
		});

		it('throws when a cause arrives whatever stands bare and whatever stage named it', () => {
			const stations = buildStations([
				'bare',
				'openable',
				'openable',
				'openable',
				'openable',
			]);
			expect(() =>
				deriveCaption(stations, {
					stage: 'environment',
					message: 'the environment failed to construct.',
				}),
			).toThrow('every phase is reachable');
		});

		it('throws when every station stands bare and the empty count leaves its domain', () => {
			const stations = buildStations([
				'bare',
				'bare',
				'bare',
				'bare',
				'bare',
				'bare',
			]);
			expect(() => deriveCaption(stations, null)).toThrow(
				'outside the count line',
			);
		});

		it('throws when the waiting suffix is outside the unreached count domain', () => {
			const stations = buildStations([
				'openable',
				'bare',
				'bare',
				'bare',
				'waiting',
			]);
			expect(() => deriveCaption(stations, AST_BREAK)).toThrow(
				'outside the unreached count',
			);
		});
	});

	describe('what it owns (Simple)', () => {
		it('freezes the caption', () => {
			const stations = buildStations([
				'openable',
				'bare',
				'bare',
				'bare',
				'bare',
			]);
			expect(Object.isFrozen(deriveCaption(stations, null))).toBe(true);
		});

		it('leaves the stations array itself unfrozen', () => {
			const stations = buildStations([
				'openable',
				'bare',
				'bare',
				'bare',
				'bare',
			]);
			deriveCaption(stations, null);
			expect(Object.isFrozen(stations)).toBe(false);
		});

		it('leaves each station it was handed unfrozen', () => {
			const stations = buildStations([
				'openable',
				'bare',
				'bare',
				'bare',
				'bare',
			]);
			deriveCaption(stations, null);
			expect(stations.some((station) => Object.isFrozen(station))).toBe(false);
		});
	});
});
