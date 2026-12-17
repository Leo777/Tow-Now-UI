import assert from "node:assert/strict";
import test from "node:test";

import { chatKeyboardLift } from "../src/components/chatKeyboard.ts";

test("android: lifted by the keyboard plus the navigation bar under it", () => {
  assert.equal(chatKeyboardLift("android", 300, 24), 324);
});

test("android without a keyboard, and iOS, are not lifted", () => {
  assert.equal(chatKeyboardLift("android", 0, 24), 0);
  assert.equal(chatKeyboardLift("ios", 300, 34), 0);
});
