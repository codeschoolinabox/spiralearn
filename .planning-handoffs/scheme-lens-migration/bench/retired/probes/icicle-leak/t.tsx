import { renderToStaticMarkup } from 'react-dom/server.browser';
import { createElement as h } from 'react';
import skim from '/Users/master/Documents/0-teach-code/0-spiralearn/0-curriculum-committee/0-curricula/src/lib/study-lenses/lib/scheming/skimming/skim.js';
import icicle from '../harness/views/icicle/index.js';
const src = '(define (square x) (* x x))';
const r = skim(src);
const base = { failures: [], mode: 'skeleton', blanks: new Set(), marked: new Map(),
  hovered: null, selected: null, onHover(){}, onSelect(){},
  expandAbbreviations: false, kinds: new Map(), weightMetric: 'sexps' } as never;
const real = renderToStaticMarkup(h(icicle.render, { ...base, tree: r.tree, spans: r.spans, source: src }));
const synth = renderToStaticMarkup(h(icicle.render, { ...base, tree: r.tree, spans: null, source: null }));
const w = (s: string) => (s.match(/width: ?[0-9.]+%/g) || []).slice(0,6).join('  ');
console.log('real spans :', w(real));
console.log('synthetic  :', w(synth));
console.log('IDENTICAL? :', real === synth ? 'yes - no leak' : 'NO - the real tree is spottable by its geometry');
