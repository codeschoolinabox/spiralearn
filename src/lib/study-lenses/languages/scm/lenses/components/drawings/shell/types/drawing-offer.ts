import type Drawing from '../../types/drawing.js';

/**
 * One drawing as the picker offers it: enabled only if it can draw the chosen
 * shape. A drawing the lens cannot use is not offered at all.
 */
type DrawingOffer = {
	readonly drawing: Drawing;
	readonly enabled: boolean;
};

export default DrawingOffer;
