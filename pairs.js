// `via` lists articles confirmed to connect the pair in 2 steps (not every one that does); hints always include one.
// Before adding a pair, write down the obvious guesses first, then keep it only if most of them work. Run `node check.mjs` after editing.
const PAIRS = [
  { from: 'Astronaut', to: 'John F. Kennedy', via: ['Apollo program', 'Space Race', 'NASA', 'Apollo 11', 'Neil Armstrong', 'Moon landing'] },
  { from: 'Penguin', to: 'Ernest Shackleton', via: ['Antarctica', 'Antarctic'] },
  { from: 'Mummy', to: 'Cleopatra', via: ['Ancient Egypt', 'Pharaoh', 'Tutankhamun'] },
  { from: 'Telescope', to: 'Jupiter', via: ['Galileo Galilei', 'Hubble Space Telescope', 'Astronomy'] },
  { from: 'Vodka', to: 'Joseph Stalin', via: ['Soviet Union', 'Moscow', 'Russia'] },
  { from: 'Submarine', to: 'Cuban Missile Crisis', via: ['Cold War', 'Nuclear weapon', 'United States Navy'] },
  { from: 'Samurai', to: 'Hiroshima', via: ['Japan', 'Kyoto'] },
  // Harder: the topics are further apart, usually with one good bridge. `route` is a known way through that takes 3 steps.
  { from: 'Piano', to: 'Elephant', via: ['Ivory'] },
  { from: 'Penguin', to: 'Charles Darwin', via: ['Galápagos Islands'] },
  { from: 'Bicycle', to: 'Apollo 11', via: ['Wright brothers'] },
  { from: 'Potato', to: 'Queen Victoria', via: ['Great Famine (Ireland)'] },
  { from: 'Whale', to: 'William Shakespeare', via: ['Moby-Dick'] },
  { from: 'Chess', to: 'Genghis Khan', via: ['Silk Road'] },
  { from: 'Tulip', to: 'Cape Town', via: ['Dutch East India Company'] },
  { from: 'Vampire', to: 'Computer', route: ['Lord Byron', 'Ada Lovelace'] },
];
if (typeof module !== 'undefined') module.exports = PAIRS;
