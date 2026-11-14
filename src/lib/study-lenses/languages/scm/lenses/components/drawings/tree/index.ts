import type Drawing from '../types/drawing.js';

import Legend from './legend.jsx';
import Tree from './tree.jsx';

/** The tree drawing's entry: drawn from the tree, in both shapes. */
const tree: Drawing = {
	id: 'tree',
	label: 'tree',
	blurb:
		'The program as a node-link tree: every form a box, every element an edge below it.',
	draws: {
		shapes: ['elements', 'cons'],
		needsSource: false,
		skeletonIsShapeOnly: true,
		blankWidthIsNeutral: true,
		honoursFocus: 'root',
		channels: ['blank', 'mark', 'ghost'],
	},
	render: Tree,
	legend: Legend,
};

export default tree;
