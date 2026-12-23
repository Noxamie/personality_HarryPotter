import { test, expect } from "vitest";
import {
  rank,
  compute,
  list,
  rated,
  modes,
  traits,
  type Answers,
  questions,
} from "./model";
import { writeFileSync } from "node:fs";
test("question keys and real response reachability", () => {
  expect(questions).toHaveLength(100);
  expect(rated).toHaveLength(42);
  for (const n of modes) {
    const coverage = traits.map(
      (_, i) =>
        list(n).filter((q) =>
          q.axes.some((x, j) => Math.abs(x) === i + 1 && q.weights[j]),
        ).length,
    );
    expect(Math.min(...coverage)).toBeGreaterThanOrEqual(
      n === 24 ? 1 : n === 60 ? 2 : 4,
    );
  }
  for (const q of questions) {
    expect(q.axes.length).toEqual(q.weights.length);
    expect(q.weights.reduce((a, b) => a + b, 0)).toBeLessThanOrEqual(2.17);
    for (const pair of [q.q, ...q.options])
      expect(pair.length === 2 && pair.every((s) => s.trim())).toBeTruthy();
  }
});
test("missing stays missing", () => {
  expect(compute(100, {}).v.every((x) => x === null)).toBe(true);
});
test("two alternatives preserve their direction and missing data", () => {
  for (const q of questions.filter((q) => q.options.length === 2)) {
    const left = compute(100, { [q.id]: [2] }),
      right = compute(100, { [q.id]: [-2] });
    const [i, j] = q.axes.map((x) => Math.abs(x) - 1);
    expect(left.v[i]!).toBeGreaterThan(right.v[i]!);
    expect(left.v[j]!).toBeLessThan(right.v[j]!);
    expect(left.v.filter((x) => x !== null)).toHaveLength(2);
  }
});
