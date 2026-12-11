<p align="center">
  <a href="https://www.livive.net/">
    <img src="docs/assets/livive-banner.png" alt="Livive — interactive portfolio of games, AI/ML, vision, language, and dev tools" width="100%">
  </a>
</p>

# wwyd-livive-net

A cozy, dependency-free canvas game about planning your day — choose a school
day, a beach day, or a zoo day, then follow it from morning to bedtime.

[![CI](https://github.com/jpeckenpaugh/wwyd-livive-net/actions/workflows/ci.yml/badge.svg)](https://github.com/jpeckenpaugh/wwyd-livive-net/actions/workflows/ci.yml)
[![Live demo](https://img.shields.io/badge/live-wwyd.livive.net-7c3aed.svg)](https://wwyd.livive.net/)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](#license)

**▶ [Play in the browser](https://wwyd.livive.net/)** — pick a day, customize
your kid and pet, and start playing in seconds.

<p align="center">
  <a href="https://wwyd.livive.net/">
    <img src="docs/assets/screenshots/wwyd-gameplay.png" alt="What Would You Do? gameplay: the cozy living room, blanket-fort goal, cozy meter, and Day Plan controls" width="100%">
  </a>
</p>
<p align="center"><sub><a href="https://wwyd.livive.net/">Play live</a> · <a href="https://www.livive.net/p/wwyd-livive-net/">Livive project page</a></sub></p>

## What it is

- **Three day packs.** One School Day, A Day at the Beach, and Visit the Zoo —
  each an 11–12 step plan from wake-up to bedtime, with every step skippable.
- **A cozy canvas world.** Seven hand-drawn scenes (living room, playground,
  school, beach, zoo, bathroom, bedroom) rendered with Canvas 2D.
- **Play your way.** A 2:30 timed mode or Chill Free Play, a cozy meter,
  fort/table/homework goals, and an end-of-afternoon report card.
- **Mini-games and moments.** Blanket forts, teeth brushing, homework puzzles,
  meals, bedtime stories, and check-ins with Mom and Dad.
- **Make it yours.** Six kids, six pet buddies, backpack colors, and a
  sketchbook with pencil, pen, marker, paint, and SVG export.
- **Zero build step.** Plain ES modules, Web Audio sound, no dependencies; CI
  validates the game data on Node 22.

## Quick start

```sh
# Data/scene integrity tests
node --test test/day-packs.test.mjs

# Serve locally with Docker
docker compose -f docker/compose.yaml up --build
# open http://localhost:8080
```

Or serve the static files with any web server:

```sh
python3 -m http.server 8080
# open http://localhost:8080
```

## Documentation

The game is intentionally dependency-free; its source is the reference.

| Doc | Contents |
| --- | --- |
| [data.js](data.js) | day packs, scenes, presets, dialogue, meals, and stories |
| [game.js](game.js) | canvas loop, input, HUD, day-plan state, and mini-game hooks |
| [test/day-packs.test.mjs](test/day-packs.test.mjs) | validates every day pack, scene, meal, and score path |
| [docker/](docker/) | nginx image and compose file for local serving |

## Automation API

```js
window.wwyd.version; // 1
window.wwyd.control.getState(); // plain JSON snapshot + tour status
window.wwyd.control.startTour(); // start a school day, pet the buddy, tidy up,
                                 // build fort pieces, advance the day plan
window.wwyd.control.stopTour();
window.wwyd.control.restart();
```

`wwyd:event` carries `{ v: 1, type, label, ... }` (`turn`, `win`, `score`,
`state`, `step`) for tour steps, completed day steps, homework/brush-teeth
wins, and tour completion. Real keyboard or pointer input stops the tour. The
`?debug` `window.__wwyd` hook is unchanged.

## Project layout

```
index.html      game shell, HUD, and modals
game.js         canvas loop, input, day-plan state, mini-game hooks
data.js         day packs, scenes, kid/pet presets, and dialogue
bath.js         bathroom scene and tooth-brushing mini-game
beach.js        beach scene, sandcastle, shells, and swimming
bedroom.js      bedroom scene, wardrobe, and bedtime stories
playground.js   playground activities
school.js       school scene and classroom activities
sketchbook.js   drawing tools and SVG export
zoo.js          zoo animals, petting zoo, and train ride
audio.js        Web Audio sound effects
style.css       cozy UI styling
test/           Node test-runner data-integrity tests
docker/         nginx image and compose file
config/         repo metadata (name, URL, test command)
docs/assets/    Livive banner and screenshots
.github/        CI workflow
```

## License

MIT — see [LICENSE](LICENSE).

-----

[![Mapped by AI-Atlas](https://getaiatlas.com/api/badge/jpeckenpaugh/wwyd-livive-net)](https://getaiatlas.com/projects/jpeckenpaugh/wwyd-livive-net)
