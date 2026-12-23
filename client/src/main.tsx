import { Scene } from "./Journey";
import { volumeTo, volume } from "./shared";
import React, { useEffect, useState, lazy, Suspense } from "react";
import { createRoot } from "react-dom/client";
import {
  ArrowRight,
  ChevronDown,
  VolumeX,
  Volume2,
  SlidersHorizontal,
  Menu,
  X,
  RotateCcw,
} from "lucide-react";
import { context, base, themes, play, acts, Pic } from "./shared";
import { modes, cast, compute } from "./model";
import { Quiz, type Run } from "./Quiz";
import { transfer, bankVersion } from "./session";
import { sortHouse } from "./sorting";
import Library from "./Library";
import "@fontsource/cinzel/latin-500.css";
import "@fontsource/cormorant-garamond/cyrillic-500.css";
import "@fontsource/cormorant-garamond/latin-500.css";
import "@fontsource/manrope/cyrillic-500.css";
import "@fontsource/manrope/latin-500.css";
import "./style.css";
import "./journey.css";
const Report = lazy(() => import("./Report"));
const key = "hogwarts.mirror.v2";
function read() {
  try {
    return JSON.parse(localStorage.getItem(key) || "{}") || {};
  } catch {
    return {};
  }
}
const initial = read(),
  shared = /^#mirror=(\d{1,2})-(\d{1,4})$/.exec(location.hash);
