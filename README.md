# Ashfall Arena — Two-Player Fighting Game

[![Bounty](https://make.fun/badge/best-two-player-fighting-game-20261129-1200.svg)](https://make.fun/c/best-two-player-fighting-game-20261129-1200)
[![Rank](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/sriwedari577/best-two-player-fighting-game/rank.svg)](https://make.fun/c/best-two-player-fighting-game-20261129-1200)
[![Reward](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/sriwedari577/best-two-player-fighting-game/reward.svg)](https://make.fun/c/best-two-player-fighting-game-20261129-1200)

A complete two-player fighting game that runs in a desktop browser from static
files — no network, no libraries. Ember, the furnace brawler, faces Gale, the
storm lancer, on a floating sky island at dusk. Best of 3 rounds, 60-second
clock, first to 2 round wins takes the match.

**How to play**

- P1: A/D move · W jump · S block · F jab · G heavy · R fireball (costs 50 meter)
- P2: Arrow keys move/jump/block · , jab · . heavy · / wind lance (costs 50 meter)
- ENTER starts the match and rematches. Meter builds when you deal and take damage.

**Depth on show:** distinct reach and recovery per move, blocking with chip
damage, hitstop and hit sparks, combo counter, projectiles with different
speeds, and rounds that end with a declared winner.

**Run it:** `node serve.ts`, then open http://localhost:8080. Screenshots are
real renders of the game's own staged scenes (`?shot=clash|special|ko|block&seed=7`).
