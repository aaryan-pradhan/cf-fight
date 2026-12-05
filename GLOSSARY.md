# cf-fight

A game where solving a Codeforces problem is a fight. The player's own reasoning is the weapon; Claude referees.

## The fight

**Fight**:
One Codeforces problem played from statement to finisher or knockout.
_Avoid_: session, round, drill

**Opponent**:
The Codeforces problem being fought, drawn as a mob picked at random from the roster. Its topic and rating stay hidden. It talks the player through his own idea, asking only about what he has already said.
_Avoid_: boss, monster, enemy

**Mob**:
One kind of enemy fighter the opponent can be drawn as. The player is always the same fighter; mobs vary.
_Avoid_: skin, character

**Element**:
A colour-and-effect variant every mob comes in, such as fire, water, electric or psychic. The player's fighter has none.
_Avoid_: skin, palette, type

**Topic**:
The Codeforces tag a problem belongs to. Hidden during the fight; the player may ask for fights from one topic.
_Avoid_: category, world

**Swing**:
The player's attack that starts the moment he starts speaking and lands as a hit or a parry once Claude has judged what he said.
_Avoid_: attack, turn

**Route**:
One correct way from the statement to a solution. A problem has many; the player's route is whichever one his steps are on.
_Avoid_: path, approach, intended solution

**Step**:
One new piece of the player's reasoning that lies on some route and is backed by evidence.
_Avoid_: idea, progress

**Hit**:
A swing that carried a step: it drains the opponent's health. A small deduction is a jab; the key observation is a critical.
_Avoid_: attack, point

**Sidestep**:
A swing that carried only thinking aloud, with no new step and nothing wrong: the opponent steps aside, unscathed, without a word against the player.
_Avoid_: dodge, miss

**Parry**:
A swing that carried a wrong idea: the opponent blocks it, unscathed, and taunts the player. The flaw is not explained.
_Avoid_: miss, fail

**Health**:
The player's bar, full at the start of every fight. Only hints drain it, and hints alone never empty it.
_Avoid_: HP bar, stat bar, lives

**Hint**:
Anything new the player has not said: one sentence on the next level of Vivek's chain (framework, concept, tactic), paid for with health. The last level, the form, is the answer and counts as quitting.
_Avoid_: help, clue

**Finisher**:
The hit that brings the opponent's health to zero. The fight is won; the opponent dies and evaporates into the elixir.
_Avoid_: win, AC kill

**Elixir**:
What a defeated opponent evaporates into: a vial holding the solution code in the player's ledger style, for him to paste into Codeforces.
_Avoid_: scroll, loot, answer

**Knockout**:
A fight lost by quitting: asking for the answer. The opponent taunts and beats the player to zero health. Nothing earned is taken away.
_Avoid_: death, game over

**Rematch**:
A fight against an opponent that knocked the player out.
_Avoid_: revenge

**Retrospective**:
The talk after the elixir drops: Claude asks for the crux, and turns the player's words into a framework that walks every case, in his own formulation from the fight. It ends in Congo once his words cover every case; until then the next mob stays locked.
_Avoid_: review, debrief, recap

**Crux**:
The one idea in a solution that was hardest to spot, such as "AI adds a piece only when AI exists and AI-1 does not". Not the whole route and not the formula.
_Avoid_: key insight, trick

## What the player keeps

**Move**:
A tactic the player used in a won fight, kept in their arsenal.
_Avoid_: skill, loot, card

**Arsenal**:
All the moves the player has kept, shown between fights.
_Avoid_: inventory, collection, bestiary

**Streak**:
The run of consecutive days with at least one won fight.
_Avoid_: chain, combo

**Mastered move**:
A move used again in a later fight without a hint.
_Avoid_: level up

**Trigger line**:
The one-line record of a fight in `cf/triggers.md`: framework, concept, tactic, form and miss, then the crux once the retrospective reaches Congo.
_Avoid_: log, note
