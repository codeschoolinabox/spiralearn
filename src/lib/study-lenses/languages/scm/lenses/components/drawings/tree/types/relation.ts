/**
 * How a faced node stands to the hovered or the selected node: the node
 * itself, one of its ancestors, or one of its descendants.
 *
 * @remarks
 * Kin are emphasised with the pointed-at node, the edges between them lit, and
 * the rest of the picture dimmed while anything is pointed at — so a learner
 * sees the whole subtree and the way back to the root, not one box.
 */
type Relation = 'self' | 'ancestor' | 'descendant';

export default Relation;
