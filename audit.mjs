import fs from "node:fs";
import assert from "node:assert/strict";
const load = (p) => JSON.parse(fs.readFileSync(p));
const other = process.argv[2] || "../panem";
const bank = load(other + "/QUESTION_BANK.json");
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
for (const project of ["legacy", "."]) {
  const current = load(project + "/QUESTION_BANK.json");
  console.log(
    project,
    Object.fromEntries(
      ["q", "options", "axes", "weights"].map((key) => [
        key,
        current.filter((x, i) => same(x[key], bank[i][key])).length,
      ]),
    ),
  );
  if (project === ".")
    for (const x of current)
      for (const y of bank) {
        assert(!same(x.q, y.q));
        assert(!x.options.length || !same(x.options, y.options));
        assert(!x.options.some((a) => y.options.some((b) => a[0] === b[0])));
        if (same(x.axes, y.axes))
          console.log("common axes", x.id + 1, y.id + 1);
      }
}
const rules = load(other + "/client/src/rules.json");
assert(
  !load("client/src/rules.json").some((r) =>
    rules.some((x) => same(x[1], r[1])),
  ),
);
