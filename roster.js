// The fighters: one sheet per animation in assets/<key>/, frames w x h in a row.
// Credits: CREDITS.md.

const f = (key, w, h = w) => ({ key, w, h });

// The player: idle, attack, crit, hit, death.
export const HERO = f('martial-hero', 200);

// Mobs: idle, attack, hit, parry, death. Parry is a defend move where the
// pack has one, else a counter-swing.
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
