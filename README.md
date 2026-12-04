# Tic Tac Toe AI Exploration

A small, deliberate playground for **learning how to work with AI**: scoping
work, writing requirements, phased plans, and implementing step by step with an
agent—not a production product or a novel game.

Tic-tac-toe is the vehicle on purpose. The rules are familiar, the feature arc
is clear (local two-player → computer opponent → network play), and the codebase
can stay focused so most of the learning is about **process** rather than
domain complexity.

## What this repo is for

- Practicing **requirements** that stay concrete without over-specifying the
  stack
- Breaking delivery into **plans** (`plan00`, `plan01`, `plan02`) with
  dependencies and a single active phase
- Using AI for drafting docs, implementation, and review while you stay in
  control of decisions (framework choice, architecture, when to ship a phase)
- Exploring **game AI** in a controlled setting (heuristics and optimal play on
  a 3×3 board) as one slice of “AI,” alongside **workflow AI** in the editor

## What gets built (eventually)

Phased plans describe a **client-only web app**: hot-seat play, a computer
opponent at three difficulties, then internet multiplayer via WebRTC—without a
custom game server. Implementation follows the planning docs; application code
lands as each phase becomes active.

## Planning docs

Start here: [docs/planning/index.md](docs/planning/index.md)

| Document | Role |
| -------- | ---- |
| [requirements.md](docs/planning/requirements.md) | Platform, rules, UX, constraints |
| [plan00.md](docs/planning/plan00.md) | Two players, same machine (**active**) |
| [plan01.md](docs/planning/plan01.md) | Human vs computer |
| [plan02.md](docs/planning/plan02.md) | Two players over the network |

## Status

Planning scaffolding is in place; **plan00** (local two-player) is the current
implementation focus. See the status table in
[docs/planning/index.md](docs/planning/index.md) for the source of truth.

## Agents Used

- Composer 2.5 (Fast): All planning.

## License

See [LICENSE](LICENSE).


## Grid9 plan00 delivery

The original status above records the planning baseline. The product owner has accepted plan00. See the planning index for current status.

Two players share a device. X opens. Select an empty cell to place a mark and use **New game** to reset. Run **node preview.mjs** and open the printed loopback address. Run **node --test** for the rules suite. The browser app uses static files with no build step.

### Implementation and evaluation

Composer 2.5 (Fast) performed the original planning, as recorded above. OpenAI Codex implemented Grid9. The editor identified GPT-6.2 Sol with High reasoning during the Canvas redesign. Exact model and reasoning settings for the other implementation sessions and the independent auditor are unavailable.

The implementation used the supplied planning documents and product-owner decisions. The owner evaluated successive visual prototypes and rejected the first notebook redesign before approving the Canvas approach. The owner reported 14 passing automated rules tests, 20 passing manual acceptance checks, and an independent source audit, and formally accepted plan00. The clone also passed all 14 automated rules tests.

According to the project owner, access to the original named repository occurred after implementation and acceptance testing. Integration with the named fork began after that acceptance.


### Production acceptance

Play Grid9 on [GitHub Pages](https://ijon-santos.github.io/tictactoe/).

The product owner approved the published application after all 12 production acceptance checks passed:

- [x] Complete interface rendering.
- [x] Animated blue X marks.
- [x] Animated red O marks.
- [x] Hand and pen animations.
- [x] Occupied-cell rejection.
- [x] Win detection.
- [x] Winning-line rendering.
- [x] Post-win move rejection.
- [x] Draw detection.
- [x] New game functionality.
- [x] Successful operation on a physical Samsung Galaxy S24.
- [x] No browser console errors observed.
