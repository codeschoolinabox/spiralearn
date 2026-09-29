// jsdom implements no layout, and Range has no getClientRects or
// getBoundingClientRect at all. CodeMirror measures text through both on an
// animation frame; without them the measure throws and CodeMirror reports it
// with console.error, whenever that frame happens to land. Supplying the empty
// geometry jsdom already gives elements lets the measure finish.
if (typeof Range !== 'undefined') {
	Range.prototype.getClientRects ??= function getClientRects() {
		return document.createElement('span').getClientRects();
	};
	Range.prototype.getBoundingClientRect ??= function getBoundingClientRect() {
		return document.createElement('span').getBoundingClientRect();
	};
}
