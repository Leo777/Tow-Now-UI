import assert from "node:assert/strict";
import test from "node:test";

import { createSheetGate } from "../src/components/sheetGate.ts";

test("the gate is closed while any sheet holds it and clear when the last one lets go", () => {
  const gate = createSheetGate();
  const seen = [];
  gate.subscribe((clear) => seen.push(clear));

  const first = gate.hold();
  const second = gate.hold();
  assert.equal(gate.isClear(), false);
  first();
  assert.equal(gate.isClear(), false);
  second();
  assert.equal(gate.isClear(), true);
  assert.deepEqual(seen, [false, true]);
});

test("letting go twice does not open the gate for another sheet that still holds it", () => {
  const gate = createSheetGate();
  const first = gate.hold();
  const second = gate.hold();
  first();
  first();
  assert.equal(gate.isClear(), false);
  second();
  assert.equal(gate.isClear(), true);
});
