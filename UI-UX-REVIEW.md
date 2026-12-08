# Deep Trouble UI/UX and accessibility pass

Scope: standalone Capacitor client (web, iOS, Android), exact pre-pass source a9526507f4973df9bbf05403f621b1e6c6197a83. Source inspection, not a physical-device or screenshot review. Companion Roblox pass tracked separately in robloxdev#32.

| Surface | Source finding | Implemented |
|---|---|---|
| Ready room / onboarding | Play choices below settings, wardrobe and career; new-player friction | Move play section above optional customization; describe crew choices; six-digit join validation |
| Timed decisions | Brand header and tall fixed canvas consume phone viewport; no short landscape console | In-game header removed; compact portrait and two-column short-landscape decision layout; large targets, visible scene; new-checkpoint reset of blocking dialogs/scroll |
| Touch / keyboard | Secondary actions frequently 25–42px; weak white focus on cream | Shared 48px target styling for common controls, dark visible focus, focus retention in rebuilt collections, keyboard-operated tabs |
| Visual hierarchy | Success, risk, selected controls partly rely on color; small muted labels | Selected choice checkmark/pressed state; strengthen common text colors and sizing; keep explicit risk/points labels |
| Settings | OS reduced motion only read at creation, saved preference could override it; duplicated settings state | Respect live system reduced-motion preference plus stored preference; synchronize lobby/game sound, haptics and motion states |
| Crew connections | Duplicate admission clicks possible; invalid code sent to backend; generic errors at bottom | Single-flight admissions, bounded fetch, visible validation and reconnect feedback |
| Crew / results / locker | Scrollable panels exist; interaction targets and keyboard semantics uneven | Larger common reactions, locker, crew and settings targets; named modal dialogs, tab navigation and focus preservation |
| Audio / motion | Quiet audio and explicit visual results already present | Keep audio design and haptic defaults; no audio-only new signals |

Reference targets: Apple UI design 44pt, Android 48dp; use 48 CSS px as a WebView design target, not a proven physical device measurement. See https://developer.apple.com/design/tips/ and https://developer.android.com/guide/topics/ui/accessibility/apps. No rules, timings, risk, points, backend, store identity, purchases, or signing changes.

Validation: scripts/usability-smoke.mjs covers six viewports, actual local practice and selection, system reduced motion, keyboard tabs, invalid crew code, geometry and screenshots. Existing 36 rules tests, native build and gameplay/visual tests retained. Screenshots need visual review; real iOS/Android VoiceOver/TalkBack, enlarged system text, safe-area hardware, touch, audio, performance and end-to-end TestFlight device acceptance remain open. A successful Chromium test is not native-device accessibility certification.

## Polish and no-scroll follow-up
Home is a two-by-two play grid with separate game options, join and profile dialogs. The match uses one cabin/exterior/score/chat/rescue/menu region; optional views replace the scene rather than push the decision controls down. Start/rematch comes before the crew roster; round results and logs live in Scores. Remove duplicate warnings, depth ruler, decision rewards, repeated spectator prompts, promotional copy and generated-sounding flavor text. Keep rules, cosmetics, choices, reactions, scoring and game modes available. Add home-fit and auxiliary-panel decision geometry checks across six viewports; native and physical-device acceptance remains separate.

## Submarine immersion and home redesign
Single Dive CTA and four utility destinations, with a live exterior hero rather than a static cabin card. Dive modes, host/join, settings, wardrobe and logbook remain separate. Default active view includes exterior and cabin; exterior-only camera remains available. Scene coordinates derive from public depth and existing deadline progression, never hidden risk. Multiple parallax rock bands, moving water particles, darkening water, lamp cone, nose-down pitch and checkpoint pulse, existing pod ascent and exterior collapse. Audio adds quiet depth-dependent motor in standalone, preserving mute, sample cues and limited music. Existing rules/timers and service identity unchanged. Verify actual rendered home, descent across checkpoints, reduced motion, low-end performance, native touch and audio before release. 
