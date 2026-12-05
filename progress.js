// The progress rules: (progress, won fight) -> progress. The server keeps it in one file.

export const fresh = { kills: 0, moves: {}, streak: 0, last: null };

// Whole days from a to b, both local YYYY-MM-DD (parsed as UTC, so no DST drift).
const days = (a, b) => (Date.parse(b) - Date.parse(a)) / 864e5;

// moves: name -> mastered (used again, in a later fight, without a hint).
// streak: consecutive days with a win, the last on `last`; no freezes.
export function won(p, { move, hinted, day }) {
  const gap = p.last ? days(p.last, day) : Infinity;
  return {
    kills: p.kills + 1,
    moves: move ? { ...p.moves, [move]: p.moves[move] || (move in p.moves && !hinted) } : p.moves,
    streak: gap === 0 ? p.streak : gap === 1 ? p.streak + 1 : 1,
    last: day,
  };
}

// The Streak as of today: still alive through a win yesterday, else 0.
export const streak = (p, today) => (p.last && days(p.last, today) <= 1 ? p.streak : 0);
