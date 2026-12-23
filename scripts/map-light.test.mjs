import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

// TOW-271: the apps are light only, so the map must not follow the phone's dark theme.
test("MapSurface asks for the light map style", () => {
  const source = readFileSync(new URL("../src/map/MapSurface.tsx", import.meta.url), "utf8");
  const mapView = source.slice(source.indexOf("<MapView"), source.indexOf("</MapView>"));
  assert.match(mapView, /\n\s+userInterfaceStyle="light"\n/);
});

// react-native-maps 1.29 skips the map colour scheme when a liteMode prop is passed at all
// (android fabric MapViewManager.optionsForInitialProps), so the map would follow the phone again.
test("MapSurface never passes liteMode", () => {
  const source = readFileSync(new URL("../src/map/MapSurface.tsx", import.meta.url), "utf8");
  assert.doesNotMatch(source, /liteMode/);
});

// TOW-291: the route line is mounted with no points until a route arrives. react-native-maps
// 1.29 sets Android spans from strokeColors, and Google Maps throws on a line without points.
test("the always-mounted route line sets no strokeColors", () => {
  const source = readFileSync(new URL("../src/map/MapSurface.tsx", import.meta.url), "utf8");
  const overlay = source.slice(source.indexOf("export function TowRouteOverlay"), source.indexOf("function GoogleMarker"));
  assert.match(overlay, /<Polyline/);
  assert.doesNotMatch(overlay, /strokeColors=/);
});
