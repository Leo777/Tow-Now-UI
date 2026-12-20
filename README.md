# Tow Now UI

Shared theme, base components and map for the Tow Now customer
(`Tow-Now-Client-App`) and driver (`Tow-Now-Driver-App`) apps.

## Contents

- `theme`, `typography`: the palette, spacing, radii, shadows and text styles from Figma.
- Components: `Button`, `TextField`, `IconButton`, `ListRow`, `BackArrowIcon`,
  `ScreenHeader`, `BottomSheet`, `ChoiceChip`, `Avatar`, `CircleAction`.
- `TextField` takes an optional `prefix` (e.g. `"+48"`): fixed text on the input's line,
  before the value and not part of it; screen readers hear it after the label
  ("Numer telefonu, +48"). Placeholders in every field use `colors.text.placeholder`
  (lighter than labels and typed text, so an example never looks filled in; TOW-268).
- `BottomSheet` is static by default. Pass `expanded` and `onExpandedChange`
  (and optionally `compactContent`) to make it collapsible: a tap on the
  handle toggles it, a vertical drag on the handle snaps it compact or
  expanded. The handle is a button labelled "Show details" / "Hide details".
- Confirmations and notices (one style for both apps): `ConfirmSheet` (controlled; each
  action's `onPress` closes it, only the first tap per opening counts), `ConfirmSheetContent`
  (the same sheet inside your own `Modal`), and `showConfirmSheet()` + one `<ConfirmSheetHost />`
  near the root as a drop-in for `Alert.alert` (one sheet at a time, the rest queue). Actions
  run top to bottom: tone `primary` is the one safe step forward (yellow), `danger` cannot be
  undone (red outline), `default` a plain choice; `cancelLabel` is always the last button.
  Taps in the first 350 ms after opening are ignored, so a double tap on the trigger cannot
  confirm the action that appears under the finger. A screen that shows `ConfirmSheetContent`
  in its own `Modal` calls `useConfirmHostPause(visible)`, so host requests wait until it closes
  (iOS cannot present a second Modal from the root).
- Chat (one screen for both apps, TOW-261): `ChatLayout` draws the header (photo or initials,
  call button), the privacy line, the messages (mine yellow with dark text, "sending" faded,
  "failed" with a tap-to-retry line, or `failedLabel` once read-only), the empty state, the role's quick replies and the field
  with the send button inside (grey until there is text). The app gives it the texts and the
  messages; it keeps the field above the keyboard itself (Android draws edge to edge:
  `chatKeyboardLift`). A second tap on the same quick reply, send or retry within
  `CHAT_REPEAT_GUARD_MS` is dropped (`createRepeatGuard`). `avatar.initials` overrides the
  default initials (first two words of the name).
- `MapTitleBar` (TOW-262): the top of a screen with a title over the map. The round
  button (`leading`, optional `trailing`) and the title in a white pill at least as tall
  as a `nav` IconButton (it grows with the system text size up to 2x). Nothing else
  covers the map. The bar ends at `insets.top + 44` (at most `insets.top + 60` with
  large text).
- Icons drawn from Figma: `MenuIcon`, `CloseIcon`, `ChatIcon`, `PhoneIcon`,
  `SearchIcon`, `PlaceIcon`, `CrosshairIcon`, `RouteGlyph`, `MapLinkIcon`,
  `ChevronRightIcon`, `CheckIcon`, `AddIcon`, `SendIcon` (tinted with `color`); payment marks
  `CardBrandMark`, `CashMark`, `PaymentMethodMark`.
- Map: `MapSurface` (Google Maps with the glossy pickup and dropoff pins, brand-colour route and
  the cab-anchored truck marker, optional "show my location" button via `locate`; always the light
  map style, whatever the phone's theme: on Android the app must apply the `react-native-maps`
  1.20.1 patch that adds `userInterfaceStyle`, see TOW-271), marker components
  (`PIN_SIZE`, `PIN_TIP`) and the map-fit helpers.
- Formatting: `formatPLN`, `formatDistanceKm`, `formatDurationMinutes`,
  `formatClockTime`, `formatPolishPhone`.
- `setUiLocale("pl" | "en")`: the language of the few strings shared
  components render themselves (map fallbacks, the back button label).

The package ships TypeScript source; Metro and `jest-expo` compile it.

## Using it in an app

```json
"@townow/ui": "github:Leo777/Tow-Now-UI#v0.1.0"
```

Apps pin a tag. To release a change: merge it here, tag `vX.Y.Z`, then bump the
tag in each app's `package.json` and run `npm install`.

Jest must transform the package, so add `@townow/ui` to the
`transformIgnorePatterns` allow-list (see the customer app's `jest.config.cjs`).

EAS and CI need read access to this private repository to install it.

## Developing locally

```sh
npm install
npm run typecheck
npm test
```

To try unreleased changes inside an app, pack this repo and install the tarball
there without saving it:

```sh
npm pack --pack-destination /tmp
cd ../tow_now_client && npm install --no-save /tmp/townow-ui-0.1.0.tgz
```
