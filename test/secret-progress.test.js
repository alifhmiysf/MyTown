'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const test = require('node:test');

const source = fs.readFileSync(path.join(__dirname, '..', 'public', 'mytown-secret-progress.js'), 'utf8');

function createTracker(initial = {}) {
  const values = new Map(Object.entries(initial));
  const handlers = {};
  const window = {
    localStorage: {
      getItem(key) { return values.has(key) ? values.get(key) : null; },
      setItem(key, value) { values.set(key, value); }
    },
    addEventListener(name, handler) { handlers[name] = handler; },
    console
  };
  vm.runInNewContext(source, { window });
  return { tracker: window.MyTownSecretProgress, values, handlers };
}

test('imports existing Easter Egg, crystal, and cave progress without duplicates', () => {
  const { tracker } = createTracker({
    myTownEggs: '[1,2,2,12]',
    myTownHell: JSON.stringify({ crystals: [0,0,4,8], cave: 1 }),
    myTownTreasureState: JSON.stringify({ claimed: true }),
    mytown_egg_treasure_v1: JSON.stringify({ done: 1 })
  });
  const progress = tracker.getProgress();
  assert.equal(progress.found, 7);
  assert.equal(progress.total, 37);
});

test('adds unique secrets and ignores IDs outside the defined collectible sets', () => {
  const { tracker, values } = createTracker();
  tracker.add('poi:fogcamp');
  tracker.add('poi:fogcamp');
  tracker.add('egg:12');
  tracker.add('hell:crystal:5');
  const progress = tracker.getProgress();
  assert.equal(progress.found, 1);
  assert.equal(progress.complete, false);
  assert.equal(tracker.has('poi:fogcamp'), true);
  assert.equal(tracker.has('egg:12'), false);
  assert.deepEqual(JSON.parse(values.get('myTownSecretProgress')), ['poi:fogcamp']);
});

test('reaches the shared total across the selected collectible categories', () => {
  const { tracker } = createTracker();
  for (let id = 1; id <= 11; id++) tracker.add('egg:' + id);
  for (let id = 1; id <= 18; id++) tracker.add('poi:secret-' + id);
  for (let id = 0; id < 5; id++) tracker.add('hell:crystal:' + id);
  tracker.add('hell:cave');
  tracker.add('treasure:chest');
  tracker.add('treasure:island');
  const progress = tracker.getProgress();
  assert.equal(progress.found, 37);
  assert.equal(progress.complete, true);
});
