# UNCOVR on iPhone

## Install a standalone pilot for free

This installs a native Home Screen app with the wallet, rules and illustrations bundled. You can shut down the Mac after installation. [Apple’s free Personal Team provisioning](https://developer.apple.com/help/account/basics/about-your-developer-account) lasts seven days. Reinstall weekly with the same Apple Account on the same Mac.

### One-time setup

1. Install [Xcode](https://apps.apple.com/ca/app/xcode/id497799835) 26.4 or newer and Node 24 LTS (24.3 or newer) on your Mac. Open Xcode to finish installing the iOS tools. Under **Settings → Locations**, select your Xcode version for Command Line Tools. If CocoaPods is missing, install it with `brew install cocoapods` if you use Homebrew.
2. Sign in under **Xcode → Settings → Accounts** with your free Apple Account. Select your Personal Team. If you have no Apple Development certificate yet, open **Manage Certificates → + → Apple Development**.
3. Connect your unlocked iPhone by USB, tap **Trust** and select it in Xcode’s Device Hub. On your iPhone, open **Settings → Privacy & Security → Developer Mode**, enable it, restart and confirm. See [Expo’s illustrated instructions](https://docs.expo.dev/guides/ios-developer-mode/).
4. From the pilot checkout, run the following in Terminal. If you just cloned the repository, you can skip the pull.

```sh
cd ~/Documents/uncovr-pilot/apps/mobile-app
git pull --ff-only
./Install-UNCOVR.command
```

Choose the physical iPhone and your Personal Team if prompted. If iOS asks for trust, verify that the developer is your own Apple Account under **Settings → General → VPN & Device Management**. Open UNCOVR from the Home Screen. Try the first test below with your Mac turned off.

### Weekly renewal

Reconnect the iPhone and double-click **Install-UNCOVR.command** in Finder. Use the same Apple Account and leave the app installed to preserve local data. Export your history first as a precaution. Expo Go and this app each have their own storage.

The launcher builds the current Git commit in a temporary folder. It keeps a random, stable app identifier in `~/Library/Application Support/UNCOVR/personal-app-id` for later installs. No App Store submission or paid account is required. Internet access is needed during installation and to open issuer documents.

## Quick testing in Expo Go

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

Start-UNCOVR.command runs `npm run pilot`. It requires no Supabase configuration or paid API. Wallet settings and up to 100 distinct questions live in local Expo SQLite storage. They do not sync with other devices or the account-backed app.

Use `npm start` with the existing Supabase environment for the normal account flow. The personal build uses a separate app identifier. Regular releases keep the account flow. This branch has no database migrations or store submission.

Run `npm test`, `npx tsc --noEmit`, `npm run lint` and `npx expo install --check` from this folder to check changes.
