# Under Pressure — Game Design Document

*How deep are you willing to go?*

**Status:** Initial game vision (v0.1). Core gameplay rules are specified; balance, timing and lobby capacities are provisional.

## 1. Vision

Under Pressure is a fast-paced online multiplayer social party game combining push-your-luck, bluffing and chicken. Players share a submarine that continuously descends into the ocean. The deeper they travel, the more points they can earn, but at an unknown depth the submarine will implode. Escape to bank your points, or risk everything to outlast your friends.

The game should take 30 seconds to explain, be playable with one thumb and be entertaining whether you are aboard or watching others tempt fate.

**Design pillars:** Simple rules. Dramatic decisions. Unpredictable friends. Continuous motion. Short matches. Readable competition at any lobby size.

## 2. Players and modes

Do not hard-code a ten-player limit. Each active player makes one binary decision per turn, so larger rooms do not require longer turns.

| Mode | Proposed players | Experience |
| --- | ---: | --- |
| Party | 3–12 | Private games with friends, personal rivalries and bluffing. |
| Multiplayer | 13–32 | Larger competitive public or private lobbies. |
| Mega Dive | 33–100 | Large-scale survival competition, with a shrinking crew and dramatic final survivors. |

Use configurable room limits and one shared rules engine. Aim to validate 32-player matches in the first online implementation and design for 100-player matches from the beginning. Load-test larger rooms before advertising their capacity. These are initial targets, not verified limits or permanent caps.

Support private rooms with invite links or join codes and public matchmaking. Public games should be able to start without filling a room to maximum capacity.

## 3. Match structure

- Six independent dives per match; target approximately five minutes total; shorter matches are fine. No balance tuning or extra playtesting is needed before building the social game.
- Everyone begins each dive aboard the same submarine, regardless of their prior result.
- Each dive starts at a safe shallow depth. The sub descends through progressively more dangerous zones.
- Each active player secretly chooses **STAY ABOARD** or **ESCAPE** during each decision window and can change their selection until the deadline.
- Escaping banks the current safe depth's reward. Staying risks everything earned in that dive for the opportunity to go deeper.
- Every risky checkpoint has a single private, independent implosion roll shared by all players still aboard. No fixed final checkpoint or advance warning.
- Players can bluff, make promises and pressure one another throughout the dive.
- Highest cumulative points after six dives wins. Equal scores share a placing in the initial rules.

## 4. Live-feeling turn-based gameplay

The mechanics are simultaneous and turn-based, but the presentation feels continuous and real-time. The submarine never stops moving while players make decisions.

Each depth zone provides a short, fixed decision window (initial target: 5–8 seconds). The submarine visibly travels toward the next checkpoint. A moving depth gauge and countdown communicate exactly when choices lock. Both buttons communicate the current escape reward and the reward available if the next depth is safe.

At the checkpoint boundary, choices resolve simultaneously. Escape pods launch, the crew count falls and the submarine either continues descending or implodes. Reveal animations blend into the descent rather than interrupting it with a static results screen.

The server owns the deadline; devices animate between authoritative state updates. Players can change their decisions until the deadline. Show the provisional selection and acknowledgement clearly. For the prototype, if no valid selection is received, default to ESCAPE at the current safe depth. This timeout rule is provisional; missing or disconnected players must never stall a room.

## 5. Scoring and risk

Points increase progressively. These are initial balance targets, not finalized values.

| Safe depth | Escape points | Conditional chance of implosion at next checkpoint |
| --- | ---: | ---: |
| 100 m | 1 | 0% |
| 200 m | 3 | 5% |
| 300 m | 6 | 10% |
| 400 m | 10 | 25% |
| 500 m | 15 | 40% |
| 600 m | 21 | 60% |
| 700 m | 28 | 60% |
| 800 m | 36 | 60% |
| 900 m | 45 | 60% |
| 1,000 m | 55 | 60% |
| Deeper | Add the next increment | 60% |

