// The fighters: one sheet per animation in assets/<key>/, frames w x h in a row.
// Credits: CREDITS.md.

// Mobs: parry is a defend move where the pack has one, else a counter-swing.
const f = (key, w, h = w) => ({ key, w, h, anims: ['idle', 'attack', 'hit', 'parry', 'death'] });

// The player.
export const HERO = { key: 'martial-hero', w: 200, h: 200, anims: ['idle', 'attack', 'crit', 'hit', 'death'] };

export const MOBS = [
  f('martial-hero-2', 200), f('martial-hero-3', 126), f('fantasy-warrior', 162),
  f('hero-knight', 180), f('hero-knight-2', 140), f('evil-wizard', 150),
  f('evil-wizard-2', 250), f('evil-wizard-3', 140), f('medieval-king', 155),
  f('medieval-king-2', 160, 111), f('huntress', 150), f('medieval-warrior', 184, 137),
  f('medieval-warrior-2', 150), f('medieval-warrior-3', 135), f('wizard', 231, 190),
  f('goblin', 150), f('mushroom', 150), f('skeleton', 150), f('flying-eye', 150),
  f('fire-knight', 288, 128), f('wind-hashashin', 288, 128), f('metal-bladekeeper', 288, 128),
  f('ground-monk', 288, 128), f('water-priestess', 288, 128), f('leaf-ranger', 288, 128),
  f('crystal-mauler', 288, 128),
];

// Elements: a tint on the mob, and the colour, fall (gravity; below 0 rises)
// and speed of its attack sparks. Colours only, no borrowed names.
const e = (name, tint, spark, fall, speed) => ({ name, tint, spark, fall, speed });
export const ELEMENTS = [
  e('plain', 0xe8e0d0, 0xffffff, 0, 150), e('fire', 0xff9a6a, 0xff5a1f, -300, 200),
  e('water', 0x7fb2ff, 0x2f7bff, 400, 250), e('electric', 0xffe36a, 0xfff200, 0, 500),
  e('leaf', 0x9be07a, 0x3fbf3f, 80, 120), e('ice', 0xbff0ff, 0xd8f8ff, 150, 180),
  e('brawl', 0xd88a6a, 0xc0392b, 300, 350), e('poison', 0xc58ae0, 0x9b30d0, -100, 100),
  e('earth', 0xd9b77a, 0x9b6b2f, 500, 300), e('wind', 0xc0c8ff, 0xe6ecff, -150, 400),
  e('psychic', 0xff9ccf, 0xff3d9a, -50, 220), e('swarm', 0xc8d86a, 0x8fa31a, 200, 260),
  e('rock', 0xbfae80, 0x7d6b4a, 600, 220), e('ghost', 0x9d8ad0, 0x5b3d9b, -200, 80),
  e('dragon', 0x8f7aff, 0x5a3dff, 0, 320), e('shadow', 0x8a7a70, 0x2a2228, 100, 160),
  e('steel', 0xc8d0dc, 0x9aa8b8, 300, 380), e('fey', 0xffc4e8, 0xff8fd0, -250, 140),
];

// Each fight: a random mob in a random element.
const pick = (list, random) => list[Math.floor(random() * list.length)];
export const draw = (random = Math.random) => ({ mob: pick(MOBS, random), element: pick(ELEMENTS, random) });