// In 2.0 either kind of run occupied the same slot.
const oldSorting = initial.run?.n === 20;
const particles = (
  <div className="sparks" aria-hidden>
    {Array.from({ length: 42 }, (_, i) => (
      <i
        key={i}
        style={{
          left: ((i * 37) % 100) + "%",
          top: ((i * 53) % 100) + "%",
          animationDelay: -i * 0.71 + "s",
          animationDuration: 6 + (i % 8) + "s",
        }}
      />
    ))}
  </div>
);
function App() {
  const [l, lang] = useState<number>(initial.l || 0),
    [theme, setTheme] = useState(initial.theme || 0),
    [canon, spoilers] = useState(!!initial.canon),
    [motion, animate] = useState(initial.motion ?? true),
    [mainPref, setMainPref] = useState<number>(
      oldSorting ? 0 : initial.pref || 0,
    ),
    [hatPref, setHatPref] = useState<number>(
      (oldSorting ? initial.pref : initial.ceremonyPref) || 0,
    ),
    [sorting, select] = useState<boolean>(oldSorting || !!initial.sorting),
    [fresh, setFresh] = useState(false),
    [audio, sound] = useState(false),
    [menu, panel] = useState(""),
    [main, saveMain] = useState<Run | null>(
      oldSorting ? null : initial.run || null,
    ),
    [ceremony, saveHat] = useState<Run | null>(
      (oldSorting ? initial.run : initial.ceremony) || null,
    ),
    run = sorting ? ceremony : main,
    save = sorting ? saveHat : saveMain,
    pref = sorting ? hatPref : mainPref,
    prefer = sorting ? setHatPref : setMainPref,
    ceremonyHat = React.useMemo(
      () =>
        ceremony?.pos === 20 && ceremony.version === bankVersion
          ? sortHouse(compute(20, ceremony.a), hatPref)
          : undefined,
      [ceremony, hatPref],
    ),
    archive = React.useRef<HTMLDialogElement>(null),
    [n, mode] = useState(60),
    [error, fail] = useState(false);
  const reduce =
    matchMedia("(prefers-reduced-motion: reduce)").matches || !motion;
  const [page, setPage] = useState<string>(
    shared && cast[+shared[1]] && +shared[2] <= 1000
      ? "shared"
      : !initial.seen && !reduce
        ? "intro"
        : run?.version === bankVersion &&
            (initial.page === "quiz" || initial.page === "result")
          ? run.pos === run.n
            ? "result"
            : "quiz"
          : "home",
  );
  const t = (r: string, e: string) => (l ? e : r);
  const go = (s: string) => {
    panel("");
    setPage(s);
    scrollTo(0, 0);
  };
  // Only stable screens go into history. A completed quiz becomes its report.
  const route =
    page === "chapter"
      ? "quiz"
      : page === "sorting" || page === "reveal"
        ? "result"
        : page === "intro"
          ? "home"
          : page;
  const previous = React.useRef<{ route: string; sorting: boolean } | null>(
    null,
  );
  const popping = React.useRef(false);
  useEffect(() => {
    const state = { route, sorting };
    const replace =
      !previous.current ||
      popping.current ||
      (previous.current?.route === "quiz" && route === "result");
    if (
      route !== previous.current?.route ||
      sorting !== previous.current?.sorting ||
      popping.current
    ) {
      history[replace ? "replaceState" : "pushState"](
        state,
        "",
        route === "shared" ? location.href : location.pathname,
      );
    }
    previous.current = state;
    popping.current = false;
  }, [route, sorting]);
  useEffect(() => {
    function back(e: PopStateEvent) {
      if (!e.state?.route) return;
      const { route, sorting: wasSorting } = e.state;
      const target = wasSorting ? ceremony : main;
      const screen = ["quiz", "result", "few"].includes(route)
        ? target?.version !== bankVersion
          ? "home"
          : target.pos === target.n
            ? "result"
            : "quiz"
        : route;
      if (screen === page && wasSorting === sorting) return;
      popping.current = true;
      select(wasSorting);
      go(screen);
    }
    window.addEventListener("popstate", back);
    return () => window.removeEventListener("popstate", back);
  }, [page, main, ceremony, sorting]);
  useEffect(() => {
    document.documentElement.lang = l ? "en" : "ru";
    document.body.dataset.theme = theme;
    document.body.classList.toggle("still", reduce);
    try {
      localStorage.setItem(
        key,
        JSON.stringify({
          l,
          theme,
          canon,
          motion,
          run: main,
          pref: mainPref,
          ceremony,
          ceremonyPref: hatPref,
          sorting,
          seen: true,
          page:
            page === "quiz" || page === "chapter"
              ? "quiz"
              : page === "result" || page === "reveal" || page === "sorting"
                ? "result"
                : "home",
        }),
      );
    } catch {
      fail(true);
    }
  }, [
    page,
    l,
    theme,
    canon,
    motion,
    main,
    mainPref,
    ceremony,
    hatPref,
    sorting,
  ]);
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (e.key === "Escape") panel("");
    };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [page, reduce]);
  function update(r: Run, chapter: boolean) {
    save(r);
    if (r.pos === r.n) {
      prefer(0);
      go(reduce ? "result" : "sorting");
    } else if (chapter) {
      play(audio, 1);
      go(reduce ? "quiz" : "chapter");
    } else {
      play(audio, 4);
      scrollTo(0, 0);
    }
  }
  const nav = (
    <>
      {[
        ["home", "Главная", "Home"],
        ["catalog", "Персонажи", "Characters"],
        ["books", "Книги", "Books"],
        ["method", "Методология", "Method"],
      ].map(([s, r, e]) => (
        <button
          key={s}
          aria-current={page === s ? "page" : undefined}
          onClick={() => go(s)}
        >
          {t(r, e)}
        </button>
      ))}
    </>
  );
  const mark = <img className="mark" alt="" src={base + "mark.svg"} />;
  const settings = (
    <>
      <label>
        <input
          type="checkbox"
          checked={canon}
          onChange={() => spoilers(!canon)}
        />
        {t("Полный канон · со спойлерами", "Full canon · spoilers")}
      </label>
      <label>
        <input
          type="checkbox"
          checked={motion}
          onChange={() => animate(!motion)}
        />
        {t("Эффекты движения", "Motion effects")}
      </label>
    </>
  );
  const start = (size = n) => {
    const short = size === 20;
    const existing = short ? ceremony : main;
    if (
      existing &&
      !confirm(
        short
          ? t("Заменить сохранённую церемонию?", "Replace your saved ceremony?")
          : t(
              "Заменить сохранённое основное исследование?",
              "Replace your saved character study?",
            ),
      )
    )
      return;
    const a = short || fresh ? {} : transfer(ceremony, size);
    const reused = Object.keys(a).map(Number);
    (short ? saveHat : saveMain)({
      n: size,
      version: bankVersion,
      pos: 0,
      a,
      reused,
      seed: Math.floor(Math.random() * 10000),
    });
    (short ? setHatPref : setMainPref)(0);
    select(short);
    setFresh(false);
    go(short || reduce ? "quiz" : "chapter");
  };
  function resume(short: boolean) {
    const target = short ? ceremony : main;
    if (target?.version !== bankVersion) return short ? start(20) : go("modes");
    select(short);
    go(target.pos === target.n ? "result" : "quiz");
  }
  const modesView = () =>
    document
      .getElementById("modes")
      ?.scrollIntoView({ behavior: reduce ? "instant" : "smooth" });
  const saved = main?.version === bankVersion ? main : null;
  const ceremonySaved = ceremony?.version === bankVersion ? ceremony : null;
  const counts = modes.map(
    (size) => Object.keys(transfer(ceremony, size)).length,
  );
  const opening = page === "intro",
    chapter = page === "chapter",
    reveal = page === "reveal";
  return (
    <context.Provider
      value={{ l, canon, go, t, applyTheme: setTheme, pref, prefer }}
    >
      <div
        onClickCapture={(e) => {
          if ((e.target as Element).closest("button")) play(audio);
        }}
      >
        {error && (
          <aside>
            {t(
              "Хранилище недоступно. Прогресс останется только до перезагрузки.",
              "Storage unavailable. Progress lasts until reload.",
            )}
          </aside>
        )}
        {opening || chapter || reveal || page === "sorting" ? (
          <Scene key={page} page={page} run={run} audio={audio} />
        ) : (
          <>
            <header className={page === "home" ? "overlay" : ""}>
              <button className="brand" onClick={() => go("home")}>
                {mark} HOGWARTS
              </button>
              <nav>{nav}</nav>
              <div className="tools">
                <button
                  aria-label={t("Звук", "Sound")}
                  aria-pressed={audio}
                  onClick={() => {
                    sound(!audio);
                    play(!audio, 1);
                  }}
                >
                  {audio ? <Volume2 /> : <VolumeX />}
                </button>
                <button onClick={() => lang(1 - l)}>
                  {l ? "EN" : "RU"} <ChevronDown size={13} />
                </button>
                <button
                  aria-label={t("Настройки", "Settings")}
                  onClick={() => panel(menu === "set" ? "" : "set")}
                >
                  <SlidersHorizontal />
                </button>
                <button
                  className="burger"
                  aria-label="Menu"
                  onClick={() => panel(menu === "nav" ? "" : "nav")}
                >
                  <Menu />
                </button>
              </div>
            </header>
            {menu && (
              <>
                <div className="shade" onClick={() => panel("")} />
                <aside className="popup">
                  <button aria-label="Close" onClick={() => panel("")}>
                    <X />
                  </button>
                  {menu === "nav" ? (
                    nav
                  ) : (
                    <>
                      <small>{t("Оформление", "Appearance")}</small>
                      {themes.map((v, i) => (
                        <button
                          key={v}
                          aria-pressed={theme === i}
                          onClick={() => setTheme(i)}
                        >
                          {v}
                        </button>
                      ))}
                      {settings}
                      <label>
                        {t("Громкость", "Volume")}
                        <input
                          type="range"
                          min="0"
                          max="1"
                          step=".05"
                          defaultValue={volume}
                          onChange={(e) => volumeTo(+e.currentTarget.value)}
                        />
                      </label>
                      <button onClick={() => go("privacy")}>
                        {t("Приватность", "Privacy")}
                      </button>
                      <button
                        onClick={() => {
                          if (
                            confirm(
                              t(
                                "Удалить ответы и настройки 2.0.1?",
                                "Clear 2.0.1 answers and settings?",
                              ),
                            )
                          ) {
                            localStorage.removeItem(key);
                            location.replace(location.pathname);
                          }
                        }}
                      >
                        {t("Удалить данные", "Clear data")}
                      </button>
                    </>
                  )}
                </aside>
              </>
            )}
            {page === "archive" ? (
              <main className="narrow center fade">
                <small>HOGWARTS · 2.0.1</small>
                <h2>{t("Архив версий", "Version archive")}</h2>
                <p>
                  {t(
                    "Здесь можно открыть результаты, сохранённые в этом браузере до обновления банка вопросов.",
                    "Open results saved in this browser before the question bank was updated.",
                  )}
                </p>
                <button onClick={() => go("home")}>
                  {t("Вернуться на главную", "Return home")}
                </button>
                <hr />
                <button
                  className="archiveLink"
                  onClick={() => archive.current?.showModal()}
                >
                  {t("Архивная версия 1.0", "Archived version 1.0")}
                </button>
                <dialog ref={archive} aria-labelledby="warning">
                  <p id="warning">
                    {t(
                      "Вы собираетесь открыть архивную версию HOGWARTS 1.0. Она использует устаревшие вопросы и модель расчёта. Рекомендуем актуальную версию",
                      "You are about to open the archived HOGWARTS 1.0. It uses outdated questions and a previous scoring model. We recommend the current version.",
                    )}
                  </p>
                  <button
                    className="gold"
                    onClick={() => archive.current?.close()}
                  >
                    {t(
                      "Остаться в актуальной версии",
                      "Stay in the current version",
                    )}
                  </button>
                  <button
                    onClick={() => {
                      archive.current?.close();
                      location.assign(base + "v1/" + (l ? "#en" : "#ru"));
                    }}
                  >
                    {t("Открыть архивную версию", "Open archived version")}
                  </button>
                </dialog>
              </main>
            ) : page === "home" || page === "modes" ? (
              <main className="fade">
                {page === "home" && (
                  <div
                    className="hero"
                    onPointerMove={(e) => {
                      if (!reduce && e.pointerType === "mouse")
                        e.currentTarget.style.setProperty(
                          "--shift",
                          (e.clientX / innerWidth - 0.5) * 8 + "px",
                        );
                    }}
                  >
                    <div className="sky" />
                    {particles}
                    <div className="title">
                      <h1>HOGWARTS</h1>
                      <div className="subtitle">THE MIRROR WITHIN</div>
                      <div className="rule">✦</div>
                      <div className="actions paths">
                        <div>
                          <h2>
                            {t(
                              "Кто ты из Гарри Поттера?",
                              "Which Harry Potter character are you?",
                            )}
                          </h2>
                          <p>
                            {t(
                              "Исследуй свою личность, найди сходство с 42 персонажами и узнай свой факультет.",
                              "Explore your personality, compare it with 42 characters and discover your house.",
                            )}
                          </p>
                          <button
                            className="gold primary"
                            onClick={() => resume(false)}
                          >
                            {saved
                              ? saved.pos === saved.n
                                ? t("Мой персонаж", "My character")
                                : t("Продолжить", "Resume") +
                                  " · " +
                                  Object.keys(saved.a).length +
                                  "/" +
                                  saved.n
                              : ceremonyHat?.ready
                                ? t(
                                    "Узнать своего персонажа",
                                    "Discover your character",
                                  )
                                : t("Начать исследование", "Begin the study")}
                            <ArrowRight />
                          </button>
                        </div>
                        <div>
                          <h2>
                            {t(
                              "Какой твой факультет?",
                              "Which house is yours?",
                            )}
                          </h2>
                          <p>
                            {ceremonyHat?.ready
                              ? t("Твой факультет", "Your house") +
                                " · " +
                                ceremonyHat.final.name[l]
                              : t(
                                  "Короткая церемония распределения. Всего 20 вопросов.",
                                  "A short Sorting Ceremony. Just 20 questions.",
                                )}
                          </p>
                          <button
                            className="sortNow primary"
                            onClick={() => resume(true)}
                          >
                            {ceremonySaved
                              ? ceremonySaved.pos === 20
                                ? t("Моя церемония", "My ceremony")
                                : t("Продолжить церемонию", "Resume ceremony")
                              : t("Пройти распределение", "Sorting Ceremony")}
                            <ArrowRight />
                          </button>
                        </div>
                      </div>
                    </div>
                    <button className="down" onClick={modesView}>
                      {t("Об исследовании", "About the study")}
                      <ChevronDown />
                    </button>
                  </div>
                )}
                <section className="wrap center" id="modes">
                  <small>01　 /　 THE MIRROR WITHIN</small>
                  <h2>
                    {t("Насколько глубоко заглянем?", "How deep will you go?")}
                  </h2>
                  <p>
                    {t(
                      "Пять актов о доверии, власти и цене выбора. Отвечай так, как поступаешь в жизни. Знание сюжета не понадобится.",
                      "Five acts about trust, power and the price of choice. Answer as you live. No plot knowledge required.",
                    )}
                  </p>
                  {saved && (
                    <button className="resume" onClick={() => resume(false)}>
                      {saved.pos === saved.n
                        ? t("Открыть мой результат", "Open my result")
                        : t("Продолжить исследование", "Resume study")}{" "}
                      · {Object.keys(saved.a).length}/{saved.n} →
                    </button>
                  )}
                  <div className="grid modes">
                    {modes.map((x, i) => (
                      <button
                        key={x}
                        aria-pressed={x === n}
                        onClick={() => mode(x)}
                      >
                        <small>
                          {i === 1
                            ? t("Рекомендуем", "Recommended")
                            : ["I", "", "III"][i]}
                        </small>
                        <h3>{["Express", "Full", "Deep"][i]}</h3>
                        {x} {t("вопросов", "questions")} ·{" "}
                        {["5–8", "15–25", "25–40"][i]} {t("мин", "min")}
                        {ceremonySaved?.pos === 20 && (
                          <span className="carry">
                            {t("Перенос", "Reused")} · {fresh ? 0 : counts[i]}
                            <span>　</span>
                            {t("Осталось", "Remaining")} ·{" "}
                            {x - (fresh ? 0 : counts[i])}
                          </span>
                        )}
                      </button>
                    ))}
                  </div>
                  {counts.some(Boolean) && (
                    <label>
                      <input
                        className="fresh"
                        type="checkbox"
                        checked={fresh}
                        onChange={() => setFresh(!fresh)}
                      />
                      {t(
                        "Начать с нуля без ответов церемонии",
                        "Start from scratch without ceremony answers",
                      )}
                    </label>
                  )}
                  <label>
                    <input
                      type="checkbox"
                      checked={canon}
                      onChange={() => spoilers(!canon)}
                    />
                    {canon
                      ? t(
                          "Полный канон · есть спойлеры",
                          "Full canon · spoilers",
                        )
                      : t(
                          "Без спойлеров · включить полный канон",
                          "Spoiler-free · enable full canon",
                        )}
                  </label>
                  <button className="gold primary" onClick={() => start()}>
                    {t("Начать", "Start")}{" "}
                    {["Express", "Full", "Deep"][modes.indexOf(n)]}
                    <ArrowRight />
                  </button>
                </section>
                <section className="wrap split">
                  <Pic c={cast[0]} />
                  <article>
                    <small>
                      02　 /　 {t("Пример портрета", "Example portrait")}
                    </small>
                    <h2>{cast[0].name[l]}</h2>
                    <p>{cast[0].intro[l]}</p>
                    <p>
                      {t(
                        "Сравни свой профиль по 36 шкалам, изучи близкие черты и различия. Все вычисления происходят в браузере.",
                        "Compare 36 dimensions and explore similarities and differences. All scoring happens in your browser.",
                      )}
                    </p>
                    <button onClick={() => go("method")}>
                      {t("Как работает модель", "About the model")}{" "}
                      <ArrowRight />
                    </button>
                  </article>
                </section>
                <footer>
                  <button onClick={() => go("archive")}>
                    {t("Архив версий", "Version archive")} · 2.0.1
                  </button>
                  <button onClick={() => go("intro")}>
                    <RotateCcw /> Intro
                  </button>
                  <span>
                    {t(
                      "Неофициальный фан-проект · Литературная интерпретация без диагностики",
                      "Unofficial fan project · Literary interpretation only",
                    )}
                  </span>
                  <button onClick={() => go("privacy")}>
                    {t("Приватность", "Privacy")}
                  </button>
                </footer>
              </main>
            ) : page === "quiz" && run ? (
              <Quiz saveDraft={save} key={run.pos} run={run} update={update} />
            ) : page === "result" && run ? (
              <Suspense fallback={<section>HOGWARTS …</section>}>
                <Report
                  run={run}
                  key={run.n}
                  ceremonyHat={ceremonyHat}
                  showCeremony={() => resume(true)}
                  reset={() => (sorting ? start(20) : go("modes"))}
                />
              </Suspense>
            ) : page === "few" && run ? (
              <section className="narrow">
                <h2>
                  {t(
                    "Нужно хотя бы пять ответов",
                    "Please answer at least five questions",
                  )}
                </h2>
                <button
                  onClick={() => {
                    save({ ...run, draft: undefined, pos: 0 });
                    go("quiz");
                  }}
                >
                  {t("К вопросам", "Review answers")}
                </button>
              </section>
            ) : page === "shared" && shared ? (
              <section className="wrap split">
                <Pic c={cast[+shared[1]]} />
                <article>
                  <small>
                    HOGWARTS • {t("Общий результат", "Shared result")}
                  </small>
                  <h2>
                    {cast[+shared[1]].name[l]} · {+shared[2] / 10}%
                  </h2>
                  <button onClick={() => go("home")}>
                    {t("Найти своё отражение", "Find my reflection")}
                  </button>
                </article>
              </section>
            ) : (
              <Library
                run={saved?.pos === saved?.n ? saved : null}
                key={page}
                page={page}
              />
            )}
          </>
        )}
      </div>
    </context.Provider>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
let collapsed: HTMLDetailsElement[] = [];
window.addEventListener("beforeprint", () => {
  collapsed = Array.from(
    document.querySelectorAll<HTMLDetailsElement>(
      ".report details:not([open])",
    ),
  );
  collapsed.forEach((d) => (d.open = true));
});
window.addEventListener("afterprint", () =>
  collapsed.forEach((d) => (d.open = false)),
);