Owner decision: remove the absolute failure boundary. Every 100 m checkpoint remains bankable, with points n(n+1)/2 at checkpoint n (depth = 100n m). The baseline next-descent risk is 60% from 600 m onward. Each dive samples a secret fragility multiplier uniformly from 0.65 to 1.35 (39–81% deep-water risk), independently of previous dives. The first crossing remains safe. After escape choices resolve, use one private random roll for the remaining crew at each risky crossing, equivalent in distribution to an unbounded hidden failure depth. No checkpoint has a 100% failure chance. Risk never depends on the number of players or their choices; no future outcome is communicated to clients. Exact risk percentages need not be displayed.

- **Escape:** Bank the points at the current safe checkpoint.
- **Stay aboard:** Continue to the next checkpoint. If safe, the potential escape reward increases.
- **Last aboard:** Keep playing. The last player may continue riding the submarine as deep as they dare, choosing STAY or ESCAPE at every checkpoint. No automatic escape, guaranteed points, protection or change in risk. A deliberate last-aboard escape qualifies for the same +1 Solo Launch rule as any sole launch.
- **Implosion:** Every player still aboard scores zero for that dive, including a lone remaining player. Previously escaped players retain their banked points. Prior dives' scores are unaffected.
- **Everyone escapes:** The dive ends and every remaining player banks the normal points. No artificial last survivor.

### Resolution order

At the start of a decision window, D is the current safe checkpoint and the sub is visibly traveling toward the next checkpoint.

1. At the deadline, lock every aboard player's latest valid choice.
2. Resolve all ESCAPE choices simultaneously and bank points for D.
3. If nobody remains aboard, end the dive.
4. Otherwise, cross the next checkpoint. If the shared private roll triggers an implosion, award zero for this dive to every player still aboard and end the dive.
5. If the checkpoint is safe, update the available reward and open the next decision window, even when only one player remains aboard.

Example: At 500 m, two players remain. One escapes and banks 15 points. The other stays. If the submarine safely reaches 600 m, the last player can escape for 21 or risk another descent. If they stay and the sub implodes at 700 m, they get zero. Last aboard is a dramatic situation, not a separate scoring privilege; a sole deliberate launch earns +1 under the same universal rule. A deliberate escape immediately before an implosion also earns +2.

Resolve all choices as a batch, independent of network arrival order. The last player cannot bypass the implosion or receive points for an unsafe checkpoint.

## 6. Social and spectator experience

A dive should become more dramatic as the crew thins out. In a 100-player match, watching the crew count fall from 100 to 60 to 23 to 8 to 2 is part of the entertainment.

- Escaped players remain in the match and watch the submarine continue in real time. They can see the depth, remaining players, banked round scores and reactions, but not unrevealed decisions.
- Small rooms emphasize individual crew members and reactions. Large rooms emphasize aboard/escaped counts, compact standings and selected avatars rather than rendering every crew member at full size.
- As the number of aboard players shrinks, spotlight the final few crew members and ultimately the lone holdout.
- Give spectators expressive emotes and reactions. Support friends talking and bluffing; use rate-limited emotes/preset messages for large public rooms initially rather than making unrestricted public voice chat a requirement.
- Return every player to the next dive automatically after a brief score reveal. Avoid eliminating someone from the entire match early.

## 7. Art and audio direction

Colorful, expressive, cartoon-style submarine interiors and customizable crew members. Comedic disaster, not realistic horror.

The submarine should feel alive: moving ocean scenery through the portholes, a descending exterior view, bobbing crew, wobbling fixtures, rattling pipes, warning lights, growing cracks, sprays of water, escalating alarms and increasingly frantic music. Escape pods should visibly launch and the implosion should be a dramatic stylized payoff.

The deeper the dive, the stronger the audiovisual pressure. Flavor animations should not reveal the exact hidden failure checkpoint. Never rely on color or audio alone to communicate a deadline or a gameplay-critical state. Offer reduced-motion and audio controls.

