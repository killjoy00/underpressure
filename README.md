# Under Pressure: Deep Trouble
How deep are you willing to go?

See [DESIGN.md](DESIGN.md) for the agreed rules. This repository is the standalone iOS, Android and web edition. The Roblox edition is a separate project in [robloxdev/games/under-pressure](https://github.com/killjoy00/robloxdev/tree/main/games/under-pressure).

## First playable prototype
Run with Node 22 or later: `npm start`. Open http://localhost:3000, create a room or practice with seven bots. Friends can join a shared server using a six-digit code. Host starts at three crew or more. The room supports experimental capacity settings of 12, 32 and 100.

`npm test` checks the authoritative rules. The browser uses server timestamps to animate continuously between decision checkpoints. Choices are sent privately and may be changed until the deadline. Six dives and rematches are implemented.

## Platform path
One mobile-first browser client and authoritative Node server; package the bundled client using Capacitor 8 for iOS/Android; online requires a configured public HTTPS game endpoint, with shared standalone matchmaking. Roblox uses independent native Roblox servers, but the same design rules.

Prototype only: single-process in-memory rooms and HTTP polling, no accounts, server-side persistent match storage, free-text chat, store signing, deployment, or production load-test yet. Use private playtests; do not expose as a hardened public service. Room capacities are configurable targets, not verified concurrency claims. Next: native signing, multiplayer testing with native clients, public hosting, load tests, spectator reactions, polished animations and audio.

## Native test builds

App Store name: **Under Pressure: Deep Trouble**; iOS/Android ID: `com.rsm.underpressure`; iOS SKU: `underpressure-ios`. The in-game wordmark remains Under Pressure. Capacitor 8.6.3 creates a local bundled WebView app, not a remote website wrapper. GitHub Actions Native test builds produces an Android debug APK and unsigned iOS simulator app. Offline practice works without any backend; set repository variable `GAME_API_URL` to a deployed HTTPS origin to enable shared online rooms. No production server, signing credentials or store upload are assumed. The server allows explicit Capacitor WebView origins via `NATIVE_ORIGINS`; the online engine remains server authoritative. Release builds require proper signing, privacy review, production infrastructure and native functional verification on supported simulators, emulators or devices. Physical-device testing is optional supplemental QA, not a release gate. Native projects and generated dist assets are rebuilt by CI from committed config, scripts and client.

## Social game
Select an animal and suit, find a public room or create a private room, and play six dives. Preset messages are public bluffing only; real choices remain private. Escaped crew can cheer or taunt. Last aboard gets a spotlight, an audio cue and an explicit outcome, with no scoring privilege. Live standings show rank movement; the match ends with podium and cosmetic awards. Offline practice features named bots with personalities. Sound, vibration and tutorial controls are included. Online hosting and mobile store signing remain separate.

## Expedition log and rescue deck

Six cosmetic excursion backdrops, reactive animal animation, a rescue deck that tracks escaped players and lets spectators spotlight the remaining crew, and a per-dive scorecard. The device-local logbook preserves cumulative lifetime statistics separately from its 100 recent match cards and tracks duplicate receipts. It migrates retained v1 history, preserves practice/online filters and cosmetic milestones, and cannot reconstruct records previously discarded. Each dive now recognizes its actual round winner (including ties), rather than the cumulative leader. These records do not affect competition. Player appearance remains selectable and the cabin always renders the actual active roster.

## Wardrobe and presentation

Choose from twelve animals, twelve suits, eight headgear options and four escape pod styles in the visual diver locker. The selected appearance is validated and carried in public match snapshots, persisted on the device, and used by the actual crew figures and escape capsules. All looks are cosmetic; no purchase or unlock is required. The ready room has distinct play/host/practice entry points and the escape/implosion animation is richer without changing rules.

Deep dives have no fixed terminal checkpoint: 700 m banks 28, 800 m banks 36, 900 m banks 45, and the ladder continues. The next-descent risk remains 60% from 600 m onward; everyone still aboard shares the same private roll. Escape before resolution to bank points, including when last aboard.

Every dive now privately samples hull fragility (65–135% of baseline risk). Solo Launch awards +1 for a sole deliberate escape; Close Call awards +2 for a deliberate escape on the same checkpoint as an implosion. Bonuses stack and timeout escapes receive base points only. Rescued divers gather in an animated pod party with reactions and a lighter soundtrack.

Audio revision: six actual CC0 acoustic instrument recordings (locally bundled MP3s) and four short original foley WAVs; no recurring air/surf/splash textures. See public/sounds/CREDITS.md. The storybook cabin has warmer trim, padded seat details and more luminous layered ocean art. The underlying game is unchanged.

Quiet mix: single-line guitar, longer rests, no accompaniment or reaction sounds. At most one outcome cue per resolution, with music yielding to important effects. No gameplay changes.

### Earned cosmetics
The standalone locker mirrors the eight new Roblox earned looks and five milestone titles. Original options are unchanged and remain free. Standalone progress is device-local; earned cosmetics are not authenticated online claims or shared with Roblox. On migration from existing lifetime storage, newly tracked Close Call and Solo Launch counters are recovered from retained recent records only; older discarded records are unavailable. Practice and online are labeled separately; the midnight suit requires online expeditions. No scoring, timers or risk changes.
