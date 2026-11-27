import { describe } from 'vitest';

import type { Embodiment } from '../../embodiments/types.js';
import type { Level } from '../types.js';

/**
 * What a level's own tests hand the suite: embodiments its language builds.
 *
 * @remarks
 * `inside` are embodiments the level answers `yes` to, `outside` ones it
 * answers `no` to, and `unreadable` ones it cannot judge — a barred build, or
 * another module's embodiment.
 */
type LevelCases = {
	readonly inside: ReadonlyArray<Embodiment>;
	readonly outside: ReadonlyArray<Embodiment>;
	readonly unreadable: ReadonlyArray<Embodiment>;
};

/** Registers the level kind's conformance suite for one level. */
export default function describeLevel(_level: Level, _cases: LevelCases): void {
	describe.todo('level conformance');
}
