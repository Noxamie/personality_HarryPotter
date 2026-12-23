import images from "./images.json";
import React from "react";
export const base = import.meta.env.BASE_URL;
export const books = [
  ["Философский камень", "Philosopher’s Stone"],
  ["Тайная комната", "Chamber of Secrets"],
  ["Узник Азкабана", "Prisoner of Azkaban"],
  ["Кубок огня", "Goblet of Fire"],
  ["Орден Феникса", "Order of the Phoenix"],
  ["Принц-полукровка", "Half-Blood Prince"],
  ["Дары Смерти", "Deathly Hallows"],
];
export const acts = [
  "I   —   THE LETTER",
  "II   —   THE GREAT HALL",
  "III   —   THE LIBRARY",
  "IV   —   THE FORBIDDEN CORRIDOR",
  "V   —   THE MIRROR",
];
export const themes = [
  "Hogwarts Classic",
  "Slytherin",
  "Gryffindor",
  "Ravenclaw",
  "Hufflepuff",
];
export const context = React.createContext({
  l: 0,
  canon: false,
  applyTheme: (_n: number) => {},
  pref: 0,
  prefer: (_n: number) => {},
  go: (_s: string) => {},
  t: (r: string, _e: string) => r,
});
export const useLang = () => React.useContext(context);
export function Pic({
  c,
  lazy = true,
}: {
  c: { id: number; name: string[] };
  lazy?: boolean;
}) {
  const { l } = useLang();
  return (
    <img
      style={{ objectPosition: images[c.id].focus + "% 30%" }}
      loading={lazy ? "lazy" : "eager"}
      src={base + c.id + ".webp"}
      alt={
        c.name[l] +
        (l ? " · artistic interpretation" : " · художественная интерпретация")
      }
      title={
        l ? "Illustration, not a film still" : "Художественная интерпретация"
      }
      onError={(e) => {
        if (!e.currentTarget.src.endsWith("/mark.svg"))
          e.currentTarget.src = base + "mark.svg";
      }}
    />
  );
}
export function Filter({
  book,
  set,
}: {
  book: number;
  set: (b: number) => void;
}) {
  const { l, t } = useLang();
  return (
    <select
      aria-label={t("Книга", "Book")}
      value={book}
      onChange={(e) => set(+e.target.value)}
    >
      <option value="0">{t("Все книги", "All books")}</option>
      {books.map((b, i) => (
        <option key={i} value={i + 1}>
          {b[l]}
        </option>
      ))}
    </select>
  );
}
export const labels = (l: number) =>
  l
    ? ["Strongly disagree", "Disagree", "It depends", "Agree", "Strongly agree"]
    : [
        "Совсем не согласен",
        "Скорее не согласен",
        "Зависит от ситуации",
        "Скорее согласен",
        "Полностью согласен",
      ];
export let volume = 0.35;
export const volumeTo = (v: number) => {
  volume = v;
};
let audio: AudioContext | undefined;
export function play(on: boolean, kind = 0) {
  if (!on || !window.AudioContext) return;
  const ctx = (audio ??= new AudioContext());
  if (ctx.state === "suspended") void ctx.resume();
  if (kind === 4 || kind === 1) {
    const len = ctx.sampleRate * 0.22,
      buf = ctx.createBuffer(1, len, ctx.sampleRate),
      d = buf.getChannelData(0);
    for (let i = 0; i < len; i++)
      d[i] =
        (Math.random() - 0.5) *
        Math.sin((i / len) * Math.PI) ** 3 *
        volume *
        0.15;
    const src = ctx.createBufferSource(),
      filter = ctx.createBiquadFilter();
    filter.frequency.value = kind === 4 ? 1800 : 800;
    src.buffer = buf;
    src.connect(filter);
    filter.connect(ctx.destination);
    src.start();
  }
  [
    [659],
    [196, 294],
    [146.83, 220, 293.66, 440],
    [174, 261, 349],
    [520, 780],
    [294, 370, 440, 587],
  ][kind].forEach((f, i) => {
    const osc = ctx.createOscillator(),
      gain = ctx.createGain(),
      s = ctx.currentTime + i * 0.14;
    osc.frequency.value = f;
    gain.gain.setValueAtTime(0, s);
    gain.gain.linearRampToValueAtTime(0.068 * volume + 0.0001, s + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.0001, s + (kind ? 1.6 : 0.26));
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(s);
    osc.stop(s + 2);
  });
}
