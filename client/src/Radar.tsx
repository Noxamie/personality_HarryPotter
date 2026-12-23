import { groups, mean, type Vector } from "./model";
import { useLang } from "./shared";
const number = (x: number) => Math.round(x);
export function Radar({
  vectors,
  names,
}: {
  vectors: Vector[];
  names: string[];
}) {
  const { t } = useLang(),
    axes = [
      t("Мышление", "Thinking"),
      t("Власть", "Power"),
      t("Ценности", "Values"),
      t("Отношения", "Bonds"),
      t("Реакции и развитие", "Reactions and growth"),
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
