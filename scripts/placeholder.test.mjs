import assert from "node:assert/strict";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";
import { register } from "node:module";

register("./ts-resolve.mjs", import.meta.url);
const { colors } = await import("../src/theme.ts");

function luminance(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
const contrast = (a, b) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

// TOW-268: an example in a field must not look like a typed value.
test("placeholder text is clearly lighter than typed text and labels, yet readable", () => {
  const white = colors.surface.base;
  const ph = contrast(colors.text.placeholder, white);
  assert.ok(ph >= 3, `placeholder ${ph.toFixed(2)}:1 on white`);
  assert.ok(contrast(colors.text.muted, white) - ph >= 1, "placeholder must be lighter than labels");
  assert.ok(contrast(colors.text.primary, white) / ph >= 2, "typed text must be at least twice the contrast");
});

function sources(dir) {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return sources(path);
    return /\.tsx?$/.test(name) ? [path] : [];
  });
}

test("every field in the library uses the placeholder colour", () => {
  const root = fileURLToPath(new URL("../src", import.meta.url));
  const offenders = [];
  let inputs = 0;
  for (const file of sources(root)) {
    const src = readFileSync(file, "utf8");
    for (const m of src.matchAll(/<(?:Animated\.)?TextInput\b[\s\S]*?\/>/g)) {
      inputs += 1;
      if (/\bplaceholder=/.test(m[0]) && !/placeholderTextColor=\{colors\.text\.placeholder\}/.test(m[0])) offenders.push(file);
    }
    for (const m of src.matchAll(/placeholderTextColor=(?:\{([^}]+)\}|("[^"]*"|'[^']*'))/g)) {
      if ((m[1] ?? m[2]).trim() !== "colors.text.placeholder") offenders.push(`${file}: ${m[1] ?? m[2]}`);
    }
  }
  assert.ok(inputs >= 2, "found the library's text inputs");
  assert.deepEqual(offenders, []);
});

test("a TextField prefix is read with the field's name and hidden as its own item", () => {
  const src = readFileSync(new URL("../src/components/TextField.tsx", import.meta.url), "utf8");
  assert.match(src, /prefix && fieldName \? `\$\{fieldName\}, \$\{prefix\}`/);
  assert.match(src, /importantForAccessibility="no-hide-descendants"[\s\S]{0,160}testID="text-field-prefix"/);
});

test("the prefix uses the real semibold face and a tap on it focuses the input", () => {
  const src = readFileSync(new URL("../src/components/TextField.tsx", import.meta.url), "utf8");
  const prefixText = src.match(/prefixText: \{([^}]+)\}/)?.[1] ?? "";
  assert.match(prefixText, /fontFamily: fontFamily\.semiBold/);
  assert.doesNotMatch(prefixText, /fontWeight/);
  assert.match(src, /onPress=\{\(\) => inputRef\.current\?\.focus\(\)\}[\s\S]{0,60}testID="text-field-prefix"/);
  assert.match(src, /ref=\{inputRef\}/);
});
