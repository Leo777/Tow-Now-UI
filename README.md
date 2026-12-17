# Tow Now UI

Shared theme, base components and map for the Tow Now customer
(`Tow-Now-Client-App`) and driver (`Tow-Now-Driver-App`) apps.

## Contents

- `theme`, `typography`: the palette, spacing, radii, shadows and text styles from Figma.
- Components: `Button`, `TextField`, `IconButton`, `ListRow`, `BackArrowIcon`,
  `ScreenHeader`, `BottomSheet`, `ChoiceChip`, `Avatar`, `CircleAction`.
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
- Icons drawn from Figma: `MenuIcon`, `CloseIcon`, `ChatIcon`, `PhoneIcon`,
  `SearchIcon`, `PlaceIcon`, `CrosshairIcon`, `RouteGlyph`, `MapLinkIcon`,
  `ChevronRightIcon`, `CheckIcon`, `AddIcon`; payment marks `CardBrandMark`,
  `CashMark`, `PaymentMethodMark`.
- Map: `MapSurface` (Google Maps with the glossy pickup and dropoff pins, brand-colour route and
  the cab-anchored truck marker, optional "show my location" button via `locate`), marker components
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
