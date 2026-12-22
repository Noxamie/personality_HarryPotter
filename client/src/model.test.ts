import { test, expect } from "vitest";
import {
  rank,
  compute,
  list,
  rated,
  modes,
  traits,
  type Answers,
} from "./model";
import { writeFileSync } from "node:fs";
test("coverage and self-match", () => {
  for (const n of modes) {
    expect(list(n)).toHaveLength(n);
    expect(new Set(list(n).flatMap((q) => q.axes.map(Math.abs))).size).toBe(32);
  }
  for (const c of rated)
    expect(rank({ v: c.v, w: traits.map(() => 1) })[0].id).toBe(c.id);
});
test("stress", () => {
  let seed = 641;
  const rand = () =>
    (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  let out =
    "# Техническая проверка\n\nПо 4000 прогонов каждого режима. L1 = MAE, L2 = RMSE, L3 = 60% RMSE + 40% различие направлений. У неполных профилей для каждой формулы применяется поправка на охват. Для каждого прогона генерируется вектор независимых предпочтений от −1 до 1. Ответы определяет среднее направленных предпочтений с шумом ±0,45 и округлением к ближайшей позиции. Для ранжирования используется порядок предпочтений. Seed 641. Сохранён генератор 1.0, включая равный вклад исходных сигналов в синтетический ответ до оценивания. Это не наблюдения за людьми. В проверке с ротацией меняется один вопрос по очереди. Ранг разворачивается, для остальных ответов выбирается противоположный край шкалы. Это стресс-тест, а не обычная смена соседних позиций.\n\n";
  for (const n of modes) {
    const sensitivity = list(n).map(() => [0, 0]);
    const freq = rated.map(() => [0, 0, 0]),
      stats = [1, 2, 3].map(() => ({
        low: 100,
        high: 0,
        change: 0,
        skip: 0,
        tie: 0,
        flip: 0,
      }));
    for (let t = 0; t < 4000; t++) {
      const target = traits.map(() => rand() * 2 - 1),
        a: Answers = {},
        skip: Answers = {};
      for (const q of list(n)) {
        const z = q.axes.map(
          (x) => Math.sign(x) * target[Math.abs(x) - 1] + 0.9 * rand() - 0.45,
        );
        a[q.id] =
          z.length === 3
            ? [0, 1, 2].sort((a, b) => z[b] - z[a])
            : [Math.max(-2, Math.min(2, Math.round(z[0] + z[1])))];
        if (rand() > 0.2) skip[q.id] = a[q.id];
      }
      const p = compute(n, a),
        s = compute(n, skip),
        h = compute(n, { ...a, 0: [a[0][0] > 0 ? -2 : 2] });
      const index = t % list(n).length,
        key = list(n)[index].id;
      const flip =
        a[key].length === 3 ? [...a[key]].reverse() : [a[key][0] > 0 ? -2 : 2];
      sensitivity[index][0]++;
      if (rank(p)[0].id !== rank(compute(n, { ...a, [key]: flip }))[0].id)
        sensitivity[index][1]++;
      stats.forEach((m, j) => {
        let [x, y] = rank(p, j + 1),
          change = x.id !== rank(h, j + 1)[0].id;
        freq[rated.findIndex((c) => c.id === x.id)][j]++;
        m.low = Math.min(m.low, x.score);
        m.high = Math.max(m.high, x.score);
        if (change) m.change++;
        if (x.id !== rank(s, j + 1)[0].id) m.skip++;
        if (x.score - y.score < 2) {
          m.tie++;
          if (change) m.flip++;
        }
      });
    }
    out += "## " + n + " вопросов\n\n";
    out +=
      "Ротация изменяемого вопроса, смены лидера L3 по номерам банка (количество/пробы)\n\n" +
      sensitivity
        .map(([m, k], i) => list(n)[i].id + 1 + " → " + k + "/" + m)
        .join(", ") +
      "\n\n";
    stats.forEach(
      (s, j) =>
        (out +=
          "L" +
          (j + 1) +
          " · лидер " +
          s.low.toFixed(1) +
          "–" +
          s.high.toFixed(1) +
          " %. Смена лидера при замене первого ответа на противоположную крайнюю позицию " +
          s.change +
          "/4000, при случайном пропуске 20% — " +
          s.skip +
          "/4000. Отрыв <2 п.п. в " +
          s.tie +
          " случаях, из них смен лидера при замене " +
          s.flip +
          ".\n\n"),
    );
    out +=
      "Персонаж | L1 | L2 | L3\n---|---:|---:|---:\n" +
      rated.map((c, i) => [c.name[0], ...freq[i]].join(" | ")).join("\n") +
      "\n\n";
  }
  out +=
    "## Контрольные векторы\n\nФон 45, заданные оси 95, отрицательные 5.\n\n";
  const patterns = [
    [1, 2, 7, 9, 19, 23],
    [15, 16, 14, 18, 20, -21],
    [10, 29, 32, -12],
    [14, 18, 20, 25, 26],
    [8, 9, 11, 17, 19, 21],
    [-22, 28, 30, 31, -24],
    [3, 4, 10, 6, 27],
    [14, 23, 27, 24, 22],
    [],
    [28, 22, 10, 26, 25, -24],
  ];
  const ids = patterns.map((k, i) => {
    const x = rank({
      v: traits.map((_, j) =>
        k.includes(j + 1) ? 95 : k.includes(-j - 1) ? 5 : 45,
      ),
      w: traits.map(() => 1),
    })[0];
    out +=
      [
        "Стратег",
        "Идеалист",
        "Бунтарь",
        "Защитник",
        "Лидер",
        "Выживший",
        "Творец",
        "Дипломат",
        "Смешанный",
        "Противоречивый",
      ][i] +
      " → " +
      x.name[0] +
      " (" +
      x.score.toFixed(1) +
      "%)\n\n";
    return x.id;
  });
  expect(new Set(ids).size).toBeGreaterThan(4);
  if (process.env.REPORT) writeFileSync("VALIDATION_REPORT.md", out);
}, 150000);
