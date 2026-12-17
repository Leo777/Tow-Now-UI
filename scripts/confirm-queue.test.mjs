import assert from "node:assert/strict";
import test from "node:test";

import { createConfirmQueue } from "../src/components/confirmQueue.ts";

const request = (title, extra = {}) => ({ title, actions: [], cancelLabel: "Back", ...extra });

test("shows one request at a time; the next waits until the first settles", () => {
  const queue = createConfirmQueue();
  const seen = [];
  queue.subscribe((current) => seen.push(current?.title ?? null));
  const first = request("first");
  const second = request("second");

  queue.show(first);
  queue.show(second);
  assert.deepEqual(seen, ["first"]);
  assert.equal(queue.current(), first);

  queue.settle(first);
  assert.deepEqual(seen, ["first", "second"]);
  queue.settle(second);
  assert.deepEqual(seen, ["first", "second", null]);
});

test("the chosen action runs once; a second tap and the way back are ignored", () => {
  const queue = createConfirmQueue();
  let confirmed = 0;
  let cancelled = 0;
  const action = { label: "Log out", tone: "danger", onPress: () => confirmed++ };
  const shown = request("Log out?", { actions: [action], onCancel: () => cancelled++ });
  queue.show(shown);

  assert.equal(queue.settle(shown, action), true);
  assert.equal(queue.settle(shown, action), false);
  assert.equal(queue.settle(shown), false);
  assert.equal(confirmed, 1);
  assert.equal(cancelled, 0);
});

test("the way back runs onCancel and no action", () => {
  const queue = createConfirmQueue();
  let confirmed = 0;
  let cancelled = 0;
  const shown = request("Cancel?", {
    actions: [{ label: "Yes", onPress: () => confirmed++ }],
    onCancel: () => cancelled++,
  });
  queue.show(shown);

  queue.settle(shown);
  assert.equal(cancelled, 1);
  assert.equal(confirmed, 0);
});

test("a request that is waiting cannot be settled before its turn", () => {
  const queue = createConfirmQueue();
  const first = request("first");
  const second = request("second", { onCancel: () => assert.fail("ran too early") });
  queue.show(first);
  queue.show(second);

  assert.equal(queue.settle(second), false);
  assert.equal(queue.current(), first);
});

test("the sheet is closed before the action runs, so an action may open the next one", () => {
  const queue = createConfirmQueue();
  const follow = request("follow-up");
  const action = { label: "Go", onPress: () => queue.show(follow) };
  const shown = request("first", { actions: [action] });
  queue.show(shown);

  queue.settle(shown, action);
  assert.equal(queue.current(), follow);
});

test("an unsubscribed listener hears nothing more", () => {
  const queue = createConfirmQueue();
  const seen = [];
  const stop = queue.subscribe((current) => seen.push(current?.title ?? null));
  stop();
  queue.show(request("x"));
  assert.deepEqual(seen, []);
});

test("an equal request already shown or waiting is dropped (double tap, effect run twice)", () => {
  const queue = createConfirmQueue();
  let signedOut = 0;
  const make = () =>
    request("Log out?", { actions: [{ label: "Log out", onPress: () => signedOut++ }] });
  const first = make();
  queue.show(first);
  queue.show(make());
  queue.show(request("Other"));
  queue.show(request("Other"));

  queue.settle(first, first.actions[0]);
  assert.equal(queue.current()?.title, "Other");
  queue.settle(queue.current());
  assert.equal(queue.current(), null);
  assert.equal(signedOut, 1);
});

test("the same question can be asked again once the first one was answered", () => {
  const queue = createConfirmQueue();
  const first = request("Log out?");
  queue.show(first);
  queue.settle(first);
  const again = request("Log out?");
  queue.show(again);
  assert.equal(queue.current(), again);
});
