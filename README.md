# PipeGuard

A winter pipe freeze prevention companion for homeowners and renters. Enter the overnight low, hours below freezing, where your pipes run, insulation, heating, whether anyone is home, and faucet drip status. PipeGuard scores the freeze risk on a thermometer column, names the window of concern, and turns it into an ordered action plan for tonight.

Small actions before the coldest hour prevent the most expensive winter damage.

## Who it helps

- Homeowners who want to know whether tonight is a drip the faucets night.
- Renters who cannot repipe a wall but can open cabinets, drip faucets and find the shutoff.
- Anyone leaving home during a cold snap who needs the away mode steps.
- Landlords and family members who want a plain words note to send before a freeze.

## Features

- **Thermometer risk score**: a 0 to 100 freeze risk score with a Low, Guarded, High or Severe band, from a transparent on-device model (temperature, hours below freezing, pipe location, insulation, heating, occupancy, drip, shutoff knowledge). Every factor is shown on the detail screen.
- **Window of concern**: the hours that matter most tonight, plus how often to check faucets.
- **Ordered action plan**: a timeline of steps in order, drip faucets, open cabinets, wrap exposed pipes, heat tape safety, shutoff valve, away mode drain steps, disconnect hoses, and what to do if a pipe bursts.
- **Home checklist**: a per pipe location checklist (exterior wall, crawlspace, garage, interior) you can tick off.
- **Saved homes and history**: save regular homes, reuse any past check in one tap, clear history in Settings. Selections start fresh every visit.
- **Plain words coach**: plan, family or landlord note, and tonight checklist drafts, plus questions and answers. Runs as a labelled DEMO on device, or live through the Python backend when connected.
- **Accounts**: welcome gate with Google, email sign up and log in, forgot password, and guest mode for this visit only. Profile editing in Settings. Accounts activate when the Firebase project is configured; until then guest mode works fully.

## Safety note

PipeGuard gives general guidance only. It is not a plumber and not a substitute for professional advice, and its risk score is an estimate from what you enter, not a measurement of your pipes. If a pipe bursts, shut off the main water valve right away and call a licensed plumber. If water is near electrical outlets or wiring, stay clear and call for help.

## Live link

Live web link coming soon. The app is built and verified locally first, then deployed.

## Design

Figma design file: [PipeGuard, Daily App](https://www.figma.com/design/0P73fBmYjr9R9oe96J0jtD) with Tokens and Components plus screen frames. See DESIGN.md for the full screen inventory and distinctness notes.

Identity: warm house, cold night. Deep ink navy and copper warmth on warm off-white, Space Grotesk display type, a flat labeled bottom dock, a vertical thermometer column hero, a timeline action plan, and an icicle melting into a droplet as the refresh motif. Responsive from small phones through foldables and tablets to desktop, with a two pane layout on wide screens.

## Run it

```bash
npm install
npm run web        # web
npm run android    # Android via Expo
npm run ios        # iOS via Expo Go
npm run typecheck  # TypeScript, zero errors expected
npm run lint       # ESLint
npm run test:pipe  # freeze risk engine unit tests
npx expo export --platform web
```

## Tech stack

- React Native and Expo (SDK 58) with TypeScript, one codebase for Android, iOS and web
- expo-router, react-native-reanimated spring motion, expo-blur glass, expo-linear-gradient, react-native-svg thermometer
- Space Grotesk display type via @expo-google-fonts/space-grotesk
- Python serverless backend on Vercel (`api/coach.py`, `api/health.py`) calling Gemini `gemini-3.5-flash-lite` server side with the `GEMINI_API_KEY` environment variable; the key never ships in app code, and the coach falls back to a labelled DEMO engine without it
- Firebase Authentication and Firestore wiring (platform split modules, owner only rules) ready for the app project; guest and local mode until configured
- EAS preview profile for Android APK builds, plus a GitHub Actions APK workflow stamping its release from package.json

## License

MIT License. Copyright (c) 2026 Aryanmouli Cherupalli. See [LICENSE](LICENSE).
