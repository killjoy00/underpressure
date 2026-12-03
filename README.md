# Under Pressure
How deep are you willing to go?

See [DESIGN.md](DESIGN.md) for the agreed rules. This repository is the standalone iOS, Android and web edition. The Roblox edition is a separate project in [robloxdev/games/under-pressure](https://github.com/killjoy00/robloxdev/tree/main/games/under-pressure).

## First playable prototype
Run with Node 22 or later: `npm start`. Open http://localhost:3000, create a room or practice with seven bots. Friends can join a shared server using a six-digit code. Host starts at three crew or more. The room supports experimental capacity settings of 12, 32 and 100.

`npm test` checks the authoritative rules. The browser uses server timestamps to animate continuously between decision checkpoints. Choices are sent privately and may be changed until the deadline. Six dives and rematches are implemented.

## Platform path
One mobile-first browser client and authoritative Node server; package the client for iOS/Android after configuring a public HTTPS game endpoint and native shell, with shared standalone matchmaking. Roblox uses independent native Roblox servers, but the same design rules.

Prototype only: single-process in-memory rooms and HTTP polling, no accounts, public matchmaking, persistence, moderation, sound, native packaging, deployment, or production load-test yet. Use private playtests; do not expose as a hardened public service. Room capacities are configurable targets, not verified concurrency claims. Next: native packaging, real device multiplayer, public hosting, load tests, spectator reactions, polished animations and audio.
