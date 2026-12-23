import { traits, type Vector } from "./model";
import rules from "./rules.json";
export function insights(v: Vector, l: number) {
  return (rules as [number[], string[]][])
    .filter(([axes]) =>
      axes.every((k) => {
        const x = v[Math.abs(k) - 1];
        return x !== null && (x - 50) * Math.sign(k) >= 12;
      }),
    )
    .map(([axes, copy]) => ({
      title: axes.map((k) => traits[Math.abs(k) - 1][l]).join(" + "),
      body: copy[l],
    }));
}
export function readAxis(v: Vector, i: number, l: number) {
  const a = traits[i],
    x = v[i];
  if (x === null)
    return l ? "No observations yet." : "Для вывода пока нет наблюдений.";
  if (x < 38 || x > 62) return a[(x < 38 ? 2 : 4) + l];
  return l
    ? "Your answers here do not point to a clear preference."
    : "В этих ответах нет явного перевеса.";
}
export function magic(v: Vector, l: number) {
  const choose = (ids: number[], strings: string[]) => {
    const i = ids
      .map((k, i) => ({ i, val: v[k - 1] }))
      .filter((x) => x.val !== null)
      .sort((a, b) => b.val! - a.val!)[0];
    return i ? strings[i.i].split("|")[l] : "—";
  };
  return [
    choose(
      [1, 33, 20, 4, 6],
      [
        "Зельеварение|Potions",
        "Астрономия|Astronomy",
        "Уход за магическими существами|Care of Magical Creatures",
        "Трансфигурация|Transfiguration",
        "Защита от тёмных искусств|Defence Against the Dark Arts",
      ],
    ),
    choose(
      [2, 3, 14],
      [
        "Чары с отложенным действием|Delayed enchantments",
        "Импровизация в дуэли|Improvised duelling",
        "Исцеляющие чары|Healing charms",
      ],
    ),
    choose(
      [11, 5, 25, 27],
      [
        "Капитан|Captain",
        "Следопыт|Tracker",
        "Хранитель секретов|Secret keeper",
        "Переговорщик|Mediator",
      ],
    ),
    choose(
      [10, 26, 34, 32, 8],
      [
        "Рысь · свобода|Lynx · freedom",
        "Выдра · близость|Otter · kinship",
        "Сокол · точность|Falcon · precision",
        "Мустанг · непокорность|Mustang · resistance",
        "Лосось · упорство|Salmon · persistence",
      ],
    ),
    choose(
      [16, 30, 18],
      [
        "Дуб · стойкость убеждений|Oak · conviction",
        "Ива · гибкость|Willow · adaptability",
        "Рябина · защита близких|Rowan · protection",
      ],
    ),
    choose(
      [9, 13, 36, 26, 31],
      [
        "Дверь без ручки|A door without a handle",
        "Пустой зал после премьеры|An empty hall after opening night",
        "Разбитый маяк|A broken lighthouse",
        "Вокзал без встречающих|An empty arrival platform",
        "Лёд под ногами трескается|Cracking ice underfoot",
      ],
    ),
  ];
}
