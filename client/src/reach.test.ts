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
  expect(rated).toHaveLength(38);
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
    expect(q.weights.reduce((a, b) => a + b, 0)).toBeLessThanOrEqual(2);
    for (const pair of [q.q, ...q.options])
      expect(pair.length === 2 && pair.every((s) => s.trim())).toBeTruthy();
  }
  const fixtures: Record<number, Answers> = {};
  let output =
    "# Достижимость\n\nМеста при прохождении через обычные ответы. Для каждой известной оси берём отклонение от 50 со знаком и весом вопроса. Сумму делим на 20 и округляем до ближайшей доступной позиции. Для ранга сортируем вклад по убыванию. Неизвестная ось не участвует в выборе ответа, при равенстве сохраняется порядок банка. В самом профиле пропуски остаются null. Это техническая проекция, а не наблюдение за читателями.\n\nГерой | Express | Full | Deep\n---|---:|---:|---:\n";
  for (const c of rated) {
    const places = modes.map((n) => {
      const a: Answers = {};
      for (const q of list(n)) {
        const z = q.axes.map(
          (axis, j) =>
            Math.sign(axis) *
            ((c.v[Math.abs(axis) - 1] ?? 50) - 50) *
            q.weights[j],
        );
        a[q.id] =
          z.length === 3
            ? [0, 1, 2].sort((a, b) => z[b] - z[a])
            : [Math.max(-2, Math.min(2, Math.round((z[0] + z[1]) / 20)))];
      }
      const ranking = rank(compute(n, a));
      expect(ranking.length).toBe(38);
      expect(ranking.every((x) => x.eligible)).toBe(true);
      if (n === 100) fixtures[c.id] = a;
      return ranking.findIndex((x) => x.id === c.id) + 1;
    });

    expect(places[1]).toBe(1);
    expect(places[2]).toBe(1);
    expect(places[0]).toBeLessThanOrEqual(5);
    output += c.name[0] + " | " + places.join(" | ") + "\n";
  }
  if (process.env.FIXTURES)
    writeFileSync(process.env.FIXTURES, JSON.stringify(fixtures));
  if (process.env.REPORT) writeFileSync("REACH.md", output);
});
test("coverage guard, separate motives", () => {
  const partial = rank(
    compute(24, { 0: [2], 1: [2], 2: [-2], 3: [2], 4: [2] }),
  );
  expect(partial.filter((c) => c.limited).every((c) => !c.eligible)).toBe(true);
  expect(compute(60, { 45: [2] }).v[23]).toBeNull();
  expect(compute(60, { 29: [2] }).v[26]).toBeNull();
  expect(compute(60, { 9: [2] }).v[9]).toBeNull();
  const group = [3, 11, 13, 14, 20, 21];
  for (const id of group) {
    const v = rated[id].v.map((x, i) => (i === 1 ? 85 : x));
    expect(rank({ v, w: v.map(() => 1) })[0].id).toBe(id);
  }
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