The core interface is mobile-first: large STAY and ESCAPE buttons, depth and deadline prominently visible, current reward, next safe reward, aboard count and a compact leaderboard. Scale layouts to tablets and desktop without changing the mechanics.

## 8. Multiplayer implementation principles

- Server-authoritative match state, private checkpoint implosion rolls, deadlines, decision validation, score ledger and round resolution.
- One decision per player per checkpoint (latest accepted choice wins); include match/dive/turn identifiers to reject stale or duplicated input.
- Publish shared state and batched outcomes rather than broadcasting each private decision. Never reveal choices before the deadline.
- Clients interpolate visuals locally from authoritative phase timestamps; the game does not require a server physics update for every animation frame.
- Reconnect to a current match snapshot and score ledger; expired decisions cannot be replayed. New arrivals may spectate but cannot enter an ongoing competitive match as active players.
- Test simultaneous escapes, last-player continuation, lone-player escape, lone-player implosion, all-player implosion, missed deadlines, reconnects, duplicate messages, and 3-, 12-, 32- and 100-player rooms.
- Measure server deadline accuracy, message volume, result delivery latency and mobile rendering performance before increasing advertised lobby sizes.

## 9. Initial scope and playtesting

Build the full core loop first: lobby and join code, synchronized live descent, secret simultaneous choices, scoring, last-player continuation, spectator mode, six-dive standings and rematch. Prioritize animation and sound from the first playable prototype.

Do not add character abilities, inventories, complicated objectives or gameplay-affecting power-ups at launch. Player-selectable animal identity and suit colors are required in the first complete game. Additional cosmetic submarine looks can expand later without altering fair competition.

Keep the existing six-dive scoring, conditional implosion hazards and 6.5-second decision windows. Match length is acceptable; defer balance tuning until requested. Prioritize finishing the experience over expanding test infrastructure.

The goal is not to make the submarine simulation complicated. The goal is to make choosing whether to stay an unforgettable social moment.

## Approved visual direction (December 2, 2026)

Whimsical, clean matte-color submarine interior with large panoramic windows and tiered benches. Use a plain typographic wordmark, not glossy promotional lettering or steampunk brass. Animal divers have recognizable species silhouettes (otter, axolotl, cat, frog, penguin, rabbit, pufferfish and crab), consistent identity by player ID and simple reactions. Every active player, including an actual practice bot, has exactly one visible seated character. No capped display, generic extra figures, or '+N' placeholders in the cabin; adapt columns, rows and scale for up to 100. Escaped players leave the cabin and remain spectators. The roster identifies players individually. Keep existing decisions, deadlines, scoring and hidden failure rules unchanged.

## Required gameplay experience (owner decision, December 2, 2026)

**Last aboard is a must.** When the crew drops to one active player, immediately spotlight the actual remaining animal, show their name and current bankable reward, bring in a solo musical cue, intensify the pressure animation, and give all escaped/lost players a clear way to cheer, taunt or bluff. Keep the decision controls available for the lone diver. Make their eventual escape or implosion an unmistakable shared payoff. No bonus, immunity, automatic escape, extra turn, or scoring change.

**Player identity is a must.** Let each player choose their named animal species and suit color before joining, keep that identity throughout the match and on reconnect, and show it in the cabin, standings and end-of-match results. One distinct character for each real active player or actual bot, never a decorative crowd. Cosmetics never affect scores or risk.

Ship the social loop: preset, rate-limited reactions and bluff messages that are explicitly not actual choices; interactive spectators; compact live standings with a rank-change recap between dives and a final winner celebration; humorous awards that do not affect scores; bot personalities; brief optional how-to-play guidance; public queue with automatic start once enough people are present; private room size and identity controls; animated descent, escape and implosion, escalating original audio, mute/reduced-motion and optional haptics. Preserve the private simultaneous decision contract and existing balance. Aim to build these features now, not add balance studies or infrastructure work.

