import { list, type Answers, type Version } from "./model";

export const bankVersion: Version = "2.0";
export type Run = {
  n: number;
  pos: number;
  a: Answers;
  version: Version;
  seed: number;
  draft?: number[];
  // A snapshot. A later ceremony must not change this session's queue.
  reused?: number[];
};
export function transfer(source: Run | null, n: number): Answers {
  const answers: Answers = {};
  if (
    !source ||
    source.n !== 20 ||
    source.pos !== 20 ||
    source.version !== bankVersion
  )
    return answers;
  const ceremony = new Set(list(20).map((q) => q.id));
  for (const q of list(n)) {
    const a = source.a[q.id];
    if (
      !ceremony.has(q.id) ||
      q.version !== source.version ||
      !Array.isArray(a)
    )
      continue;
    const valid =
      q.options.length === 3
        ? a.length === 3 && [0, 1, 2].every((i) => a.includes(i))
        : a.length === 1 && Number.isInteger(a[0]) && Math.abs(a[0]) <= 2;
    if (valid) answers[q.id] = [...a];
  }
  return answers;
}
export function queue(run: Run) {
  return list(run.n, run.version).filter((q) => !run.reused?.includes(q.id));
}
