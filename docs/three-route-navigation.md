# Three Route Navigation

## Request and decisions

The mobile app needed a navbar with three routes. The existing destinations were Lifecycle Log (`/`) and Lab Guide (`/explore`). The agreed navigation is a persistent top tab bar across iOS, Android, and web, with a new About destination at `/about`.

## Implementation

- Replaced the platform-specific bottom tabs and separate web tab bar with one shared Expo Router custom tab layout.
- Added the About screen with a short description of Lifecycle Lab and how to interpret its lifecycle observations.
- Styled the active tab with the app theme and exposed its selected state to accessibility services.
- Updated route content safe-area handling and removed extra bottom spacing that reserved room for the former bottom bar.
- Kept the lifecycle provider, existing routes, event behavior, and persistence unchanged.

## Verification

- `npm run lint` — passed.
- `npm run typecheck` — passed.
- `npm test -- --runInBand` — passed: 4 suites, 13 tests.
- `npx expo export --platform ios --platform android --output-dir .expo/native-export` — completed for both platforms.
- Opened the web preview and confirmed the top tabs and About route render; route switching and selected-tab accessibility state are also covered by the navigation test.

The native exports validate bundling. No interactive iOS or Android device review is recorded here.