### Expedition identity and spectator deck

Keep a per-dive result ledger, including escape depth, earned points, implosion and last-aboard outcomes. Present the six-dive scorecard and a device-local personal logbook with explicitly distinguished practice and online results. Milestones are cosmetic records, not rewards that affect the game. Escaped players can follow individual remaining divers and see the rescue deck of banked scores; always preserve exactly one character per occupant in the submarine. Keep the last player automatically spotlighted.

### Expanded wardrobe and ready room

Twelve selectable animals (including seal, shark, turtle and octopus), twelve suit colors, eight accessory choices and four distinct escape pod designs. All 4,608 combinations are cosmetic and freely selectable. Provide an actual visual locker, live preview, randomize button, and persistence of the chosen look. Keep the match layout exactly one character per actual occupant. Escape capsules inherit the resolved diver's identity and selected pod. The main ready room emphasizes public game, private party and solo practice; do not add scoring advantages or mandatory progression gates.

### Expressive emotes and victory collection

Keep bluff messages separate from eight expressive emotes (wave, dance, salute, facepalm, heart, cry, flex and yawn). These public, rate-limited cosmetics must never signal the authoritative private decision automatically. Add six victory animations, including free Confetti Splash, Bubble Burst (one match), Captain's Salute (first place/tie), Abyssal Glow (600m escape), Last Aboard (solo escape), and Coral Carnival (ten matches). Practice counts. Preview locked animations; equip only earned ones. Browser/mobile collections are personal device-local and cannot establish online entitlement. No effects on balance, scoring, timers or matchmaking.

### Required tension polish (owner approval)

Show five depth-driven hull stages from shipshape to severe buckling: progressively branching window cracks, wobbling pipes and hull ribs, spreading water jets and warm flashing alarm lamps. Never encode future failure in audiovisual cues. Enlarge and spotlight the final four, final three and head-to-head survivors before the solo finale, with named competitors and distinct music stings; no new mechanic. Original playful plucks, bubbles, creaks, comical escape and implosion cues and an escalating musical pulse replace generic electronic beeps. Keep mute and reduced motion.

### Second art and sound direction pass (owner feedback, Dec 3)

Use the approved reference's panoramic cyan ocean, warm ceiling lamps, rounded teal tiered cushions, expressive toy-like characters, and chunky green/coral decision buttons while keeping a simple wordmark and actual animal identities. Richer illustrated shading and distinct faces replace flat utilitarian shapes. The cabin remains the main view, with a live secondary exterior camera below the decision controls showing descent, resolved escape pods and collapse. Audio uses original short resonant mallet, plucked-string, bass, wood, bubble, creak and water samples with rounded attacks, low-pass filtering and light room ambience instead of robotic pings. Mute, low-motion, secret decisions and every existing score and hazard remain unchanged.

Review of the captured storybook pass: relocate the depth/hull instrument above the cabin so no readout sits on a character nameplate, enrich bright-window reef silhouettes and large friendly sea life, and clarify the next safe reward on the stay button (always show the next bankable checkpoint reward). Outside scenery is not crew and never affects the hidden hazard.

### Unbounded descent (owner decision)

There is no forced 800 m implosion or other guaranteed terminal depth. Preserve the existing six-dive match, timing and shallow reward/risk schedule. Keep the 60% deep-water baseline indefinitely and continue the triangular reward ladder. The subsequent owner-approved incentive pass varies this baseline by private per-dive fragility and adds escape bonuses.

### Owner-approved escape incentives and variable hull risk

A deliberate escape earns +1 Solo Launch when it is the only escape at that checkpoint (including last aboard). Every deliberate escape on the same checkpoint as a shared implosion earns +2 Close Call. Bonuses stack, are applied only after the simultaneous batch resolves, and are included once in match totals and the dive ledger. Timeout escapes receive base points only; previously launched pods never earn a retroactive bonus. Each dive privately samples a uniform fragility multiplier from 0.65 to 1.35 and multiplies the existing conditional risks by it. The opening crossing stays safe; deeper risk never reaches 100%. The multiplier and future rolls are not in public snapshots; visual damage remains tied to depth. The rescue-pod party shows the actual escaped crew, their customized pods and public emotes, provides direct party reactions, and plays a lighter musical motif. No prediction or scoring opportunity is added for spectators.

