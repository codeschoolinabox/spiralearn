/**
 * The leaf text every open slot shows in the blanked tree.
 *
 * @remarks
 * One character, the same for every slot, so a blank's width says nothing about
 * the text hiding in it. Visible rather than empty: a drawing that draws the
 * blanked tree without the open slots' paths still shows where a chip goes.
 *
 * A source leaf spelled exactly this way draws the same as an open slot; the
 * board tells them apart by path, never by text.
 */
const BLANK = '▁';

export default BLANK;
