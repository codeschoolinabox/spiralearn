import type HandedPaths from '../../components/drawings/shell/types/handed-paths.js';

/**
 * What the learner's pointer has said so far: the part hovered, the part
 * selected, and the focus — every path in the elements grammar.
 *
 * @remarks
 * The handed paths less the annotations, which the lens derives from the skim
 * rather than from pointing. The lit node is `hovered`, else `selected`.
 */
type Pointing = Pick<HandedPaths, 'hovered' | 'selected' | 'focus'>;

export default Pointing;
