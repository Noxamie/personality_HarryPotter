import { Radar } from "./Radar";
import { houses } from "./sorting";
import images from "./images.json";
import type { Run } from "./Quiz";
import { compute, rank, arche, archetypes, matches } from "./model";
import { useState } from "react";
import { books, useLang, Pic, Filter } from "./shared";
import { cast, rated, traits } from "./model";
export default function Library({
  page,
  run,
}: {
  page: string;
  run: Run | null;
}) {
  const { t, l, go, canon } = useLang(),
    [book, set] = useState(0),
    [id, choose] = useState(-1),
    [house, H] = useState(-1),
    [group, G] = useState(-1),
    [epoch, E] = useState(-1),
    [ar, A] = useState(-1),
    [other, O] = useState(-1),
    [sort, S] = useState(-1),
    c = cast[id];
  const me = run ? compute(run.n, run.a) : null,
    ranking = me ? rank(me) : [];
  const score = (n: number) =>
    ranking.find((x) => x.id === n && x.eligible)?.score;
  const epochs = [
    t("До первой войны", "Before the first war"),
    t("Время первой войны", "First war era"),
    t("Школьные годы Гарри", "Harry’s school years"),
  ];
  const groups = [
    t("Преподаватели", "Teachers"),
    t("Министерство или Орден", "Ministry or Order"),
    t("Чемпионы", "Champions"),
    t("Игроки в квиддич", "Quidditch players"),
    t("Другие", "Others"),
  ];
  const houseName = (i: number) =>
    houses.find((h) => h.id === i)?.name[l] ||
    t("Не установлен / другая школа", "Unknown / other school");
  const filter = (
    label: string,
    labels: string[],
    v: number,
    set: (n: number) => void,
  ) => (
    <select value={v} aria-label={label} onChange={(e) => set(+e.target.value)}>
      <option value="-1">{label}</option>
      {labels.map((s, i) => (
        <option key={i} value={i}>
          {s}
        </option>
      ))}
    </select>
  );
  const selected =
    other >= 0 ? cast[other] : me ? null : cast[id === 0 ? 1 : 0];
  const dest = selected?.v || me?.v,
    who = selected?.name[l] || t("Ты", "You");
  const shown = cast
    .filter(
      (x) =>
        (!book || x.book === book) &&
        (house < 0 || x.house === house) &&
        (group < 0 || x.group === group) &&
        (epoch < 0 || x.epoch === epoch) &&
        (ar < 0 || arche(x.v)[0].name[l] === archetypes[ar].split("|")[l]),
    )
    .sort((x, y) =>
      sort < 0
        ? x.id - y.id
        : ((score(y.id) ?? -1) - (score(x.id) ?? -1)) * (sort === 0 ? 1 : -1),
    );

  if (page === "catalog")
    return (
      <section className="wrap fade library">
        {c ? (
          <>
            <button onClick={() => choose(-1)}>
              ← {t("Все персонажи", "All characters")}
            </button>
            <div className="split">
              <Pic c={c} lazy={false} />
              <article>
                <small>{books[c.book - 1][l]}</small>
                <h2>{c.name[l]}</h2>
                <small>
                  {houseName(c.house)} · {epochs[c.epoch]} · {groups[c.group]}
                </small>
                <p>{c.intro[l]}</p>
                <p>{c.bio[l]}</p>
                <p>
                  {arche(c.v)[0].name[l]} ·{" "}
                  {c.v
                    .map((x, i) => ({ x: x ?? 0, i }))
                    .sort((a, b) => b.x - a.x)
                    .slice(0, 3)
                    .map((x) => traits[x.i][l])
                    .join(" · ")}
                </p>
                <a target="_blank" rel="noreferrer" href={images[c.id].source}>
                  {t(
                    "Официальная галерея · возможны спойлеры",
                    "Official file · possible spoilers",
                  )}{" "}
                  ↗
                </a>
                <br />
                {canon && <p>{c.canon[l]}</p>}
                <small>
                  {t(
                    "Иллюстрация · авторская интерпретация",
                    "Artwork · artistic interpretation",
                  )}
                  <br />
                  {c.v.includes(null)
                    ? t(
                        "Ограниченный профиль · гипотезы",
                        "Limited profile · tentative readings",
                      )
                    : t("В рейтинге", "Ranked")}
                </small>
              </article>
            </div>
            <h3>{t("Сравнить с", "Compare with")}</h3>
            <select
              aria-label={t("Второй профиль", "Other profile")}
              value={selected?.id ?? -1}
              onChange={(e) => O(+e.target.value)}
            >
              {me && (
                <option value="-1">{t("Мой профиль", "My profile")}</option>
              )}
              {cast
                .filter((x) => x.id !== c.id)
                .map((x) => (
                  <option key={x.id} value={x.id}>
                    {x.name[l]}
                  </option>
                ))}
            </select>
            {dest && (
              <>
                <div className="comparePics">
                  <Pic c={c} />
                  {selected && <Pic c={selected} />}
                </div>
                <Radar
                  vectors={[c.v, dest].map((v) =>
                    v.map((x, i) =>
                      c.v[i] === null || dest[i] === null ? null : x,
                    ),
                  )}
                  names={[c.name[l], who]}
                />
                {matches(c.v, dest)
                  .slice(-2)
                  .reverse()
                  .map(({ i }) => (
                    <p key={i}>
                      <b>{traits[i][l]}</b> · {c.name[l]} {c.v[i]} / {who}{" "}
                      {Math.round(dest[i]!)}.{" "}
                      {t("Выше в профиле", "Higher for")} ·{" "}
                      {c.v[i]! > dest[i]! ? c.name[l] : who}
                    </p>
                  ))}
                {selected && <p>{selected.intro[l]}</p>}
              </>
            )}
            {c.confidence > 0 && (
              <div className="grid">
                {traits.map((x, i) => (
                  <div key={i}>
                    {x[l]} · {c.v[i] ?? "—"}
                    {c.v[i] !== null && (
                      <>
                        <progress max={100} value={c.v[i] || 0} />
                        {c.v.includes(null) && (
                          <small>
                            {t("Опора на текст", "Evidence")} ·{" "}
                            {c.rel[i] >= 0.55
                              ? t("средняя", "moderate")
                              : t("слабая", "weak")}
                          </small>
                        )}
                      </>
                    )}
                  </div>
                ))}
              </div>
            )}
          </>
        ) : (
          <>
            <small>ARCHIVE • 01—{cast.length}</small>
            <h2>{t("Персонажи", "Characters")}</h2>
            <p>
              {rated.length}{" "}
              {t(
                "в рейтинге. Восемь профилей основаны на ограниченных сведениях. Все портреты — художественные интерпретации. Книга указывает на опорный эпизод.",
                "ranked. Eight profiles have limited evidence. All portraits are artistic interpretations. The book identifies a reference episode.",
              )}
            </p>
            <div className="filters">
              <Filter book={book} set={set} />
              {filter(
                t("Факультет", "House"),
                [0, 1, 2, 3, 4].map(houseName),
                house,
                H,
              )}
              {filter(t("Эпоха", "Era"), epochs, epoch, E)}
              {filter(t("Группа", "Group"), groups, group, G)}
              {filter(
                t("Архетип", "Archetype"),
                archetypes.map((x) => x.split("|")[l]),
                ar,
                A,
              )}
              {me &&
                filter(
                  t("Сходство", "Similarity"),
                  [
                    t("Сначала близкие", "Closest first"),
                    t("Сначала далёкие", "Most distant first"),
                  ],
                  sort,
                  S,
                )}
            </div>
            {!shown.length && (
              <p>
                {t(
                  "Нет совпадений. Смени фильтры.",
                  "No results. Try different filters.",
                )}
              </p>
            )}
            <div className="grid">
              {shown.map((x) => (
                <button
                  key={x.id}
                  onClick={() => {
                    choose(x.id);
                    O(-1);
                    scrollTo(0, 0);
                  }}
                >
                  <Pic c={x} />
                  <h3>{x.name[l]}</h3>
                  {score(x.id) !== undefined && (
                    <b>{score(x.id)!.toFixed(1)}%</b>
                  )}
                  <small>
                    {x.confidence
                      ? books[x.book - 1][l]
                      : t("Вне рейтинга", "Unranked")}
                  </small>
                </button>
              ))}
            </div>
          </>
        )}
      </section>
    );
  return (
    <section className="narrow fade">
      {page === "privacy" ? (
        <>
          <h2>{t("Приватность", "Privacy")}</h2>
          <p>
            {t(
              "Язык, оформление и ответы остаются в localStorage этого браузера до удаления через настройки. Любой, у кого есть доступ к этому профилю браузера, может их увидеть. Нет регистрации и аналитики. Хостинг GitHub Pages получает стандартные сетевые запросы. Внешние ссылки ведут на сайты со своей политикой.",
              "Language, appearance and answers stay in this browser’s localStorage until cleared in settings. Anyone using this browser profile can see them. No accounts or analytics. GitHub Pages receives ordinary network requests. External links have separate policies.",
            )}
          </p>
          <p>
            {t(
              "Ссылка на результат включает только выбранную для публикации пару из имени героя и процента. Файл отчёта содержит личные ответы.",
              "A shared result URL includes only the selected character and score. Report files contain personal answers.",
            )}
          </p>
        </>
      ) : page === "books" ? (
        <>
          <h2>{t("Семь романов", "Seven novels")}</h2>
          {books.map((b, i) => (
            <article key={i}>
              <small>
                J. K. Rowling · {[1997, 1998, 1999, 2000, 2003, 2005, 2007][i]}
              </small>
              <h3>{b[l]}</h3>
              <p>
                {
                  [
                    [
                      "Как найти своё место среди незнакомцев?",
                      "How do you find your place among strangers?",
                    ],
                    [
                      "Слухи и страх перед чужим происхождением.",
                      "Rumour and the fear of difference.",
                    ],
                    [
                      "Кому верить, когда память обманчива?",
                      "Who can you trust when memory misleads?",
                    ],
                    [
                      "Цена победы и солидарность соперников.",
                      "The cost of victory and solidarity between rivals.",
                    ],
                    [
                      "Сопротивление в школьных стенах.",
                      "Resistance inside a school.",
                    ],
                    [
                      "Секреты наставников и цена обещания.",
                      "Mentors’ secrets and the cost of a promise.",
                    ],
                    [
                      "Что остаётся от дружбы в изгнании?",
                      "What survives of friendship in exile?",
                    ],
                  ][i][l]
                }
              </p>
            </article>
          ))}
          <h3>{t("Источники", "Sources")}</h3>
          <a href="https://www.harrypotter.com/">Harry Potter</a>　
          <a href="https://github.com/Noxamie/personality_HarryPotter/blob/main/SOURCES.md">
            {t("Библиография", "Bibliography")}
          </a>
        </>
      ) : (
        <>
          <h2>{t("Методология", "Method")}</h2>
          <p>
            {t(
              "Шляпа сравнивает семь приоритетов каждого факультета с твоими ответами независимо от героя. При разрыве до трёх пунктов можно выбрать один из двух близких факультетов.",
              "The Hat weighs seven priorities per house independently of your character. Within three points, you can choose between the two leading houses.",
            )}
          </p>
          <p>
            {t(
              "Мы сопоставляем твои решения с литературными интерпретациями по 36 шкалам. Ответ даёт сведения об одной, двух или трёх чертах. Пропуски не считаются нейтральным ответом. Чем меньше наблюдений, тем осторожнее вывод.",
              "We compare your decisions to literary readings on 36 dimensions. Each choice informs one to three axes. Skips are excluded. Fewer observations warrant more caution.",
            )}
          </p>
          <p>
            {t(
              "60% дистанции даёт взвешенное среднеквадратичное расхождение, 40% — различие направлений относительно середины шкал. Вес зависит от покрытия и силы литературных оснований. Для восьми неполных профилей сравниваем минимум пять шкал и 60% известных черт по трём и более ответам. Чем меньше оснований, тем ближе оценка к твоему среднему сходству с полными профилями. Устойчивость показывает, как часто лидер сохраняется при поочерёдном исключении одного ответа.",
              "Distance combines weighted root mean square error (60%) and directional difference around the midpoint (40%). Weights reflect coverage and literary evidence. Limited profiles require five axes, at least 60% of known traits and three or more answers. Less evidence pulls the score toward your average similarity to full profiles. Stability measures how often the leader survives removing each answer in turn.",
            )}
          </p>
          <p>
            {t(
              "Разрыв меньше двух пунктов даёт смешанный портрет. Проценты независимы. У модели нет клинической или статистической валидации. Сходство с героем ничего не говорит о твоей нравственности.",
              "Gaps below two points yield a blended portrait. Scores are independent. There is no clinical or statistical validation. Matching a character says nothing about your morality.",
            )}
          </p>
          <a href="https://github.com/Noxamie/personality_HarryPotter/blob/main/SCORING.md">
            {t("Формулы и проверка", "Scoring and validation")}
          </a>
          {traits.map((x, i) => (
            <details key={i}>
              <summary>
                {i + 1}. {x[l]}
              </summary>
              {x[l + 2]} ↔ {x[l + 4]}
            </details>
          ))}
        </>
      )}
      <button onClick={() => go("home")}>← HOGWARTS</button>
    </section>
  );
}
