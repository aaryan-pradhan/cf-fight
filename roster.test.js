import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { HERO, MOBS, ELEMENTS, draw } from './roster.js';

// A PNG's width and height sit in its IHDR chunk, bytes 16 to 24.
const size = (file) => {
  const b = fs.readFileSync(file);
  return [b.readUInt32BE(16), b.readUInt32BE(20)];
};

test('every fighter has each sheet, sliced into whole frames', () => {
  const sheets = [
    ...MOBS.map((mob) => [mob, ['idle', 'attack', 'hit', 'parry', 'death']]),
    [HERO, ['idle', 'attack', 'crit', 'hit', 'death']],
  ];
  for (const [{ key, w, h }, anims] of sheets) {
    for (const anim of anims) {
      const [width, height] = size(`assets/${key}/${anim}.png`);
      assert.equal(height, h, `${key}/${anim} height`);
      assert.equal(width % w, 0, `${key}/${anim} width`);
    }
  }
});

test('each fight draws a mob and one of 18 elements', () => {
  assert.equal(new Set(ELEMENTS.map((e) => e.name)).size, 18);
  assert.equal(new Set(ELEMENTS.map((e) => e.tint)).size, 18);
  assert.deepEqual(draw(() => 0), { mob: MOBS[0], element: ELEMENTS[0] });
  assert.deepEqual(draw(() => 0.9999), { mob: MOBS.at(-1), element: ELEMENTS.at(-1) });
});
