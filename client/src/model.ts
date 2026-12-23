import questions from "../../QUESTION_BANK.json";
import cast from "../../CHARACTER_PROFILES.json";
import traits from "./traits.json";
export { questions, cast, traits };
export const rated = cast.filter((c) => c.confidence),
  modes = [24, 60, 100],
  groups = [0, 7, 13, 21, 28, 36];
export type Vector = (number | null)[];
export type Answers = Record<number, number[]>;
export type Version = "2.0";
export const list = (n: number, version: Version = "2.0") =>
  questions.filter((q) =>
    n === 20
      ? [
          0, 1, 2, 3, 4, 20, 21, 22, 24, 40, 41, 42, 43, 44, 61, 63, 80, 81, 82,
          83,
        ].includes(q.id)
      : q.id % 20 < (n === 24 ? (q.id >= 80 ? 4 : 5) : n / 5),
  );
export function compute(
  n: number,
  a: Answers,
  omit = -1,
  version: Version = "2.0",
) {
  const bins = traits.map(() => [] as number[]),
    max = traits.map(() => 0),
    mass = traits.map(() => 0),
    sums = traits.map(() => 0);
  const sources = traits.map(() => [] as number[]);
  let count = 0;
  for (const q of list(n, version)) {
    const answer = a[q.id];
    if (answer && q.id !== omit) count++;
    q.axes.forEach((axis, j) => {
      const weight = q.weights[j],
        i = Math.abs(axis) - 1;
      if (!weight) return;
      max[i] += weight;
      if (!answer || q.id === omit) return;
      const sign = Math.sign(axis);
      let signal =
        sign * (answer.length === 3 ? 1 - answer.indexOf(j) : answer[0] / 2);
      // A lower priority is weaker evidence than choosing an option directly.
      if (q.options.length && signal < 0) signal *= 0.65;
      const x = 50 + signal * 50;
      bins[i].push(x);
      mass[i] += weight;
      sums[i] += weight * x;
      sources[i].push(q.id);
    });
  }
  const v = bins.map((b, i) =>
    b.length ? 50 + (sums[i] - 50 * mass[i]) / Math.max(mass[i], 1.25) : null,
  );
  const w = mass.map((m, i) =>
    m ? Math.sqrt(m / max[i]) * Math.min(1, Math.sqrt(m / 3)) : 0,
  );
  return { bins, v, w, count, n, version, sources };
}
export const mean = (b: number[]) => b.reduce((x, y) => x + y, 0) / b.length;
export type Profile = ReturnType<typeof compute>;
type Input = Pick<Profile, "v" | "w"> &
  Partial<Pick<Profile, "version" | "sources">>;
export function rank(
  { v, w, version, sources }: Input,
  power = 3,
  profiles = rated,
) {
  const observed = v.filter((x) => x !== null).length;
  const rows = profiles.map((c) => {
    let total = 0,
      sum = 0,
      dot = 0,
      left = 0,
      right = 0,
      known = 0,
      overlap = 0,
      quality = 0;
    const sparse = c.v.includes(null),
      support = new Set<number>();
    c.v.forEach((x, i) => {
      if (x === null) return;
      known++;
      if (v[i] === null || !w[i]) return;
      overlap++;
      if (sources && sparse && support.size < 3)
        for (const id of sources[i]) support.add(id);
      const d = Math.abs(x - 50),
        rel = c.rel[i];
      const weight = w[i] * (1 + d / 100) * rel;
      quality += rel;
      dot += weight * (x - 50) * (v[i]! - 50);
      left += weight * (x - 50) ** 2;
      right += weight * (v[i]! - 50) ** 2;
      total += weight;
      sum += weight * Math.abs(x - v[i]!) ** Math.min(power, 2);
    });
    const dist = total ? (sum / total) ** (1 / Math.min(power, 2)) : 100;
    const angle =
      50 *
      (1 -
        (left && right
          ? Math.max(-1, Math.min(1, dot / Math.sqrt(left * right)))
          : 0));
    const score = total
      ? 100 - (power === 3 ? 0.6 * dist + 0.4 * angle : dist)
      : 0;
    const limited = known < traits.length;
    const eligible =
      !limited ||
      (overlap >= 5 &&
        overlap / known >= 0.6 &&
        (!sources || support.size >= 3));
    const reliability =
      limited && overlap
        ? overlap / (overlap + (observed - overlap) * (2 - quality / overlap))
        : 1;
    return { ...c, score, limited, eligible, known, overlap, reliability };
  });
  // A narrow match is pulled toward the user's average full-profile score.
  const reference = mean(rows.filter((x) => !x.limited).map((x) => x.score));
  for (const row of rows)
    if (row.limited)
      row.score = row.eligible
        ? reference + row.reliability * (row.score - reference)
        : 0;
  return rows.sort(
    (a, b) => Number(b.eligible) - Number(a.eligible) || b.score - a.score,
  );
}
export function steady(n: number, a: Answers, version: Version = "2.0") {
  const id = rank(compute(n, a, -1, version))[0].id,
    keys = Object.keys(a);
  return keys.length > 1
    ? (100 *
        keys.filter((k) => rank(compute(n, a, +k, version))[0].id === id)
          .length) /
        keys.length
    : 0;
}
export function matches(v: Vector, c: Vector) {
  return v
    .map((x, i) => ({
      i,
      d: x === null || c[i] === null ? Infinity : Math.abs(x - c[i]!),
    }))
    .filter((x) => isFinite(x.d))
    .sort((a, b) => a.d - b.d);
}
export const archetypes = [
  "Стратег|Strategist",
  "Защитник|Protector",
  "Бунтарь|Rebel",
  "Дипломат|Diplomat",
  "Идеалист|Idealist",
  "Выживший|Survivor",
  "Наблюдатель|Observer",
  "Архитектор перемен|Architect of change",
  "Хранитель|Guardian",
  "Свободный дух|Free spirit",
  "Прагматик|Pragmatist",
  "Творец|Creator",
  "Лидер|Leader",
  "Искатель истины|Truth seeker",
];
const keys = [
  [1, 2, 7],
  [14, 18, 20],
  [10, 29, 32],
  [14, 23, 27],
  [15, 16, 18],
  [17, 30, 31],
  [1, 5, 23],
  [4, 7, 32],
  [25, 26, 36],
  [3, 6, 10],
  [17, 19, 21],
  [3, 4, 33],
  [8, 9, 11],
  [1, 33, 10],
];
export function arche(v: Vector) {
  return keys
    .map((k, i) => ({
      name: archetypes[i].split("|"),
      score: mean(k.map((j) => v[j - 1]).filter((x) => x !== null)),
    }))
    .filter((a) => isFinite(a.score))
    .sort((a, b) => b.score - a.score);
}
