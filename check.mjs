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
async function linksOf(title) {
  const ids = new Set();
  let more = {};
  do {
    const j = await get({ titles: title, generator: 'links', gplnamespace: 0, gpllimit: 'max', ...more });
    j.query.pages.forEach(p => p.pageid && ids.add(p.pageid));
    more = j.continue;
  } while (more);
  return ids;
}
// `node check.mjs 7` starts from the 8th pair.
for (const { from, to, via, route } of PAIRS.slice(...process.argv.slice(2).map(Number))) {
  const ids = await linksOf(from), last = via || [route.at(-1)];
  const [goal] = (await get({ titles: to, prop: 'redirects', rdlimit: 49, rdnamespace: 0 })).query.pages;
  const names = [goal.title, ...(goal.redirects || []).map(r => r.title)];
  const mids = (await get({ titles: last.join('|'), prop: 'links', pltitles: names.join('|'), pllimit: 'max' })).query.pages;
  const problems = [goal.title !== to && `"${to}" is really "${goal.title}"`, ids.has(goal.pageid) && 'linked directly',
    ...last.map(v => { const p = mids.find(p => p.title === v); return !(p && p.links && (route || ids.has(p.pageid))) && `${v} doesn’t connect them`; })];
  for (let i = 0; route && i < route.length; i++) {
    const [p] = (await get({ titles: route[i] })).query.pages;
    if (p.title !== route[i] || !(i ? await linksOf(route[i - 1]) : ids).has(p.pageid)) problems.push(`no link to ${route[i]}`);
  }
  const found = problems.filter(Boolean);
  bad += found.length;
  console.log(`${from} → ${to}: ${found.join('; ') || 'ok'}`);
}
process.exit(bad ? 1 : 0);
