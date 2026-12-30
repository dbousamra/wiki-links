// node check.mjs: confirms against live Wikipedia that each pair isn't linked directly and every `via` works. Slow on purpose (rate limits).
import PAIRS from './pairs.js';
const get = async o => {
  for (let t = 0; t < 8; t++) {
    const r = await fetch('https://en.wikipedia.org/w/api.php?format=json&formatversion=2&action=query&redirects=1&' + new URLSearchParams(o));
    await new Promise(s => setTimeout(s, r.ok ? 1000 : 1000 * (+r.headers.get('retry-after') || 5)));
    if (r.ok) return r.json();
  }
  throw Error('Wikipedia is rate limiting; try later');
};
let bad = 0;
for (const { from, to, via } of PAIRS.slice(...process.argv.slice(2).map(Number))) {
  const ids = new Set();
  let more = {};
  do {
    const j = await get({ titles: from, generator: 'links', gplnamespace: 0, gpllimit: 'max', ...more });
    j.query.pages.forEach(p => p.pageid && ids.add(p.pageid));
    more = j.continue;
  } while (more);
  const [goal] = (await get({ titles: to, prop: 'redirects', rdlimit: 49, rdnamespace: 0 })).query.pages;
  const names = [goal.title, ...(goal.redirects || []).map(r => r.title)];
  const mids = (await get({ titles: via.join('|'), prop: 'links', pltitles: names.join('|'), pllimit: 'max' })).query.pages;
  const problems = [goal.title !== to && `"${to}" is really "${goal.title}"`, ids.has(goal.pageid) && 'linked directly',
    ...via.map(v => { const p = mids.find(p => p.title === v); return !(p && ids.has(p.pageid) && p.links) && `${v} doesn’t connect them`; })].filter(Boolean);
  bad += problems.length;
  console.log(`${from} → ${to}: ${problems.join('; ') || 'ok'}`);
}
process.exit(bad ? 1 : 0);
