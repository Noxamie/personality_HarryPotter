import { test, expect } from "vitest";
import {
  rank,
  compute,
  list,
  rated,
  traits,
  type Answers,
  type Vector,
} from "./model";
import { sortHouse, houses } from "./sorting";
import { writeFileSync } from "node:fs";
let seed = 20222;
const rand = () =>
  (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
function simulate(v: Vector, n: number, noise = 0) {
  const a: Answers = {};
  for (const q of list(n)) {
    const z = q.axes.map(
      (k) =>
        ((v[Math.abs(k) - 1] ?? 50) - 50) * Math.sign(k) +
        noise * (rand() - 0.5),
    );
    a[q.id] =
      z.length === 3
        ? [0, 1, 2].sort((a, b) => z[b] - z[a])
        : [
            Math.max(
              -2,
              Math.min(
                2,
                Math.round((z[0] + (z[1] || 0)) / (z.length === 1 ? 17 : 24)),
              ),
            ),
          ];
  }
  return a;
}
test("reachability", () => {
  let out =
    "# Достижимость\n\nПроекция литературных оценок на допустимые ответы. Ранжирование по приоритету, округление разницы в парах с шагом 24, отклонения от центра в шкалах с шагом 17. При равенстве сохраняется исходный порядок.\n\nГерой |24|60|100\n---|---|---|---\n";
  const missed = [];
  for (const c of rated) {
    const places = [24, 60, 100].map(
      (n) =>
        rank(compute(n, simulate(c.v, n))).findIndex((x) => x.id === c.id) + 1,
    );
    out += c.name[0] + " | " + places.join(" | ") + "\n";
    if (!places.includes(1)) missed.push(c.name[0]);
  }
  if (process.env.REPORT) writeFileSync("REACH.md", out);
  expect(missed).toEqual([]);
  for (const h of houses)
    for (const n of [20, 24, 60, 100]) {
      const v = traits.map((_, i) => (h.keys.includes(i + 1) ? 90 : 25));
      expect(sortHouse(compute(n, simulate(v, n))).first.id).toBe(h.id);
    }
});
test("independent preference only breaks a close tie", () => {
  const v = traits.map(() => 50),
    w = v.map(() => 1);
  const x = sortHouse({ v, w }, 1);
  expect(x.close).toBe(true);
  expect(x.final.id).toBe(1);
  expect(x.first.id).toBe(2);
  v[5] = 95;
  expect(sortHouse({ v, w }, 1).final.id).toBe(2);
  expect(sortHouse(compute(24, {})).ready).toBe(false);
});
test("12000 synthetic runs", () => {
  let out =
    "# 12 000 синтетических прохождений\n\nSeed 20222. По 3000 независимых векторов с равномерными значениями от 0 до 100 для каждого режима, шум ±15 до выбора. Меняем один ответ по очереди на противоположный край или обратный ранг. Отдельно пропускаем каждый ответ с вероятностью 20%. Смена означает другое первое место, включая ничьи по порядку. Это проверка вычислений, не клиническая валидация.\n";
  const all = rated.map(() => [] as number[]);
  for (const n of [20, 24, 60, 100]) {
    let flips = 0,
      skip = 0,
      hflip = 0,
      hskip = 0,
      ins = 0,
      tie = 0,
      tf = 0,
      ct = 0,
      cf = 0,
      partial = 0;
    const freq = rated.map(() => 0),
      hf = houses.map(() => 0),
      near = [0, 0, 0],
      qs = list(n);
    for (let t = 0; t < 3000; t++) {
      const a = simulate(
          traits.map(() => rand() * 100),
          n,
          30,
        ),
        k = qs[t % n].id;
      const b = {
          ...a,
          [k]: a[k].length === 3 ? [...a[k]].reverse() : [a[k][0] > 0 ? -2 : 2],
        },
        d = { ...a };
      for (const q of qs) if (rand() < 0.2) delete d[q.id];
      const p = compute(n, a),
        q = compute(n, b),
        r = compute(n, d);
      const h = sortHouse(p),
        g = sortHouse(q),
        j = sortHouse(r);
      if (!h.ready) throw Error("missing house");
      hf[h.first.id - 1]++;
      const diff = +(g.first.id !== h.first.id);
      hflip += diff;
      if (!j.ready) ins++;
      else hskip += +(j.first.id !== h.first.id);
      if (h.close) {
        tie++;
        tf += diff;
      }
      near.forEach((_, i) => (near[i] += +(h.gap <= [1, 3, 5][i])));
      if (n === 20) continue;
      const [x, y] = rank(p),
        changed = +(x.id !== rank(q)[0].id);
      flips += changed;
      skip += +(x.id !== rank(r)[0].id);
      if (x.score - y.score < 2) {
        ct++;
        cf += changed;
      }
      freq[x.id]++;
      partial += +x.limited;
    }
    if (n !== 20) freq.forEach((x, i) => all[i].push(x));
    out +=
      "\n## " +
      n +
      " вопросов\n\nПокрытие 36 шкал по порядку — " +
      traits
        .map(
          (_, i) =>
            qs.filter((q) => q.axes.some((k) => Math.abs(k) === i + 1)).length,
        )
        .join(", ") +
      ".\n\nСлизерин / Гриффиндор / Когтевран / Пуффендуй — " +
      hf.join(" / ") +
      ". Разрыв до 1, 3, 5 пунктов — " +
      near.join(" / ") +
      ". Смены при замене — " +
      hflip +
      ", из них при Hatstall " +
      tf +
      " из " +
      tie +
      ". При пропусках — " +
      hskip +
      ", недостаточно данных — " +
      ins +
      ".\n\n";
    if (n !== 20)
      out +=
        "Смена героя при замене — " +
        flips +
        ", из них при отрыве менее 2 пунктов " +
        cf +
        " из " +
        ct +
        ". При пропусках — " +
        skip +
        ". Неполные профили в лидерах — " +
        partial +
        ".\n";
    expect(Math.min(...hf)).toBeGreaterThan(0);
  }
  out +=
    "\nГерой |24|60|100\n---|---|---|---\n" +
    rated.map((c, i) => c.name[0] + " | " + all[i].join(" | ")).join("\n");
  if (process.env.REPORT) writeFileSync("VALIDATION_REPORT.md", out);
}, 180000);
test("mask check", () => {
  let seed = 98;
  const next = () =>
    (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  const group = rated.filter((x) => !x.v.includes(null));
  const masks = rated.filter((x) => x.v.includes(null));
  let total = 0,
    lost = 0,
    won = 0;
  for (let t = 0; t < 3000; t++) {
    const p = compute(
      100,
      simulate(
        traits.map(() => next() * 100),
        100,
      ),
    );
    const partial = group.map((c, i) =>
      i % 2 === t % 2
        ? {
            ...c,
            v: c.v.map((x, j) =>
              masks[(i + t) % masks.length].v[j] === null ? null : x,
            ),
          }
        : c,
    );
    const ref = rank(p, 3, group),
      alt = rank(p, 3, partial);
    total += +alt[0].limited;
    if (ref[0].id !== alt[0].id) {
      lost += +partial.find((c) => c.id === ref[0].id)!.v.includes(null);
      won += +alt[0].limited;
    }
  }
  if (process.env.REPORT)
    writeFileSync(
      "MASKS.md",
      "# Контроль неполных профилей\n\n3000 дополнительных векторов Deep. Поочерёдно скрываем у половины полных героев шкалы по восьми шаблонам пропусков. Прочие оценки сохраняются. После маскирования первое место заняли " +
        total +
        " неполных профилей. При смене лидера маскированный профиль потерял первое место " +
        lost +
        " раз, получил " +
        won +
        " раз. Проверка оценивает эффект самого пропуска. Частота в общем рейтинге зависит также от формы литературных профилей.\n",
    );
  expect(won).toBeLessThanOrEqual(lost);
}, 120000);
