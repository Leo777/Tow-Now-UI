import assert from "node:assert/strict";
import test from "node:test";

import { CHAT_REPEAT_GUARD_MS, createRepeatGuard } from "../src/components/chatGuard.ts";

test("a double tap on the same quick reply sends once", () => {
  const allow = createRepeatGuard();
  assert.equal(allow("chip:Jestem w drodze", 1_000), true);
  assert.equal(allow("chip:Jestem w drodze", 1_200), false);
});

test("the same text after the window goes through again", () => {
  const allow = createRepeatGuard();
  assert.equal(allow("chip:Dziękuję", 0), true);
  assert.equal(allow("chip:Dziękuję", CHAT_REPEAT_GUARD_MS), true);
});

test("a different reply right after goes through", () => {
  const allow = createRepeatGuard();
  assert.equal(allow("chip:Jestem w drodze", 0), true);
  assert.equal(allow("chip:Jestem na miejscu", 100), true);
  // ...and the first one again is a new tap, not a repeat of the last.
  assert.equal(allow("chip:Jestem w drodze", 200), true);
});

test("a dropped repeat does not extend the window", () => {
  const allow = createRepeatGuard(1_000);
  assert.equal(allow("send:ok", 0), true);
  assert.equal(allow("send:ok", 900), false);
  assert.equal(allow("send:ok", 1_000), true);
});
