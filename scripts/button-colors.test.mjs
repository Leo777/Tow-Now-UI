import assert from "node:assert/strict";
import test from "node:test";

import { register } from "node:module";

register("./ts-resolve.mjs", import.meta.url);
const { buttonColors } = await import("../src/components/buttonColors.ts");
const { colors } = await import("../src/theme.ts");

function luminance(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
function contrast(a, b) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}
// A transparent button sits on the page; the apps' pages are white or near-white.
const surface = (bg) => (bg === "transparent" ? colors.surface.base : bg);
const VARIANTS = ["primary", "danger", "secondary", "ghost"];

test("a switched-off button's label meets WCAG AA (4.5:1) in every variant", () => {
  for (const variant of VARIANTS) {
    const { backgroundColor, color } = buttonColors(variant, true);
    for (const page of [surface(backgroundColor), ...(backgroundColor === "transparent" ? [colors.surface.muted] : [])]) {
      const ratio = contrast(color, page);
      assert.ok(ratio >= 4.5, `${variant}: ${color} on ${page} is ${ratio.toFixed(2)}:1`);
    }
  }
});

test("a switched-off filled button is grey and flat, never a faded or pale yellow", () => {
  for (const variant of ["primary", "danger"]) {
    const off = buttonColors(variant, true);
    assert.equal(off.backgroundColor, colors.surface.disabled);
    assert.notEqual(off.backgroundColor, buttonColors(variant, false).backgroundColor);
    assert.notEqual(off.backgroundColor, colors.brand.primarySoft);
    assert.equal(off.raised, false);
  }
});

test("a switched-off secondary button is the same flat grey as a filled one (TOW-278)", () => {
  const off = buttonColors("secondary", true);
  assert.equal(off.backgroundColor, colors.surface.disabled);
  assert.equal(off.color, colors.text.disabled);
  assert.equal(off.raised, false);
  // An invisible border (same colour as the fill) keeps the button the same size as when it works.
  assert.equal(off.borderColor, colors.surface.disabled);
  assert.equal(buttonColors("secondary", false).borderColor, colors.border.default);
});

test("a switched-off text-only (ghost) button stays text-only, muted", () => {
  const off = buttonColors("ghost", true);
  assert.equal(off.backgroundColor, "transparent");
  assert.equal(off.color, colors.text.muted);
});

test("every variant looks different switched off than on: label colour, and fill where it has one", () => {
  for (const variant of VARIANTS) {
    const on = buttonColors(variant, false);
    const off = buttonColors(variant, true);
    assert.notEqual(off.color, on.color, `${variant} label`);
    if (on.backgroundColor !== "transparent") {
      assert.notEqual(off.backgroundColor, on.backgroundColor, `${variant} fill`);
    }
  }
});

test("buttons that work keep today's colours", () => {
  assert.deepEqual(buttonColors("primary", false), {
    backgroundColor: colors.brand.primary,
    color: colors.text.primary,
    raised: true,
  });
  assert.equal(buttonColors("danger", false).backgroundColor, colors.feedback.danger);
  assert.equal(buttonColors("secondary", false).color, colors.text.primary);
  assert.equal(buttonColors("ghost", false).color, colors.text.primary);
});

test("Button takes its switched-off look from buttonColors and never fades", async () => {
  const { readFile } = await import("node:fs/promises");
  const source = await readFile(new URL("../src/components/Button.tsx", import.meta.url), "utf8");
  assert.match(source, /buttonColors\(variant, isDisabled\)/);
  assert.doesNotMatch(source, /opacity\s*:\s*0\.\d+[^}]*\}[^]*isDisabled\s*\?/);
  assert.doesNotMatch(source, /isDisabled\s*\?\s*styles\.disabled/);
});
