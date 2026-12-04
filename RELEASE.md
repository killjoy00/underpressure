# Deep Trouble native distribution
Target identity: `com.rsm.underpressure` (both native platforms). Existing package and bundle ID must not be changed. App Store SKU is `underpressure-ios`. Keep existing display name and current gameplay.

## Distribution gates
- Browser integration and all automated tests pass, followed by Android debug APK and unsigned iOS simulator app.
- Configure the production HTTPS game origin as repository variable GAME_API_URL. Verify /health and real cross-device room create, join, reconnection, six-dive match, and remote departure. Current standalone server is single-process and in-memory; do not claim production resiliency or horizontally scalable matchmaking from local load tests.
- Create/verify App Store Connect and Google Play records for this exact identifier. Confirm no existing build/version-code collision. Complete age/content rating, privacy/data safety declarations, support URL and store screenshots; do not invent answers.
- Repository credentials for signing and internal distribution (store secrets only; never commit private material): ANDROID_KEYSTORE_BASE64, ANDROID_KEY_ALIAS, ANDROID_STORE_PASSWORD, ANDROID_KEY_PASSWORD, GOOGLE_PLAY_SERVICE_ACCOUNT_JSON; IOS_DISTRIBUTION_P12_BASE64, IOS_DISTRIBUTION_P12_PASSWORD, IOS_PROVISIONING_PROFILE_BASE64, APP_STORE_CONNECT_KEY_P8, APP_STORE_CONNECT_KEY_ID, APP_STORE_CONNECT_ISSUER_ID; variable APPLE_TEAM_ID. If organization has existing signing conventions, map to these explicit names or adapt the workflow.
- Native store release readiness workflow reports only whether those inputs are configured and whether the HTTPS health check responds. It does not confirm certificates are valid, app records exist, or submit anything.
- Build signed Android App Bundle (AAB) with the app's existing upload key; validate bundle signature and increasing versionCode. Upload to Google Play internal testing first. Build signed iOS device archive using the existing Apple Distribution certificate and matching App Store provisioning profile; export App Store Connect IPA and upload to TestFlight. Verify actual uploaded package/bundle and build numbers, device installation, and playtest before production review.
- Keep all store distribution operations scoped to Deep Trouble. Never reuse another game's bundle IDs, release tracks, upload keys or app records.

## Current automated artifacts
Debug Android and iOS simulator builds are test artifacts only, not signed store releases. See Native test builds workflow. Store submission requires authenticated store access and valid signing configuration.
