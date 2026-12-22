# UNCOVR on iPhone

Use the current [Expo Go](https://apps.apple.com/ca/app/expo-go/id982107779) with SDK 58 support, a free Expo account, and Node 24 LTS (24.3 or newer). Use a trusted Wi-Fi network for both devices.

1. From this folder on macOS, run `./Start-UNCOVR.command`. On the first run it installs the locked dependencies and prompts for Expo sign-in if needed.
2. Sign into the same Expo account on the iPhone. Scan the Terminal QR code using Camera and allow local network access.
3. Keep the Mac awake with Terminal open while testing. Press Control+C to stop. Double-click `Start-UNCOVR.command` in Finder to start again.

[Expo Go connection help](https://docs.expo.dev/get-started/start-developing/)

## First test

- Open **My Wallet** and confirm the three card illustrations. Turning off a card should remove its benefits from both search and the **Benefits** list.
- Try “Can I finance $600 at Canadian Tire?”, “My flight was delayed 5 hours. What can I claim?” and “Who do I call for a flat tire?” Open each result, review conditions and follow its official source link.
- Bookmark a benefit and rate an answer. Reopen the project and check **Benefits → Saved** and **History**. History can be paused, shared or cleared. Avoid putting personal information or card numbers in the questions. Export the log before deleting Expo Go or clearing app data.

## Scope

The pilot uses native Expo Router screens, a local rule engine and a dated snapshot of 30 benefits. Artwork is illustrative. Match the card variant and check current issuer terms before relying on any answer. An unanswered question can indicate a gap in this catalog. Links to documents need internet access.

The launcher runs `npm run pilot`. It requires no Supabase configuration or paid API. Wallet settings and up to 100 distinct questions live in local Expo SQLite storage. They do not sync with other devices or the account-backed app.

Use `npm start` with the existing Supabase environment for the normal account flow. Pilot mode is development-only. This branch has no database migrations or store submission.

Run `npm test`, `npx tsc --noEmit`, `npm run lint` and `npx expo install --check` from this folder to check changes.
