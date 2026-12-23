import { useEffect, useMemo, useState } from "react";
import {
  arche,
  compute,
  groups,
  list,
  matches,
  mean,
  rank,
  steady,
  traits,
  type Vector,
} from "./model";
import { useLang, Pic, Filter, books, labels } from "./shared";
import { insights, readAxis } from "./engine";
import type { Run } from "./Quiz";
import { Export } from "./Export";
import { ArrowDown } from "lucide-react";
const number = (x: number | null) => (x === null ? "—" : Math.round(x));
function Count({ value }: { value: number }) {
  const [x, set] = useState(0);
  useEffect(() => {
    const start = performance.now();
    let id = 0;
    function frame(now: number) {
      const u = document.body.classList.contains("still")
        ? 1
        : Math.min(1, (now - start) / 1100);
      set(value * (1 - (1 - u) ** 3));
      if (u < 1) id = requestAnimationFrame(frame);
    }
    id = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(id);
  }, [value]);
  return <strong>{x.toFixed(1)}%</strong>;
}
function Radar({ vectors, names }: { vectors: Vector[]; names: string[] }) {
  const { t } = useLang(),
    axes = [
      t("Мышление", "Thinking"),
      t("Власть", "Power"),
      t("Ценности", "Values"),
      t("Отношения", "Bonds"),
      t("Давление", "Pressure"),
    ];
  const data = vectors.map((v) =>
    axes.map((_, j) =>
      mean(v.slice(groups[j], groups[j + 1]).filter((x) => x !== null)),
    ),
  );
  const pts = (v: number[]) =>
    v
      .map((r, j) =>
        [
          120 + Math.sin(j * Math.PI * 0.4) * r,
          120 - Math.cos(j * Math.PI * 0.4) * r,
        ].join(","),
      )
      .join(" ");
  return (
    <div className="radar">
      <svg viewBox="0 0 240 240" role="img" aria-label={axes.join(", ")}>
        {[25, 50, 75, 100].map((r) => (
          <polygon
            key={r}
            points={pts(axes.map(() => r))}
            fill="none"
            stroke="#887b68"
            strokeWidth=".5"
          />
        ))}
        {data.map(
          (v, i) =>
            v.every(isFinite) && (
              <polygon
                key={i}
                points={pts(v)}
                fillOpacity=".15"
                strokeWidth="2"
                fill={["var(--gold)", "#89d1d0", "#fa988b"][i]}
                stroke={["var(--gold)", "#89d1d0", "#fa988b"][i]}
              />
            ),
        )}
      </svg>
      <div>
        {names.map((x, i) => (
          <p
            key={i}
            style={{ color: ["var(--gold)", "#89d1d0", "#fa988b"][i] }}
          >
            ◆ {x}
          </p>
        ))}
        {axes.map((x, i) => (
          <div key={i} className="line">
            {x}
            <b>
              {data
                .map((v) => (isFinite(v[i]) ? number(v[i]) : "—"))
                .join(" / ")}
            </b>
          </div>
        ))}
      </div>
    </div>
  );
}
export default function Report({
  run,
  reset,
}: {
  run: Run;
  reset: () => void;
}) {
  const { t, l, canon, go } = useLang(),
    { a, n, version = "1.0" } = run,
    p = useMemo(() => compute(n, a, -1, version), [run]),
    v = p.v,
    top = useMemo(() => rank(p), [p]),
    [c, other] = top,
    st = useMemo(() => steady(n, a, version), [run]),
    ar = arche(v),
    arch = ar[0]?.name[l] || "—",
    near = matches(v, c.v),
    mix = c.score - other.score < 2;
  const [tab, open] = useState(0),
    [book, set] = useState(0),
    [id, choose] = useState(other.id),
    second = top.find((x) => x.id === id)!,
    [full, show] = useState(false);
  const rules = insights(v, l),
    qs = list(n, version),
    why = near.filter((x) => x.d <= 15).slice(0, 5),
    far = near
      .filter((x) => x.d >= 20)
      .slice(-3)
      .reverse(),
    me = t("Ты", "You"),
    sides = [
      t("Портрет", "Portrait"),
      t("Теневая сторона", "Dark Side"),
      t("Отношения", "Relationships"),
      t("В Хогвартсе", "At Hogwarts"),
    ];
  const cited = new Set<number>();
  function evidence(i: number) {
    const q = qs
      .filter((x) => !cited.has(x.id) && p.sources[i].includes(x.id))
      .sort((x, y) => Math.abs(a[y.id][0]) - Math.abs(a[x.id][0]))[0];
    if (!q) return;
    cited.add(q.id);
    const b = a[q.id];
    return (
      <p className="muted">
        {q.q[l]} →{" "}
        {b.length === 3
          ? b.map((j) => q.options[j][l]).join(" › ")
          : q.options.length
            ? b[0] === 0
              ? labels(l)[2]
              : (Math.abs(b[0]) === 1 ? "≈ " : "") + q.options[+(b[0] < 0)][l]
            : labels(l)[b[0] + 2]}
      </p>
    );
  }
  const rows = (items: typeof near) =>
    items.map(({ i }) => (
      <article key={i}>
        <b>
          {traits[i][l]}　{number(v[i])} / {c.v[i]}
        </b>
        <p>{readAxis(v, i, l)}</p>
        {c.limited && (
          <small>
            {c.rel[i] < 0.55
              ? t(
                  "Предположение · мало свидетельств",
                  "Tentative · sparse evidence",
                )
              : t("Литературная гипотеза", "Literary hypothesis")}
          </small>
        )}
        {p.bins[i].length === 1 && (
          <small>
            {t("Один ответ · предварительно", "One answer · tentative")}
          </small>
        )}
        {evidence(i)}
      </article>
    ));
  const axes = (ids: number[]) =>
    ids
      .filter((i) => v[i] !== null && ![...why, ...far].some((x) => x.i === i))
      .map((i) => (
        <p key={i}>
          <b>
            {traits[i][l]} · {number(v[i])}
          </b>
          　{readAxis(v, i, l)}
        </p>
      ));
  const edge = near
    .filter(
      ({ i, d }) => other.v[i] !== null && Math.abs(v[i]! - other.v[i]!) > d,
    )
    .sort(
      (a, b) =>
        Math.abs(v[b.i]! - other.v[b.i]!) -
        b.d -
        (Math.abs(v[a.i]! - other.v[a.i]!) - a.d),
    )[0]?.i;
  function school(i: number, r: string, e: string, b: string, f: string) {
    return v[i] !== null && (v[i]! < 38 || v[i]! > 62) ? (
      <p>{v[i]! >= 55 ? t(r, e) : t(b, f)}</p>
    ) : null;
  }
  const standout = why
    .slice()
    .sort((x, y) => Math.abs(v[y.i]! - 50) - Math.abs(v[x.i]! - 50))[0];
  const compare = (i: number) =>
    traits[i][l] +
    " · " +
    me +
    " " +
    number(v[i]) +
    " / " +
    c.name[l] +
    " " +
    c.v[i];
  const colors = [
    "#ffc07c",
    "#ffe2a8",
    "#d7b490",
    "#fac47b",
    "#89dcd4",
    "#ff9c8b",
    "#ffc8d4",
    "#ffda86",
    "#b2d8fa",
    "#d3de96",
    "#a9dcde",
    "#f9d895",
    "#deb6ed",
    "#ffce92",
    "#cee3ea",
    "#c3d4fa",
    "#faa88e",
    "#f6b967",
    "#d7b1ea",
    "#b8e3dc",
    "#f99f9f",
    "#ece1b8",
    "#ffaf92",
    "#ffd0a2",
    "#ffc9b2",
    "#cceae3",
    "#ded0b8",
    "#ddd",
    "#ddd",
    "#ffb47c",
    "#ffda79",
    "#d7dd94",
    "#ddd",
    "#ddd",
    "#ddd",
    "#ddd",
    "#f6bd92",
    "#ddd",
  ];
  return (
    <main
      className="report"
      style={{ "--tone": colors[c.id] } as React.CSSProperties}
    >
      <section className="wrap split portrait">
        <Pic c={c} lazy={false} />
        <article>
          <small>{books[c.book - 1][l]}</small>
          <h2>{c.name[l]}</h2>
          <Count value={c.score} />
          <h3>{arch}</h3>
          <p>
            {standout
              ? t("Близкая черта", "Shared tendency") +
                " · " +
                compare(standout.i)
              : t(
                  "Ближайший профиль по совокупности ответов",
                  "Closest overall pattern",
                )}
          </p>
          {far.length > 0 && (
            <p>
              {t("Различие", "Difference")} · {compare(far[0].i)}
            </p>
          )}
          {c.limited && (
            <p>
              {t(
                "О герое известно немного. Это предположительная интерпретация по доступным шкалам.",
                "Evidence is limited. This is a tentative reading of the comparable traits.",
              )}{" "}
              {c.overlap}/32
            </p>
          )}
          <small>
            {t("Иллюстрация · модель", "Illustration · model")} {version}
          </small>

          {mix && (
            <p>
              {t("Смешанный портрет", "Blended portrait")} · {other.name[l]}{" "}
              {other.score.toFixed(1)}%
            </p>
          )}
          <button
            className="gold"
            onClick={() => {
              show(true);
              setTimeout(
                () => document.getElementById("details")?.scrollIntoView(),
                50,
              );
            }}
          >
            {t("Полный отчёт", "Full report")}
            <ArrowDown />
          </button>
        </article>
      </section>
      <div className="narrow" id="details">
        <div className="line metrics">
          <span>
            {t("Ответы", "Answers")}{" "}
            <b>
              {p.count}/{n}
            </b>
          </span>
          <span>
            {t("Устойчивость", "Stability")} <b>{number(st)}%</b>
          </span>
          <span>
            {t("Канон", "Canon")}{" "}
            <b>
              {c.confidence > 0.8
                ? t("Подробный", "Extensive")
                : c.confidence > 0.6
                  ? t("Средний", "Moderate")
                  : t("Частичный", "Partial")}
            </b>
          </span>
        </div>
        <p>
          {t(
            "Сходство отражает ответы, а не вероятность или моральную оценку. Устойчивость — доля пересчётов без одного ответа с тем же лидером.",
            "Similarity reflects responses, not probability or moral judgment. Stability is the share of single-answer omissions that preserve the leader.",
          )}
        </p>
        {n === 24 && (
          <p className="muted">
            {t(
              "В Express часть черт представлена одним выбором. При близких процентах сравни несколько верхних профилей.",
              "Some Express traits rest on one choice. When scores are close, compare several leading profiles.",
            )}
          </p>
        )}
        <div className={full ? "" : "summaryOnly"}>
          <div className="line tabs noPrint">
            {sides.map((s, i) => (
              <button key={i} aria-pressed={tab === i} onClick={() => open(i)}>
                {s}
              </button>
            ))}
          </div>
          {sides.map((s, i) => (
            <div key={i} className={tab === i ? "fade" : "printOnly"}>
              <h3>{s}</h3>
              {
                [
                  <>
                    <p>
                      {c.intro[l]} {canon && c.canon[l]}
                    </p>
                    <h3>{t("Почему именно ты", "Why this match")}</h3>
                    <p>
                      {t(
                        "Ближайшие шкалы. Слева твоя оценка, справа — литературная.",
                        "Closest dimensions. Your score first, literary estimate second.",
                      )}
                    </p>
                    {[3, 29, 30, 31, 32, 34, 37].includes(c.id) && (
                      <p>
                        {t(
                          "Сходство в способе принимать решения не говорит о жестокости, отношении к власти или выборе допустимых средств. У каждой из этих тем свои основания.",
                          "A similar decision style says nothing by itself about cruelty, attitudes to power or what means you would accept.",
                        )}
                      </p>
                    )}
                    {why.length
                      ? rows(why)
                      : t(
                          "Нет совпадений с разницей до 15 пунктов.",
                          "No axes within 15 points.",
                        )}
                    <h3>{t("Где вы расходитесь", "Where you differ")}</h3>
                    {far.length
                      ? rows(far)
                      : t(
                          "На сравнимых шкалах нет разрыва в 20 пунктов.",
                          "No comparable trait differs by 20 points or more.",
                        )}
                  </>,
                  <>
                    {rules.length ? (
                      rules.map((x) => (
                        <article key={x.title}>
                          <b>{x.title}</b>
                          <p>{x.body}</p>
                        </article>
                      ))
                    ) : (
                      <p>
                        {t(
                          "Ярких сочетаний мало. Сравни крайние ответы в разных обстоятельствах.",
                          "Few strong pairings. Compare extreme answers across contexts.",
                        )}
                      </p>
                    )}
                    {axes([8, 15, 18, 22, 27, 30])}
                  </>,
                  <>
                    {axes([13, 19, 21, 23, 24, 25, 26])}
                    {evidence(23)}
                    {evidence(25)}
                  </>,
                  <>
                    <p className="muted">
                      {t(
                        "Это возможный сценарий. Если ответы не указывают на явное предпочтение, выбор остаётся открытым.",
                        "This is one possible scenario. Where answers show no clear preference, the choice stays open.",
                      )}
                    </p>
                    {school(
                      10,
                      "Перед матчем по квиддичу ты распределяешь роли. Попробуй оставить игрокам возможность поменяться позициями.",
                      "Before a Quidditch match you assign roles. Leave room for allies to swap roles.",
                      "Перед матчем по квиддичу ты находишь способ помочь команде, даже если ты не капитан.",
                      "Before a Quidditch match you choose a useful role away from command.",
                    )}
                    {school(
                      1,
                      "Перед походом в Запретный лес ты намечаешь два маршрута отступления.",
                      "Before entering the Forbidden Forest you draw two escape routes.",
                      "На развилке в Запретном лесу ты сверяешься с обстановкой, прежде чем выбрать путь.",
                      "At a fork in the Forbidden Forest you read conditions before choosing a route.",
                    )}
                    {school(
                      23,
                      "Новому старосте ты сразу доверяешь часть карты.",
                      "You trust a new prefect with part of the map.",
                      "Доверие к старосте начинается с совместного обхода школы.",
                      "You get to know the prefect on a shared patrol.",
                    )}
                    {school(
                      28,
                      "Если нарушен уговор в дуэльном клубе, ты потребуешь объяснения при группе.",
                      "After a breach at duelling club you ask for an explanation in front of the group.",
                      "Нарушение правил дуэли ты попробуешь обсудить наедине.",
                      "You try to discuss a duelling dispute privately.",
                    )}
                    {school(
                      15,
                      "Даже ради Кубка школы тебе трудно переступить через данное слово.",
                      "Breaking your word may cost more than losing the House Cup.",
                      "Когда правила сталкиваются, ты оцениваешь цену каждого выхода для тех, кто рядом.",
                      "When rules collide you weigh each outcome for nearby allies.",
                    )}
                    {axes([5, 9, 16, 17, 29, 31])}
                  </>,
                ][i]
              }
            </div>
          ))}
          <h3>{t("Внутренний компас", "Inner compass")}</h3>
          {axes([0, 1, 2, 3, 4, 6, 7, 10, 11, 12, 14, 20, 28])}
          {p.bins.some((b) => Math.max(...b) - Math.min(...b) >= 75) && (
            <p>
              {t(
                "В разных ситуациях твой выбор менялся. Это может зависеть от контекста.",
                "Your choices shifted across situations. Context can matter.",
              )}{" "}
              {p.bins
                .map((b, i) =>
                  Math.max(...b) - Math.min(...b) >= 75 ? traits[i][l] : "",
                )
                .filter(Boolean)
                .join(" · ")}
            </p>
          )}
          <h3>
            {t("Почему не", "Why not")} {other.name[l]}?
          </h3>
          <p>
            {edge !== undefined ? (
              <>
                {t("Ближе к первому профилю", "Closer to the first profile")} —{" "}
                {traits[edge][l]}. {me} {number(v[edge])} · {c.name[l]}{" "}
                {c.v[edge]} · {other.name[l]} {other.v[edge]}.
              </>
            ) : (
              t(
                "Отдельная общая черта не объясняет разницу. Важны вес и охват доступных шкал.",
                "No single shared trait explains the gap. Weighting and coverage matter.",
              )
            )}{" "}
            {other.intro[l]}
          </p>
          <h2>{t("Сравнение", "Comparison")}</h2>
          <div className="noPrint">
            <select
              aria-label={t("Сравнить", "Compare")}
              value={id}
              onChange={(e) => choose(+e.target.value)}
            >
              {top.slice(1).map((x) => (
                <option key={x.id} value={x.id}>
                  {x.name[l]}
                </option>
              ))}
            </select>
          </div>
          <Radar
            vectors={[v, c.v, second.v].map((vec) =>
              vec.map((x, i) =>
                v[i] === null || c.v[i] === null || second.v[i] === null
                  ? null
                  : x,
              ),
            )}
            names={[me, c.name[l], second.name[l]]}
          />
          <p>
            {t(
              "Средние по общим шкалам в порядке легенды. При пропуске группы контур скрыт. Чем дальше от центра, тем выше значение. Прочерк означает пропуск.",
              "Shared-axis averages in legend order. Missing groups hide the outline. Farther from center means a higher score. Dashes indicate missing data.",
            )}
          </p>
          <details>
            <summary>{t("Все 32 шкалы", "All 32 dimensions")}</summary>
            {traits.map((x, i) => (
              <article key={i}>
                <div className="line">
                  {x[l]}
                  <b>
                    {number(v[i])} / {number(c.v[i])} / {number(second.v[i])}
                  </b>
                </div>
                {[v, c.v, second.v].map((vec, j) => (
                  <div
                    className={"bar b" + j}
                    key={j}
                    style={{ width: (vec[i] || 0) + "%" }}
                  />
                ))}
              </article>
            ))}
          </details>
          <h3>{t("Ценности", "Values")}</h3>
          {traits.slice(13, 21).map((x, i) => (
            <div key={i}>
              {x[l]} · {number(v[i + 13])}
              <progress max="100" value={v[i + 13] || 0} />
            </div>
          ))}
          <h3>{t("Архетипы", "Archetypes")}</h3>
          <p>
            {t(
              "Средние значения связанных черт, независимо от рейтинга.",
              "Averages of related traits, independent of character rank.",
            )}
          </p>
          {ar.map((x) => (
            <div key={x.name[0]}>
              {x.name[l]} · {number(x.score)}
              <progress max="100" value={x.score} />
            </div>
          ))}
          <h2>{t("Твои отражения", "Your reflections")}</h2>
          <div className="noPrint">
            <Filter book={book} set={set} />
          </div>
          {top.map((x, j) => (
            <article
              key={x.id}
              className={"rank " + (book && book !== x.book ? "printOnly" : "")}
            >
              <Pic c={x} lazy={false} />
              <div>
                <b>
                  {x.eligible ? j + 1 + ". " : ""}
                  {x.name[l]} ·{" "}
                  {x.eligible
                    ? x.score.toFixed(1) + "%"
                    : t("Не хватает ответов", "Insufficient coverage")}
                </b>
                {x.limited && (
                  <div className="muted">
                    {t("Ограниченные сведения", "Limited evidence")} ·{" "}
                    {x.overlap}/{x.known} {t("известных шкал", "known axes")}
                  </div>
                )}
                {x.eligible && <progress max="100" value={x.score} />}
                {j < 5 && (
                  <p>
                    {j > 1 && x.intro[l]}{" "}
                    {t("Минимальные расхождения", "Smallest gaps")} —{" "}
                    {matches(v, x.v)
                      .slice(0, 3)
                      .map(
                        (y) =>
                          traits[y.i][l] +
                          " (" +
                          number(v[y.i]) +
                          " / " +
                          x.v[y.i] +
                          ")",
                      )
                      .join(", ")}
                    .
                  </p>
                )}
                {j > 0 && (
                  <button
                    className="noPrint"
                    onClick={() => {
                      choose(x.id);
                      document.querySelector(".radar")?.scrollIntoView();
                    }}
                  >
                    {t("Сравнить", "Compare")}
                  </button>
                )}
              </div>
            </article>
          ))}
        </div>
        <Export top={top} arch={arch} />
        <div className="noPrint">
          <button onClick={reset}>{t("Архив результатов", "Results archive")}</button>
          <button onClick={() => go("method")}>
            {t("Методология", "Method")}
          </button>
        </div>
      </div>
    </main>
  );
}
