import { queue, type Run } from "./session";
export type { Run } from "./session";
import { useLang, labels, acts } from "./shared";
import { ArrowLeft, ArrowRight, Check } from "lucide-react";
export function Quiz({
  run,
  update,
  saveDraft,
}: {
  run: Run;
  saveDraft: (r: Run) => void;
  update: (r: Run, chapter: boolean) => void;
}) {
  const { n, pos, a, seed } = run,
    { l, t, go } = useLang(),
    qs = queue(run),
    count = Object.keys(a).length,
    q = qs[pos],
    act = Math.floor(q.id / 20),
    multi = q.options.length === 3,
    extreme = q.kind === "extremes",
    pair = q.options.length === 2,
    reverse = (seed * (q.id + 1) * 137) % 101 < 50;
  const pick =
    run.draft ??
    (extreme && a[q.id] ? [a[q.id][0], a[q.id][2]] : a[q.id] || []);
  const set = (draft: number[]) => saveDraft({ ...run, draft });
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
  const ready = pick.length === (extreme ? 2 : multi ? 3 : 1);
  const answer =
    extreme && ready ? [pick[0], 3 - pick[0] - pick[1], pick[1]] : pick;
  function move(d: number, skip = false) {
    const ans = { ...a };
    if (skip || (!ready && run.draft)) delete ans[q.id];
    else if (ready) ans[q.id] = answer;
    if (pos + d === qs.length && Object.keys(ans).length < 5) {
      go("few");
      update({ ...run, a: ans }, false);
      return;
    }
    update(
      {
        ...run,
        draft: undefined,
        a: ans,
        pos: pos + d === qs.length ? n : pos + d,
      },
      n !== 20 &&
        d > 0 &&
        pos + d < qs.length &&
        Math.floor(qs[pos + d].id / 20) !== act,
    );
  }
  return (
    <section className="quiz narrow" data-act={act} data-id={q.id}>
      <div className="line">
        <small>
          {n === 20 ? "SORTING CEREMONY" : "ACT " + acts[act]} · v
          {run.version ?? "2.0"}
        </small>
        <small>
          {count} / {n}
        </small>
      </div>
      <progress max={n} value={count} />
      <div className="remaining">
        {t("Отвечено", "Answered")} {count} · {t("Осталось", "Remaining")}{" "}
        {n - count}
      </div>
      <div className="fade">
        <h2
          aria-live="polite"
          tabIndex={-1}
          ref={(el) => {
            if (el && document.activeElement === document.body)
              el.focus({ preventScroll: true });
          }}
        >
          {q.q[l]}
        </h2>
        {multi && (
          <p>
            {extreme
              ? t(
                  "Сначала выбери самое характерное для тебя, затем наименее характерное. Повторный клик снимает выбор.",
                  "Pick most like you, then least like you. Tap again to undo.",
                )
              : t(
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
                      : extreme && ready
                        ? [i]
                        : [...pick, i]
                    : [value],
                )
              }
            >
              <span>
                {multi ? (
                  chosen ? (
                    extreme ? (
                      pick.indexOf(i) === 0 ? (
                        "+"
                      ) : (
                        "−"
                      )
                    ) : (
                      pick.indexOf(i) + 1
                    )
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
          {pos === qs.length - 1 ? t("Итог", "Finish") : t("Далее", "Next")}
          <ArrowRight />
        </button>
      </div>
    </section>
  );
}
