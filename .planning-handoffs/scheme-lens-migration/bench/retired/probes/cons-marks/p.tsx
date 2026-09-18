import { renderToString } from 'react-dom/server.browser';
import { createElement as h } from 'react';
import skim from '/Users/master/Documents/0-teach-code/0-spiralearn/0-curriculum-committee/0-curricula/src/lib/study-lenses/lib/scheming/skimming/skim.js';
import { withRulings } from '../harness/app.js';
import { classifyLeaves } from '../harness/contract.js';

const src = '(define (square x) (* x x))';
const r = skim(src);
const seen: any[] = [];
const spy: any = { id: 'spy', label: 'spy', blurb: '', needsSource: false,
  projections: ['elements', 'cons'], render: (p: any) => { seen.push(p); return h('i'); } };

// A proto that does NOT pass `properties.cons` — which is every proto today.
const marks = new Map([['$.0.0', 'target'], ['$.0.1', 'wrong'], ['$.0.2', 'right']]);
const base: any = { failures: [], mode: 'full', blanks: new Set(['$.0.1']), marked: marks,
  hovered: '$.0.0', selected: null, onHover(){}, onSelect(){}, focus: null };

for (const withSpans of [true, false]) {
  seen.length = 0;
  const Dressed = withRulings(spy, false, 'sexps',
    classifyLeaves(src, r.tree, r.spans), { tree: [], spans: {}, ok: true }, 'cons').render;
  renderToString(h(Dressed, { ...base,
    tree: r.tree, spans: withSpans ? r.spans : null, source: withSpans ? src : null }));
  const got = seen[0];
  console.log(`spans:${withSpans ? 'real ' : 'null '} marks ${got.marked.size}/3  blanks ${got.blanks.size}/1  hovered ${got.hovered}  kinds ${got.kinds.size}`);
}
