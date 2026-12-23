import houses from "../../HOUSE_PROFILES.json";
import type { Profile } from "./model";
export { houses };
export function sortHouse({ v, w }: Pick<Profile, "v" | "w">, preference = 0) {
  const order = houses
    .map((h) => {
      const factors = h.keys
        .map((k, j) => ({
          i: k - 1,
          x: v[k - 1],
          weight: h.weights[j] * w[k - 1],
        }))
        .filter((f) => f.x !== null && f.weight > 0);
      const denom = factors.reduce((s, f) => s + f.weight, 0);
      const score = denom
        ? factors.reduce((s, f) => s + f.x! * f.weight, 0) / denom
        : 0;
      factors.sort((a, b) => (b.x! - 50) * b.weight - (a.x! - 50) * a.weight);
      return { ...h, score, factors };
    })
    .sort((a, b) => b.score - a.score);
  const [first, second] = order,
    gap = first.score - second.score;
  const coverage = Math.min(...order.map((h) => h.factors.length));
  const ready = coverage >= 3,
    close = ready && gap <= 3;
  const final = close && second.id === preference ? second : first;
  return { order, first, second, gap, coverage, ready, close, final };
}
export type Hat = ReturnType<typeof sortHouse>;
