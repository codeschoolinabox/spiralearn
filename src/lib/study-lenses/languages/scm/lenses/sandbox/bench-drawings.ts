import tree from '../components/drawings/tree/index.js';
import type Drawing from '../components/drawings/types/drawing.js';

import STAND_IN_DRAWINGS from './stand-in-drawings.jsx';

/**
 * Every drawing the bench offers: `tree`, the one real drawing, then the
 * stand-ins.
 *
 * @remarks
 * Independent of the program, so the controls and every probe read it without
 * a skim.
 */
const BENCH_DRAWINGS: ReadonlyArray<Drawing> = [tree, ...STAND_IN_DRAWINGS];

export default BENCH_DRAWINGS;
