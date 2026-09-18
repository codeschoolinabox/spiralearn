import skimCons from '/Users/master/Documents/0-teach-code/0-spiralearn/0-curriculum-committee/0-curricula/src/lib/study-lenses/lib/scheming/skimming/skim-cons.js';
for (const src of ['(1 2 3)', '(1 2 . 3)', "'x", "'()", '(. a)', '(a . b . c)', '()', '(a (b c))', '(a b', '(1 2 . )']) {
  const r = skimCons(src);
  console.log(JSON.stringify(src).padEnd(14), '→', JSON.stringify(r.tree).padEnd(40),
    'ok:' + r.ok, (r.failures.map((f: any) => f.cause).join(',') || '-'));
}
const r = skimCons('(1 2 . 3)');
console.log('\nspans keys:', Object.keys(r.spans).join(' '));
