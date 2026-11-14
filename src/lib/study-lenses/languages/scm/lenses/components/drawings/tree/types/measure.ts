/**
 * How wide one label is, in the SVG's units — injected, so the layout is
 * testable where nothing can measure text.
 */
type Measure = (label: string) => number;

export default Measure;
