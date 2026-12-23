import { useState } from "react";
import { base, useLang } from "./shared";
import { rank } from "./model";
function save(url: string, name: string) {
  const a = document.createElement("a");
  a.href = url;
  a.download = "HOGWARTS." + name;
  a.click();
}
export function Export({
  top,
  arch,
}: {
  top: ReturnType<typeof rank>;
  arch: string;
}) {
  const { t, l } = useLang(),
    [status, msg] = useState(""),
    [include, toggle] = useState(false),
    c = top[0],
    name = c.name[l],
    score = c.score.toFixed(1) + "%",
    url =
      location.href.split("#")[0] +
      (include ? "#mirror=" + c.id + "-" + Math.round(c.score * 10) : ""),
    text = [
      "HOGWARTS — The Mirror Within",
      name + " · " + score,
      arch,
      c.intro[l],
      ...(c.limited
        ? [
            t("Ограниченные сведения", "Limited evidence") +
              " · " +
              c.overlap +
              "/32",
          ]
        : []),
      ...top
        .slice(1, 4)
        .map((x) => x.name[l] + " · " + x.score.toFixed(1) + "%"),
    ].join("\n");
  async function png(h: number) {
    try {
      const cv = document.createElement("canvas");
      cv.width = 1080;
      cv.height = h;
      const g = cv.getContext("2d")!,
        im = new Image();
      im.src = base + c.id + ".webp";
      await im.decode().catch(async () => {
        im.src = base + "mark.svg";
        await im.decode();
      });
      g.fillStyle = "#100f0d";
      g.fillRect(0, 0, 1080, h);
      const height = h === 1920 ? 1350 : 1080;
      const crop = (im.naturalWidth * 1080) / height;
      g.drawImage(
        im,
        (im.naturalWidth - crop) / 2,
        0,
        crop,
        im.naturalHeight,
        0,
        0,
        1080,
        height,
      );
      g.fillStyle = "#09090985";
      g.fillRect(33, 33, 1014, 118);
      const grad = g.createLinearGradient(
        0,
        h - 1030,
        0,
        Math.min(height, h - 490),
      );
      grad.addColorStop(0, "transparent");
      grad.addColorStop(1, "#100f0d");
      g.fillStyle = grad;
      g.fillRect(0, 0, 1080, h);
      g.strokeStyle = "#c9a771";
      g.lineWidth = 2;
      g.strokeRect(32, 32, 1016, h - 64);
      g.textAlign = "center";
      const line = (s: string, y: number, k: number) => {
        g.fillStyle = "#ffebc1";
        g.font = k + "px Georgia";
        g.fillText(s, 540, y, 945);
      };
      line("H O G W A R T S   /   THE MIRROR WITHIN", 100, 34);
      line(
        t("Художественная интерпретация", "Artistic interpretation") +
          (c.limited ? t(" · мало сведений", " · limited evidence") : ""),
        135,
        25,
      );
      line(name, h - 480, 72);
      line(score, h - 345, 120);
      line(arch, h - 270, 54);
      top
        .slice(1, 4)
        .forEach((x, i) =>
          line(
            x.name[l] + "   ·   " + x.score.toFixed(1) + "%",
            h - 184 + 52 * i,
            37,
          ),
        );
      save(cv.toDataURL(), "png");
    } catch {
      msg(t("Не удалось создать PNG", "Cannot create PNG"));
    }
  }
  return (
    <div className="export noPrint">
      <h3>{t("Сохранить отражение", "Keep your reflection")}</h3>
      <button onClick={() => png(1920)}>PNG · Stories</button>
      <button onClick={() => png(1350)}>PNG · Post</button>
      <button onClick={() => window.print()}>
        {t("Печать / PDF", "Print / PDF")}
      </button>
      <button
        onClick={() =>
          save(
            "data:text/plain;charset=utf-8," + encodeURIComponent(text),
            "txt",
          )
        }
      >
        TXT
      </button>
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
