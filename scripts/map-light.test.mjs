import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

// TOW-271: the apps are light only, so the map must not follow the phone's dark theme.
test("MapSurface asks for the light map style", () => {
  const source = readFileSync(new URL("../src/map/MapSurface.tsx", import.meta.url), "utf8");
  const mapView = source.slice(source.indexOf("<MapView"), source.indexOf("</MapView>"));
  assert.match(mapView, /\n\s+userInterfaceStyle="light"\n/);
});
