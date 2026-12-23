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
} from "lucide-react";
import { context, base, themes, play, acts, Pic } from "./shared";
import { cast, list } from "./model";
import { Quiz, type Run } from "./Quiz";
import Library from "./Library";
import "@fontsource/cinzel/latin-500.css";
import "@fontsource/cormorant-garamond/cyrillic-500.css";
import "@fontsource/cormorant-garamond/latin-500.css";
import "@fontsource/manrope/cyrillic-500.css";
import "@fontsource/manrope/latin-500.css";
import "./style.css";
const Report = lazy(() => import("./Report"));
const key = "hogwarts.mirror.v1";
function read() {
  try {
    return JSON.parse(localStorage.getItem(key) || "{}") || {};
  } catch {
    return {};
  }
}
const initial = read(),
  shared = /^#mirror=(\d{1,2})-(\d{1,4})$/.exec(location.hash);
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
  const [l, lang] = useState<number>(
      location.hash === "#en"
        ? 1
        : location.hash === "#ru"
          ? 0
          : initial.l || 0,
    ),
    [theme, setTheme] = useState(initial.theme || 0),
    [canon, spoilers] = useState(!!initial.canon),
    [motion, animate] = useState(initial.motion ?? true),
    [audio, sound] = useState(false),
    [menu, panel] = useState(""),
    [run, save] = useState<Run | null>(initial.run || null),
    [error, fail] = useState(false);
  const reduce =
    matchMedia("(prefers-reduced-motion: reduce)").matches || !motion;
  const [page, setPage] = useState<string>(
    shared && cast[+shared[1]] && +shared[2] <= 1000
      ? "shared"
      : initial.run?.pos === initial.run?.n && initial.run
        ? "result"
        : "home",
  );
  const t = (r: string, e: string) => (l ? e : r);
  const go = (s: string) => {
    panel("");
    setPage(s);
    scrollTo(0, 0);
    if (location.hash) history.replaceState(null, "", location.pathname);
  };
  const finished = run && run.pos === run.n;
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
          run,
          seen: true,
          page:
            page === "quiz" || page === "chapter"
              ? "quiz"
              : page === "result" || page === "reveal"
                ? "result"
                : "home",
        }),
      );
    } catch {
      fail(true);
    }
  }, [page, l, theme, canon, motion, run]);
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (e.key === "Escape") panel("");
    };
    window.addEventListener("keydown", k);
    const next: Record<string, [number, string]> = {
      intro: [6500, "home"],
      chapter: [2300, "quiz"],
      reveal: [6900, "result"],
    };
    const x = next[page],
      timer = x ? setTimeout(() => go(x[1]), reduce ? 0 : x[0]) : undefined;
    return () => {
      clearTimeout(timer);
      window.removeEventListener("keydown", k);
    };
  }, [page, reduce]);
  function update(r: Run, chapter: boolean) {
    save(r);
    if (r.pos === r.n) {
      play(audio, 2);
      go(reduce ? "result" : "reveal");
    } else if (chapter) {
      play(audio, 1);
      go(reduce ? "quiz" : "chapter");
    } else scrollTo(0, 0);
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
  const opening = page === "intro",
    chapter = page === "chapter",
    reveal = page === "reveal";
  return (
    <context.Provider value={{ l, canon, go, t }}>
      <div
        style={{ paddingBottom: 96 }}
        onClickCapture={(e) => {
          if ((e.target as Element).closest("button")) play(audio);
        }}
      >
        <button
          className="gold"
          style={{
            position: "fixed",
            bottom: 12,
            left: "50%",
            transform: "translateX(-50%)",
            zIndex: 9999,
            width: "max-content",
            maxWidth: "94vw",
            boxShadow: "0 2px 18px black",
          }}
          onClick={() =>
            location.replace(new URL(base + "../", location.origin).href)
          }
        >
          {t("Вернуться в актуальный HOGWARTS", "Return to current HOGWARTS")}
        </button>
        {error && (
          <aside>{t("Хранилище недоступно.", "Storage unavailable.")}</aside>
        )}
        {opening || chapter || reveal ? (
          <div key={page} className={"scene " + (chapter ? "chapter" : "")}>
            {particles}
            {mark}
            {chapter && run ? (
              <h2>ACT {acts[Math.floor(list(run.n)[run.pos].id / 20)]}</h2>
            ) : (
              <div className="script">
                {reveal && (
                  <small>
                    {t(
                      "32 шкалы · Взвешивание ответов · Сравнение профилей",
                      "32 axes · Weighting answers · Comparing profiles",
                    )}
                  </small>
                )}
                <h2>
                  {opening
                    ? t(
                        "В пустом классе стоит зеркало",
                        "In an empty classroom stands a mirror",
                      )
                    : t(
                        "На стекле проступает силуэт",
                        "A silhouette forms in the glass",
                      )}
                </h2>
                <h2>
                  {opening
                    ? t("Кого ты увидишь в нём?", "Who will you see in it?")
                    : t(
                        "Ты узнаёшь его по своим решениям",
                        "Your choices bring it into focus",
                      )}
                </h2>
              </div>
            )}
            <button
              onClick={() => go(opening ? "home" : chapter ? "quiz" : "result")}
            >
              {opening
                ? "Skip Intro"
                : reveal
                  ? "Skip Reveal"
                  : t("Продолжить", "Continue")}{" "}
              <ArrowRight />
            </button>
          </div>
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
                      <button onClick={() => go("privacy")}>
                        {t("Приватность", "Privacy")}
                      </button>
                      <button
                        onClick={() => {
                          if (
                            confirm(
                              t(
                                "Удалить ответы и настройки?",
                                "Clear answers and settings?",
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
            {page === "home" ? (
              <main className="narrow center">
                <small>HOGWARTS 1.0</small>
                <h2>{t("Архив результатов", "Results archive")}</h2>
                {run ? (
                  <button onClick={() => go(finished ? "result" : "quiz")}>
                    {finished
                      ? t("Мой результат", "My result")
                      : t(
                          "Продолжить сохранённое прохождение",
                          "Resume saved session",
                        )}
                  </button>
                ) : (
                  <p>
                    {t(
                      "В этом браузере нет сохранения 1.0.",
                      "No 1.0 session in this browser.",
                    )}
                  </p>
                )}
              </main>
            ) : page === "quiz" && run ? (
              <Quiz key={run.pos} run={run} update={update} />
            ) : page === "result" && run ? (
              <Suspense fallback={<section>HOGWARTS …</section>}>
                <Report
                  run={run}
                  reset={() => {
                    go("home");
                  }}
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
                    save({ ...run, pos: 0 });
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
              <Library key={page} page={page} />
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
