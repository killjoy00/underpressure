# Deep Trouble native distribution
Target identity: `com.rsm.underpressure` (both native platforms), App Store SKU `underpressure-ios`. Keep the existing package/bundle ID and display name.

## Shared portfolio process
The canonical [mobile releases registry and request contract](https://github.com/killjoy00/mobilereleases/blob/main/mobile-releases/RELEASE_REQUESTS.md) is authoritative. The shared signing/publishing infrastructure lives in [EZTrivia](https://github.com/killjoy00/EZTrivia), not this repository. Its existing Apple and Play provider credentials and app-specific request workflows already serve multiple portfolio titles. Do not duplicate secrets here or in the dashboard. Deep Trouble uses Capacitor, not Godot or native Swift-only sources; its own adapters must validate the exact app identity and source SHA. See https://github.com/killjoy00/EZTrivia/issues/215. Until those adapters and actual app records are verified, report the signed release route as unverified, not as missing portfolio credentials.

## Distribution gates
- Browser integration and automated tests pass, followed by Android debug APK and unsigned iOS simulator app.
- Configure the production HTTPS game origin as repository variable GAME_API_URL or the equivalent shared workflow input. Verify /health and cross-device rooms, reconnection, six dives and remote departure. Current standalone server is single-process and in-memory; local load tests do not establish production resiliency. Offline practice remains possible.
- Verify the exact App Store Connect and Google Play records via the existing centralized provider status workflow. Confirm current version/build allocator, store policy forms and app-specific signing access. Never reuse another app's bundle/package or release target.
- Create reviewed Capacitor-specific adapters in EZTrivia using its existing credentials, build exact approved source, produce a signed device archive/AAB, validate signature and bundle/package, and use the existing version allocator. Only request authorized target; do not infer approval for TestFlight, internal, review or production from code merge.
- Keep read-back evidence distinct: built, uploaded, processed, available for testing, submitted, and publicly live.
- The native test builds in this repo produce debug Android APK and unsigned iOS simulator app; neither is a signed store release. The source-only release readiness workflow verifies identity and backend health only. Central status checks are read-only.

## Durable production backend
The edge adapter is implemented in `edge/` with SQLite room recovery, per-room alarms, bearer-token isolation and revision deltas. Use the committed exact live-release receipt only after a verified HTTPS deployment; do not assume local tests establish production readiness. See edge/README.md.
