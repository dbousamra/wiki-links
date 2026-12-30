// node find.mjs [from] [to]: lists candidate pairs whose shortest known chain has 2 or 3 steps, using only the topics below.
// Links are downloaded once into .cache/ (slow, because of rate limits; safe to stop and rerun), then searched locally.
import { mkdirSync, existsSync, readFileSync, writeFileSync } from 'fs';
const START = 'Banana,Coffee,Chess,Piano,Vampire,Penguin,Potato,Tulip,Honey,Bicycle,Chocolate,Tattoo,Whale,Dinosaur,Pizza,Umbrella'.split(',');
const BRIDGE = 'Ancient Egypt,Roman Empire,Cold War,British Empire,Great Famine (Ireland),Antarctica,Galápagos Islands,Silk Road,Mongol Empire,Industrial Revolution,Ivory,Space Race,Lord Byron,Frankenstein,Coffeehouse,Age of Enlightenment,Moby-Dick,Evolution,Naples,Pompeii,Opium,Ottoman Empire,Dutch East India Company,Rabies,Computer,Alan Turing,Wright brothers,Maya civilization'.split(',');
const END = 'Napoleon,Cleopatra,Albert Einstein,William Shakespeare,Genghis Khan,Titanic,Black Death,Berlin Wall,Mount Everest,Godzilla,Leonardo da Vinci,Charles Darwin,Moon,Queen Victoria,Fidel Castro'.split(',');
mkdirSync('.cache', { recursive: true });
const get = async o => {
  for (;;) {
    const r = await fetch('https://en.wikipedia.org/w/api.php?format=json&formatversion=2&action=query&redirects=1&' + new URLSearchParams(o));
    await new Promise(s => setTimeout(s, r.ok ? 1000 : 1000 * (+r.headers.get('retry-after') || 5)));
    if (r.ok) return r.json();
  }
};
const out = {};
for (const t of new Set([...START, ...BRIDGE])) {
  const f = `.cache/${encodeURIComponent(t)}.json`;
  if (!existsSync(f)) {
    const titles = [];
    let more = {};
    do {
      const j = await get({ titles: t, generator: 'links', gplnamespace: 0, gpllimit: 'max', ...more });
      titles.push(...(j.query?.pages || []).filter(p => p.pageid).map(p => p.title));
      more = j.continue;
    } while (more);
    if (!titles.length) { console.error(`no links for "${t}"; is it the exact article title?`); continue; }
    writeFileSync(f, JSON.stringify(titles));
  }
  out[t] = new Set(JSON.parse(readFileSync(f)));
}
const [from, to] = process.argv.slice(2);
for (const a of from ? [from] : START) for (const b of to ? [to] : END) {
  if (!out[a] || out[a].has(b)) continue;
  const next = BRIDGE.filter(x => out[a].has(x) && out[x]);
  const two = next.filter(x => out[x].has(b));
  const three = next.flatMap(x => BRIDGE.filter(y => y !== x && out[y]?.has(b) && out[x].has(y)).map(y => `${x} > ${y}`));
  if (two.length || three.length) console.log(`${a} → ${b} | 2 steps: ${two.join(', ') || 'none'} | 3 steps: ${three.join('; ') || 'none'}`);
}
