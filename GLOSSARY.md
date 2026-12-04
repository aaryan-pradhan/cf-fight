# cf-fight

A game where solving a Codeforces problem is a fight. The player's own reasoning is the weapon; Claude referees.

## The fight

**Fight**:
One Codeforces problem played from statement to finisher or knockout.
_Avoid_: session, round, drill

**Opponent**:
The Codeforces problem being fought, drawn as a mob picked at random from the roster. Its topic and rating stay hidden.
_Avoid_: boss, monster, enemy

**Mob**:
One kind of enemy fighter the opponent can be drawn as. The player is always the same fighter; mobs vary.
_Avoid_: skin, character

**Topic**:
The Codeforces tag a problem belongs to. Hidden during the fight; the player may ask for fights from one topic.
_Avoid_: category, world

**Swing**:
The player's attack that starts the moment he starts speaking and lands as a hit or a parry once Claude has judged what he said.
_Avoid_: attack, turn

**Step**:
One new piece of the player's reasoning that lies on a correct path to the solution and is backed by evidence.
_Avoid_: idea, progress

**Hit**:
A swing that carried a step: it drains the opponent's health. A small deduction is a jab; the key observation is a critical.
_Avoid_: attack, point

**Parry**:
A swing that carried no step: the opponent is unscathed and mocks the player. No explanation is given.
_Avoid_: miss, fail

**Health**:
The player's bar, full at the start of every fight. Only hints drain it, and hints alone never empty it.
_Avoid_: HP bar, stat bar, lives

**Hint**:
One sentence of help on the next level of Vivek's chain (framework, concept, tactic), paid for with health. The last level, the form, is the answer and counts as quitting.
_Avoid_: help, clue

**Finisher**:
The hit that brings the opponent's health to zero. The fight is won; the opponent dies and drops the scroll.
_Avoid_: win, AC kill

**Scroll**:
The solution code a defeated opponent drops, in the player's ledger style, for him to paste into Codeforces.
_Avoid_: loot, answer, solution

**Ceremony**:
The celebration when Codeforces judges the pasted scroll Accepted. A bonus: the fight was already won.
_Avoid_: finisher, victory

**Knockout**:
A fight lost by quitting: asking for the answer. The opponent taunts and beats the player to zero health. Nothing earned is taken away.
_Avoid_: death, game over

**Rematch**:
A fight against an opponent that knocked the player out.
_Avoid_: revenge

## What the player keeps

**Move**:
A tactic the player used in a won fight, kept in their arsenal.
_Avoid_: skill, loot, card

**Mastered move**:
A move used again in a later fight without a hint.
_Avoid_: level up

**Trigger line**:
The one-line record of a fight in `cf/triggers.md`: framework, concept, tactic, form and miss.
_Avoid_: log, note
