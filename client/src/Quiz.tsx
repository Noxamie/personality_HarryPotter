import { useState } from "react";
import { list, type Answers } from "./model";
import { useLang, labels, acts } from "./shared";
import { ArrowLeft, ArrowRight, Check } from "lucide-react";
export type Run = {
  n: number;
  pos: number;
  a: Answers;
  version?: "1.0";
  seed: number;
};
export function Quiz({
  run,
  update,
}: {
  run: Run;
  update: (r: Run, chapter: boolean) => void;
}) {
  const { n, pos, a, seed } = run,
    { l, t, go } = useLang(),
    qs = list(n, run.version ?? "1.0"),
    q = qs[pos],
    act = Math.floor(q.id / 20),
    multi = q.options.length === 3,
    pair = q.options.length === 2,
    reverse = (seed * (q.id + 1) * 137) % 101 < 50;
  const [pick, set] = useState<number[]>(a[q.id] || []);
  const opts = multi
    ? q.options.map((x) => x[l])
    : pair
      ? [
          q.options[0][l],
          t("Скорее первое", "Lean toward the first"),
          t("В равной мере", "Both equally"),
          t("Скорее второе", "Lean toward the second"),
          q.options[1][l],
        ]
      : labels(l);
  const ready = pick.length === (multi ? 3 : 1);
  function move(d: number, skip = false) {
    const ans = { ...a };
    if (skip) delete ans[q.id];
    else if (ready) ans[q.id] = pick;
    if (pos + d === n && Object.keys(ans).length < 5) {
      go("few");
      update({ ...run, a: ans }, false);
      return;
    }
    update(
      { ...run, a: ans, pos: pos + d },
      d > 0 && pos + d < n && Math.floor(qs[pos + d].id / 20) !== act,
    );
  }
  return (
    <section className="quiz narrow">
      <div className="line">
        <small>
          ACT {acts[act]} · v{run.version ?? "1.0"}
        </small>
        <small>
          {pos + 1} / {n}
        </small>
      </div>
      <progress max={n} value={pos + 1} />
      <div className="fade">
        <h2>{q.q[l]}</h2>
        {multi && (
          <p>
            {t(
              "Выбери все три по порядку, начиная с главного. Повторное нажатие снимает выбор.",
              "Choose all three in order of importance. Tap again to remove.",
            )}
          </p>
        )}
        {opts.map((_, j) => {
          const i = pair && reverse ? 4 - j : multi ? (j + seed) % 3 : j;
          const value = pair ? 2 - i : i - 2;
          const chosen = multi ? pick.includes(i) : pick[0] === value;
          return (
            <button
              className="option"
              aria-pressed={chosen}
              key={i}
              onClick={() =>
                set(
                  multi
                    ? chosen
                      ? pick.filter((x) => x !== i)
                      : [...pick, i]
                    : [value],
                )
              }
            >
              <span>
                {multi ? (
                  chosen ? (
                    pick.indexOf(i) + 1
                  ) : (
                    "◇"
                  )
                ) : chosen ? (
                  <Check size={16} />
                ) : (
                  j + 1
                )}
              </span>
              {pair && j % 2 ? opts[j] : opts[i]}
            </button>
          );
        })}
      </div>
      <div className="line foot">
        <button onClick={() => (pos ? move(-1) : go("home"))}>
          <ArrowLeft />
          {t("Назад", "Back")}
        </button>
        <button onClick={() => move(1, true)}>{t("Пропустить", "Skip")}</button>
        <button className="gold" disabled={!ready} onClick={() => move(1)}>
          {pos === n - 1 ? t("Итог", "Finish") : t("Далее", "Next")}
          <ArrowRight />
        </button>
      </div>
    </section>
  );
}
