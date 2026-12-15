import { test } from "node:test";
import assert from "node:assert/strict";
import { analyze, example } from "./engine.mjs";

test("Shortest bypass despite a cycle", () => {
  const input = structuredClone(example);
  const r = analyze(input);
  assert.equal(r.gaps.length, 1);
  assert.equal(r.gaps[0].choices, "Hurry to court");
  assert.equal(r.reachability.at(-1).reachable, false);
});

test("Removing the bypass or supplying initial knowledge closes the gap", () => {
  const input = structuredClone(example);
  input.choices.splice(2, 1);
  assert.equal(analyze(input).gaps.length, 0);
  input.settings[0].known = "Key";
  input.choices = [];
  assert.equal(analyze(input).gaps.length, 0);
});

test("A scene cannot teach its prerequisite on entry", () => {
  const input = structuredClone(example);
  input.scenes[0].requires = "Case";
  const gap = analyze(input).gaps.find((g) => g.scene === "Entry");
  assert.equal(gap.steps, 0);
});

test("All choice destinations must exist", () => {
  const input = structuredClone(example);
  input.choices[0].to = "Courtyard";
  assert.throws(() => analyze(input), /destination/);
});

test("Identical labels at one scene have distinct witness row numbers", () => {
  const x = structuredClone(example);
  x.choices.push({ from: "Entry", to: "Draft ending", label: "Hurry to court" });
  const result = analyze(x);
  assert.deepEqual(
    result.gaps.map((g) => g.choiceRows),
    ["3", "5"],
  );
  assert.equal(result.duplicateLabels[0].firstRow, 3);
  assert.equal(result.duplicateLabels[0].row, 5);
});

test("Find every bypass including two choices with identical labels", () => {
  const x = structuredClone(example);
  x.choices.push({ ...x.choices[2] });
  const r = analyze(x);
  assert.deepEqual(
    r.repairs.map((v) => [v.clue, v.choiceRow]),
    [
      ["Key", 3],
      ["Key", 5],
    ],
  );
  assert.equal(r.gaps.length, 1);
});
test("The opening blocks downstream repairs until the requirement is supplied", () => {
  const x = structuredClone(example);
  x.scenes[0].requires = "Key";
  x.scenes[0].teaches = "Case | Key";
  assert.deepEqual(
    analyze(x).repairs.map((r) => [r.destination, r.choiceRow]),
    [["Entry", ""]],
  );
  x.settings[0].known = "Key";
  assert.equal(analyze(x).repairs.length, 0);
});
test("Cycles do not duplicate the first repair and a later requirement stays a witness", () => {
  const x = structuredClone(example);
  x.choices.push(
    { from: "Trial", to: "Draft ending", label: "Appeal" },
    { from: "Entry", to: "Entry", label: "Again" },
  );
  x.scenes[3].requires = "Key";
  const r = analyze(x);
  assert.deepEqual(
    r.repairs.map((v) => v.destination),
    ["Trial"],
  );
  assert.deepEqual(
    r.gaps.map((g) => g.scene),
    ["Trial", "Draft ending"],
  );
  x.choices.push({ from: "Entry", to: "Draft ending", label: "Skip" });
  assert.deepEqual(
    analyze(x).repairs.map((r) => r.choiceRow),
    [3, 7],
  );
});

test("Each repair has its own shortest route through that particular edge", () => {
  const x = structuredClone(example);
  x.scenes[1].teaches = "";
  x.choices.push({ ...x.choices[1] });
  const y = analyze(x);
  assert.deepEqual(
    y.repairs.map((r) => [r.choiceRow, r.steps, r.routeRows]),
    [
      [3, 1, "3"],
      [2, 2, "1 → 2"],
      [5, 2, "1 → 5"],
    ],
  );
  assert.equal(y.gaps[0].choiceRows, "3");
  x.scenes[0].requires = "Key";
  assert.equal(analyze(x).repairs[0].steps, 0);
});
test("Bound repeated joins inside the engine before exporting", () => {
  const array = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)),
    longText = "a".repeat(20000);
  const x = {
    scenes: ["start", "hall", ...array(3300, (j) => "E" + j)].map((scene, j) => ({
      scene,
      requires: j > 1 ? "Key" : "",
      teaches: "",
    })),
    choices: [
      { from: "start", to: "hall", label: longText },
      ...array(3300, (j) => ({ from: "hall", to: "E" + j, label: "continue" })),
    ],
    settings: [{ start: "start", known: "" }],
  };
  assert.throws(() => analyze(x), /too large|split|excessive|limit/i);
});
