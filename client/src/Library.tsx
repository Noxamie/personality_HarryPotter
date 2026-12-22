import { useState } from "react";
import { books, useLang, Pic, Filter } from "./shared";
import { cast, rated, traits } from "./model";
export default function Library({ page }: { page: string }) {
  const { t, l, go, canon } = useLang(),
    [book, set] = useState(0),
    [id, choose] = useState(-1),
    c = cast[id];
  if (page === "catalog")
    return (
      <section className="wrap fade">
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
                <p>{c.intro[l]}</p>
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
                "в рейтинге. Восемь профилей основаны на ограниченных сведениях. Все портреты — художественные интерпретации. Книга обозначает основную эпоху профиля.",
                "ranked. Eight profiles have limited evidence. All portraits are artistic interpretations. The book indicates the main period of each portrait.",
              )}
            </p>
            <Filter book={book} set={set} />
            <div className="grid">
              {cast
                .filter((x) => !book || x.book === book)
                .map((x) => (
                  <button
                    key={x.id}
                    onClick={() => {
                      choose(x.id);
                      scrollTo(0, 0);
                    }}
                  >
                    <Pic c={x} />
                    <h3>{x.name[l]}</h3>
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
              "Мы сопоставляем твои решения с литературными интерпретациями по 32 шкалам. Ответ даёт сведения об одной, двух или трёх чертах. Пропуски не считаются нейтральным ответом. Чем меньше наблюдений, тем осторожнее вывод.",
              "We compare your decisions to literary readings on 32 dimensions. Each choice informs one to three axes. Skips are excluded. Fewer observations warrant more caution.",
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