### Acoustic and storybook polish — owner feedback
Remove all recurring wave, air and splash beds. Use bundled CC0 recordings of real nylon guitar and upright piano, a gently swung chamber-music arrangement with warm chords, original short non-noise wood/pop/creak/whump foley, and event-only damage audio. Mute stops existing voices. Avoid both wave noise and metallic pings. Render softly rounded window trim, painted warm colors, layered sunlit caustics and a ray, stitched plush cushions and improved faces. No gameplay changes.

### Quiet acoustic mix
Owner feedback: remove audio clutter. Use a sparse monophonic fingerstyle guitar melody with rests and no accompaniment; no ambient or emote audio. One mutually exclusive outcome cue; stop/duck music before effects, use only one quiet last-second warning when undecided, occasional single creak on depth-stage transitions, no survivor or dive-start stingers. Final results take precedence over simultaneous outcome cues. Keep real acoustic assets and gameplay unchanged.

### Cash-out presentation
Keep all rules and quiet acoustic audio unchanged. A personal score ticket beside the decision area shows actual banked depth, earned base and bonus points, and an explicit zero outcome preserving earlier scores. Display resolved escape names/count and lost count without any pre-lock information; label the amount at risk on Stay. Respect reduced motion.

Smooth seating transitions as the crew shrinks; one animal per occupant throughout. Decorate the rescue party with bright pennants and floating cushions and show six rescued divers at a time, with full rescued roster and page controls still available. No new audio layers.

### Playable first dive
The optional first dive uses an isolated one-round Match engine with Pebble and Fin: first launch at 100m, safe crossings at 100 and 200m, scripted collapse crossing from 300m. The player retains full secret-choice and timeout behavior, receives guided prompts for stay, escape, risk, bonuses and the rescue pod party; the route is explicitly training-only and never contributes to records or unlocks. Completing or replaying training does not modify competitive state, probabilities or timing.

### Character art
Give each of the twelve animal species a distinct sculpted head silhouette and facial layout, with rounded ears/tufts/spines, layered muzzles, big expressive eyes, subtle freckles, stripes, sucker details, and soft costume stitching. Apply to the main scene, portraits, rescue party and cosmetics preview using the same renderer. Retain all existing cosmetics and exact roster-to-character mapping.

### Six destination environments and resolved cinematics
Give every dive a distinct illustrated world: sunlit kelp forest and ray, candy coral and anemone garden, striped-awning sunken diner, pastel jelly lantern parade, rock arch and crystals, and a friendly giant whale among bioluminescent motes. Depth darkens each palette independently of hidden risk. Cabin and exterior use the same world. After a resolved escape, each real pod eases out of the hatch, rises with a curved bubble trail, and highlights the local diver. A resolved implosion compresses the exterior hull into a soft bubble cloud while water washes across the cabin. Keep effects nonblocking, no additional audio, no flashing, and static presentation for reduced motion. Neither cinematics nor palette communicate an upcoming outcome.

### Interactive crew lounge
In party lobbies and rematches, the actual connected roster has personal animal portraits (first 12; all remaining players listed), host/bot labels, player count, explicit party code and share/copy controls, quick locker access and a friendly wave. Public rooms and offline practice have appropriate distinct guidance. The lounge disappears during decisions, and training is isolated. The real browser smoke test checks the live joining roster and wave from a second authenticated client. No scoring or hidden risk changes.

### Round intermission
Twenty seconds between completed dives (five intermissions per six-dive expedition). Decision windows remain 6.5 seconds. No intermission after the last dive or the single-dive training lesson.
