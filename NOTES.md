# Ashfall Arena — builder notes

## What was built
A 2D canvas two-player fighting game: Ember (stocky furnace brawler, fast jab,
fireball) vs Gale (tall storm lancer, longer reach, faster wind lance). Fixed
60 Hz timestep, health + meter bars, block with chip damage, hitstop, sparks,
screen shake, combo counter, best-of-3 rounds, 60-second clock, KO/timeout
round endings, match-end screen with rematch.

## Screenshots
Real renders of the game's own code via `?shot=<name>&seed=7`, captured with
headless Chromium at 1280x720 and encoded to JPEG (q85). The staged path sets
one exact fight moment and draws a single frame — no loop, no edits.
- 1-clash.jpg — jab connecting, hit spark, 2-hit combo label.
- 2-special.jpg — fireball mid-flight, Gale jumping over it.
- 3-ko.jpg — K.O. banner, Gale down, Ember win pose, round pip 1-0.
- 4-block.jpg — Gale blocking Ember's heavy, block spark, BLOCK! label.

## Honest list — not proven / known limits
1. No CPU opponent: the game is strictly two humans on one keyboard.
2. No double jump, crouch, throw, or air special — the move list is jab/heavy/
   special/block/jump only.
3. Balance is tuned by feel, not by match playtesting against humans.
4. Tested on Node v24.22.1 (not Node 22); entry code uses only Node-22-stable
   stdlib APIs and no network.
5. Kit `check` / bundle / repo upload / submit NOT run — left to the main agent.
