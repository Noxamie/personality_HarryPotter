import { useState } from "react";
import { base, useLang } from "./shared";
import type { rank } from "./model";
import type { Hat } from "./sorting";
function save(url: string, name: string) {
  const a = document.createElement("a");
  a.href = url;
  a.download = "Hogwarts-2-" + name;
  a.click();
}
export function Export({
  top,
  hat,
  arch,
  path,
}: {
  top: ReturnType<typeof rank>;
  hat: Hat;
  arch: string;
  path: string[];
}) {
  const { t, l } = useLang(),
    c = top[0],
    h = hat.final,
    [status, msg] = useState(""),
    [include, toggle] = useState(false),
    [type, select] = useState(c ? (hat.ready ? 2 : 0) : 1);
  const url =
    location.href.split("#")[0] +
    (include && c ? "#mirror=" + c.id + "-" + Math.round(c.score * 10) : "");
  const house = h.name[l] + " · " + h.score.toFixed(1) + "%",
    person = c ? c.name[l] + " · " + c.score.toFixed(1) + "%" : "";
  const titles = [
    t("Персонаж", "Character"),
    t("Факультет", "Sorting Hat"),
    t("Персонаж и факультет", "Character + House"),
    t("Тройка героев", "Top 3"),
    t("Магический профиль", "Magical profile"),
  ];
  const summary = [
    "HOGWARTS · THE MIRROR WITHIN",
    person,
    arch,
    hat.ready ? house : "",
    ...(c ? top.filter((x) => x.eligible).slice(1, 5) : hat.order).map(
      (x) => x.name[l] + " · " + x.score.toFixed(1) + "%",
    ),
  ]
    .filter(Boolean)
    .join("\n");
  async function png(height: number) {
    try {
      const cv = document.createElement("canvas");
      cv.width = 1080;
      cv.height = height;
      const g = cv.getContext("2d")!,
        floor = height - 80;
      const image = async (name: string) => {
        const a = new Image();
        a.src = base + name + ".webp";
        await a.decode();
        return a;
      };
      const room = await image(hat.ready ? "room" + h.id : "castle");
      g.drawImage(
        room,
        (1080 - (height * room.width) / room.height) / 2,
        0,
        (height * room.width) / room.height,
        height,
      );
      const palette = ["#071324", "#041e18", "#340817", "#0b1f40", "#2c1c08"][
        hat.ready ? h.id : 0
      ];
      const shade = g.createLinearGradient(0, 0, 0, height);
      shade.addColorStop(0, palette + "cb");
      shade.addColorStop(0.38, palette + "88");
      shade.addColorStop(0.8, palette + "fc");
      g.fillStyle = shade;
      g.fillRect(0, 0, 1080, height);
      g.strokeStyle = "#e7c181";
      g.lineWidth = 3;
      g.strokeRect(36, 36, 1008, height - 72);
      g.strokeRect(46, 46, 988, height - 92);
      g.textAlign = "center";
      const line = (s: string, y: number, k: number, x = 540, w = 910) => {
        g.fillStyle = "#ffedcd";
        g.font = k + "px Georgia";
        g.fillText(s, x, y, w);
      };
      line("H O G W A R T S   ·   THE MIRROR WITHIN", 124, 31);
      line("✧   " + titles[type] + "   ✧", 191, 38);
      const portrait = async (i: number, x: number, y: number, d: number) => {
        const im = await image(String(top[i].id));
        g.save();
        g.beginPath();
        g.arc(x, y, d / 2, 0, Math.PI * 2);
        g.clip();
        g.drawImage(im, x - d / 2, y - d / 2, d, d);
        g.restore();
        g.stroke();
      };
      if (type === 3) {
        for (let i = 0; i < 3; i++) {
          const y = 270 + ((floor - 300) * (i + 0.5)) / 3,
            d = Math.min(245, (floor - 300) / 3 - 14);
          await portrait(i, 241, y, d);
          line(top[i].name[l], y, 50, 680, 550);
          line(top[i].score.toFixed(1) + "%", y + 64, 44, 680);
        }
      } else if (type === 1) {
        line(h.name[l], height * 0.37, 108);
        line(h.score.toFixed(1) + "%", height * 0.48, 84);
        line(h.values[l], height * 0.55, 38);
        hat.order.forEach((v, i) =>
          line(
            v.name[l] + "   ·   " + v.score.toFixed(1) + "%",
            height * (0.64 + i * 0.065),
            39,
          ),
        );
      } else {
        const d = Math.min(770, height - 685);
        await portrait(0, 540, 236 + d / 2, d);
        line(c.name[l], floor - 280, 76);
        line(
          type === 4 ? path[0] + " · " + path[2] : c.score.toFixed(1) + "%",
          floor - 190,
          type === 4 ? 43 : 79,
        );
        line(
          type === 4
            ? t("Патронус · ", "Patronus · ") + path[3]
            : type === 2
              ? house
              : arch,
          floor - 95,
          54,
        );
      }
      line(
        type === 1
          ? t("Неофициальное распределение", "Unofficial sorting")
          : t(
              "Иллюстрация · литературная интерпретация",
              "Artwork · literary interpretation",
            ),
        floor - 4,
        25,
      );
      save(cv.toDataURL(), type + "-" + height + ".png");
    } catch {
      msg(t("Не удалось создать PNG", "Could not render PNG"));
    }
  }
  return (
    <div className="export noPrint">
      <h3>{t("Сохранить отражение", "Keep your reflection")}</h3>
      <select
        aria-label={t("Карточка", "Card")}
        value={type}
        onChange={(e) => select(+e.target.value)}
      >
        {titles.map(
          (s, i) =>
            (c ? hat.ready || ![1, 2].includes(i) : i === 1) && (
              <option key={i} value={i}>
                {s}
              </option>
            ),
        )}
      </select>
      {[1920, 1350, 1080].map((n, i) => (
        <button key={i} onClick={() => png(n)}>
          PNG · {["Stories", "Post", "Square"][i]}
        </button>
      ))}
      <button onClick={() => window.print()}>
        {t("Печать / PDF", "Print / PDF")}
      </button>
      <button
        onClick={() =>
          save(
            "data:text/plain;charset=utf-8," + encodeURIComponent(summary),
            "report.txt",
          )
        }
      >
        TXT
      </button>
      {c && (
        <label>
          <input
            type="checkbox"
            checked={include}
            onChange={() => toggle(!include)}
          />
          {t(
            "Включить героя и процент в ссылку",
            "Include match and score in link",
          )}
        </label>
      )}
      <button
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(url);
            msg(t("Скопировано", "Copied"));
          } catch {
            msg(url);
          }
        }}
      >
        {t("Копировать ссылку", "Copy link")}
      </button>
      {!!navigator.share && (
        <button onClick={() => navigator.share({ url }).catch(() => {})}>
          {t("Поделиться", "Share")}
        </button>
      )}
      <p role="status">{status}</p>
    </div>
  );
}
