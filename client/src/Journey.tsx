import { useState, useEffect } from "react";
import { useLang, Pic, base, play, acts } from "./shared";
import { compute, rank, traits, type Profile } from "./model";
import { queue, type Run } from "./session";
import { sortHouse, type Hat } from "./sorting";
import images from "./images.json";
export function Room({ id }: { id: number }) {
  return (
    <div
      aria-hidden
      className="room"
      style={{
        backgroundImage:
          "url(" + base + (id ? "room" + id : "castle") + ".webp)",
      }}
    />
  );
}
export function Sign({ id }: { id: number }) {
  const paths = [
    "",
    "M18 45Q8 24 31 16Q52 8 62 25L54 33L42 26Q30 27 33 37C40 47 77 30 77 59Q71 90 23 73Q62 75 58 60C55 54 14 67 18 45ZM60 28L74 34L80 31M74 34L78 39",
    "M13 44L25 20L47 10L75 18L86 47L74 79L50 93L24 74ZM25 25L36 54L50 73L65 54L75 25L50 35ZM36 43L46 48M64 43L54 48M44 57L50 63L56 57M50 63V73",
    "M50 81L38 53L20 50L6 18L41 34L49 25L60 28L55 33L93 18L80 50L62 53ZM38 53L15 34M62 53L85 34M45 68L32 83L68 83L55 68",
    "M20 31Q7 7 36 21Q50 16 64 21Q93 7 80 31L86 55L50 86L14 55ZM27 25L43 44L45 69L26 49ZM73 25L57 44L55 69L74 49ZM43 73H57L50 81Z",
  ];
  return (
    <svg
      className="sigil"
      viewBox="0 0 100 100"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      aria-hidden
    >
      <circle cx="50" cy="50" r="48" strokeDasharray="1 3" />
      <path d={paths[id]} />
    </svg>
  );
}
export function Scene({
  page,
  run,
  audio,
}: {
  page: string;
  run: Run | null;
  audio: boolean;
}) {
  const { t, l, go } = useLang(),
    [opened, open] = useState(false);
  const intro = page === "intro",
    chapter = page === "chapter",
    sorting = page === "sorting";
  const act = chapter ? Math.floor(queue(run!)[run!.pos].id / 20) : 0;
  const p = run && compute(run.n, run.a),
    h = p && sortHouse(p),
    c = p && !sorting && page === "reveal" ? rank(p)[0] : null;
  const next = intro
    ? "home"
    : chapter
      ? "quiz"
      : sorting && run?.n !== 20
        ? "reveal"
        : "result";
  useEffect(() => {
    if (intro && !opened) return;
    const timer = setTimeout(
      () => go(next),
      intro ? 6400 : chapter ? 1900 : 4300,
    );
    if (sorting || c) play(audio, sorting ? 3 : 5);
    return () => clearTimeout(timer);
  }, [page, opened]);
  return (
    <div className={"ritual " + page}>
      <Room
        id={
          intro
            ? 0
            : chapter
              ? [0, 2, 3, 1, 4][act]
              : sorting
                ? h?.ready
                  ? h.final.id
                  : 0
                : images[c!.id].room
        }
      />
      {intro ? (
        <>
          <button
            aria-expanded={opened}
            disabled={opened}
            className={"mail " + (opened ? "opened" : "")}
            onClick={() => {
              open(true);
              play(audio, 4);
            }}
          >
            <span className="flap" />
            <span className="wax">H</span>
            <span className="invitation">
              {t(
                "Твоё место в зале ждёт тебя. Принеси с собой воспоминание о выборе, который дался тебе нелегко.",
                "Your place in the hall awaits. Bring the memory of a choice that was hard to make.",
              )}
            </span>
          </button>
          {!opened ? (
            <small>{t("Нажми на печать", "Break the seal")}</small>
          ) : (
            <div className="afterLetter">
              <h2>HOGWARTS</h2>
              <small>THE MIRROR WITHIN</small>
              <p>
                {t(
                  "Наши решения рассказывают о нас больше, чем наши способности.",
                  "Our decisions tell more about us than our abilities.",
                )}
              </p>
            </div>
          )}
        </>
      ) : chapter ? (
        <>
          <img className="mark" alt="" src={base + "mark.svg"} />
          <h2>ACT {acts[act]}</h2>
          <p>
            {
              [
                t("Как ты видишь себя?", "How do you see yourself?"),
                t("Кому ты доверяешь?", "Who do you trust?"),
                t("Зачем тебе знания?", "Why seek knowledge?"),
                t("Где проходит твоя граница?", "Where do you draw the line?"),
                t("За что ты готов отвечать?", "What will you answer for?"),
              ][act]
            }
          </p>
        </>
      ) : sorting && h ? (
        <>
          <small>{h.close ? "HATSTALL" : "THE SORTING HAT"}</small>
          {h.ready ? (
            <>
              <div>
                <Sign id={h.first.id} />
                {h.close && <Sign id={h.second.id} />}
              </div>
              <h2>
                {h.first.name[l]}
                {h.close && " · " + h.second.name[l]}
              </h2>
              <div className="scores">
                {h.order.map((x) => (
                  <span key={x.id}>
                    {x.name[l]} {x.score.toFixed(1)}%{" "}
                  </span>
                ))}
              </div>
            </>
          ) : (
            <h2>
              {t(
                "Мало ответов для распределения",
                "Too few answers for sorting",
              )}
            </h2>
          )}
        </>
      ) : (
        c && (
          <>
            <div className="lookingGlass">
              <Pic c={c} lazy={false} />
            </div>
            <h2>
              {c.name[l]} · {c.score.toFixed(1)}%
            </h2>
            <small>
              {t("Художественная интерпретация", "Artistic interpretation")}
            </small>
          </>
        )
      )}
      <button className="skip" onClick={() => go(next)}>
        {intro ? "Skip Intro" : t("Продолжить", "Continue")} →
      </button>
    </div>
  );
}
export function Sorting({
  hat: h,
  profile: p,
  children,
}: {
  hat: Hat;
  children?: React.ReactNode;
  profile: Profile;
}) {
  const { t, l, applyTheme, prefer, pref } = useLang();
  if (!h.ready)
    return (
      <article>
        <h2>{t("Шляпа ждёт ещё ответов", "The Hat needs more answers")}</h2>
        {t(
          "Для каждого факультета нужны хотя бы три известные черты. Попробуй ещё раз без пропусков.",
          "Each house needs three observed traits. Try again without skipping.",
        )}
        {children}
      </article>
    );
  const top = h.first,
    other = h.second,
    confidence =
      h.close || h.coverage < 5
        ? "low"
        : h.gap < 8 || p.n <= 24
          ? "mid"
          : "high";
  return (
    <section className="hat" id="hat">
      <small>
        THE SORTING HAT　/　
        {h.close ? "HATSTALL" : t("Распределение", "Sorting")}
      </small>
      <div className="herald">
        <Sign id={h.final.id} />
        <h2>{h.final.name[l]}</h2>
      </div>
      <p>
        {t("По профилю", "By profile")} · {top.name[l]} {top.score.toFixed(1)}
        %　{t("Следом", "Next")} · {other.name[l]} {other.score.toFixed(1)}%
      </p>
      <p>
        {t("Разрыв", "Gap")} {h.gap.toFixed(1)}{" "}
        {t("п. п. · Уверенность", "pp · Confidence")}{" "}
        {confidence === "low"
          ? t("низкая", "low")
          : confidence === "mid"
            ? t("умеренная", "moderate")
            : t("относительно высокая", "relatively high")}
        .{" "}
        {t(
          "Оценки независимы. Уверенность зависит от разрыва и полноты ответов.",
          "Scores are independent. Confidence reflects the gap and response coverage.",
        )}
      </p>
      {children}
      {h.close && (
        <fieldset>
          <legend>
            {t(
              "Если бы Распределяющая шляпа позволила тебе выбирать, какие качества ты хотел бы развивать?",
              "If the Sorting Hat let you choose, what qualities would you develop?",
            )}
          </legend>
          {[top, other].map((x) => (
            <button
              key={x.id}
              aria-pressed={x.id === pref}
              onClick={() => prefer(x.id)}
            >
              {x.values[l]}
            </button>
          ))}
          <button onClick={() => prefer(0)} aria-pressed={!pref}>
            {t("Оставить расчёт", "Keep profile result")}
          </button>
          <p>
            {t("Твой выбор", "Your choice")} ·{" "}
            {h.order.find((x) => x.id === pref)?.name[l] || "—"}　
            {t("Итог", "Final")} · {h.final.name[l]}
          </p>
        </fieldset>
      )}
      {!children && (
        <button className="gold noPrint" onClick={() => applyTheme(h.final.id)}>
          {t("Применить тему", "Apply theme")} · {h.final.name[l]}
        </button>
      )}
      {h.order.map((x) => {
        const high = x.factors.filter((f) => f.x! > 50).slice(0, 2),
          low = x.factors.filter((f) => f.x! < 50).at(-1);
        return (
          <article key={x.id}>
            <h3>
              {x.name[l]} · {x.score.toFixed(1)}%
            </h3>
            <progress max="100" value={x.score} />
            <p>
              {x.values[l]} · {x.factors.length}/7
            </p>
            {high.length > 0 && (
              <p>
                {t("Опора", "Strengths")} —{" "}
                {high
                  .map((f) => traits[f.i][l] + " " + Math.round(f.x!))
                  .join(" · ")}
                . {traits[high[0].i][4 + l]}
              </p>
            )}
            {low && (
              <p>
                {t("Напряжение", "Tension")} — {traits[low.i][l]}{" "}
                {Math.round(low.x!)}. {traits[low.i][2 + l]}
              </p>
            )}
            <details>
              <summary>
                {t(
                  "Сопоставить приоритеты со своими ответами",
                  "Compare priorities with your responses",
                )}
              </summary>
              {x.factors.map((f) => (
                <div key={f.i}>
                  {traits[f.i][l]} · {t("вес", "weight")}{" "}
                  {x.weights[x.keys.indexOf(f.i + 1)] * 5}% · {t("ты", "you")}{" "}
                  {Math.round(f.x!)}
                  <progress value={f.x!} max="100" />
                </div>
              ))}
            </details>
          </article>
        );
      })}
    </section>
  );
}
