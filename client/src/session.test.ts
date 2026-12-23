import { it, expect } from "vitest";
import { list, modes, compute } from "./model";
import { transfer, queue, bankVersion, type Run } from "./session";
const answers = Object.fromEntries(
  list(20).map((q) => [q.id, q.options.length === 3 ? [2, 0, 1] : [0]]),
);
const ceremony: Run = {
  version: bankVersion,
  n: 20,
  pos: 20,
  a: answers,
  seed: 1,
};
it.each(modes)("reuses compatible IDs once for %i questions", (n) => {
  const a = transfer(ceremony, n);
  expect(a).toEqual(answers);
  const pending = queue({
    ...ceremony,
    n,
    pos: 0,
    a,
    reused: Object.keys(a).map(Number),
  });
  expect(pending).toHaveLength(n - 20);
  for (const q of pending) {
    expect(a[q.id]).toBeUndefined();
    a[q.id] = q.options.length === 3 ? [0, 1, 2] : [-1];
  }
  expect(compute(n, a).count).toBe(n);
  expect(Object.keys(ceremony.a)).toHaveLength(20);
});
it("ignores skips, invalid rankings, foreign IDs, incomplete or incompatible runs", () => {
  const a = { ...answers, 99: [1], 0: [0, 0, 1] };
  delete (a as Run["a"])[1];
  expect(Object.keys(transfer({ ...ceremony, a }, 100))).toHaveLength(18);
  expect(transfer({ ...ceremony, pos: 19 }, 24)).toEqual({});
  expect(
    transfer({ ...ceremony, version: "1.0" } as unknown as Run, 24),
  ).toEqual({});
});
