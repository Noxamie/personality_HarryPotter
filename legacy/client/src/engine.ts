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
  return middle[i][l];
}
const middle = [
  [
    "Для знакомых задач тебе может хватать первого впечатления, а новые требуют проверки деталей.",
    "A first impression may suffice on familiar ground, while new problems call for detail.",
  ],
  [
    "Ты оставляешь часть решений до тех пор, пока не прояснится следующий шаг.",
    "You leave some decisions open until the next step becomes clear.",
  ],
  [
    "Готовая схема может быть для тебя отправной точкой для импровизации.",
    "A familiar outline can give you a starting point for improvisation.",
  ],
  [
    "Улучшить старое решение и придумать новое для тебя примерно одинаково привлекательно.",
    "Improving a solution and inventing one hold similar appeal.",
  ],
  [
    "Ты меняешь масштаб внимания в зависимости от того, что сейчас важно заметить.",
    "The focus of your attention may shift with the task.",
  ],
  [
    "В твоих ответах готовность рискнуть зависит от цены ошибки.",
    "Your appetite for risk appears to depend on the cost of a mistake.",
  ],
  [
    "Промежуточный результат помогает оценить, стоит ли продолжать долгий путь.",
    "Short-term results help you decide whether to stay the course.",
  ],
  [
    "Готовность к следующей ступени может зависеть от того, чем придётся за неё заплатить.",
    "The appeal of advancement may depend on its cost.",
  ],
  [
    "Есть задачи, где тебе нужны точки проверки, и другие, где достаточно общей цели.",
    "You may want checkpoints on some tasks and just a shared goal on others.",
  ],
  [
    "Возможность решить самостоятельно для тебя совместима с поиском совета.",
    "Making your own decision can include seeking advice.",
  ],
  [
    "Выбор роли в группе может зависеть от того, кто ещё готов взять на себя организацию.",
    "Your role may depend on who else is willing to organize.",
  ],
  [
    "В твоих ответах есть место и опыту старших, и собственной проверке.",
    "You make room for experience and independent checks.",
  ],
  [
    "Видимость вклада может быть особенно важна, когда другие участвуют в оценке работы.",
    "Credit may matter more when others evaluate the work.",
  ],
  [
    "Ты можешь сочетать попытку угадать чувства с прямым вопросом о них.",
    "You might combine reading feelings with asking about them.",
  ],
  [
    "Единый критерий приходится соотносить с обстоятельствами участников.",
    "Equal standards compete with individual circumstances.",
  ],
  [
    "Сила личного правила может зависеть от того, чьи интересы оно защищает.",
    "The force of a rule may depend on whose interests it protects.",
  ],
  [
    "Смысл замысла и его практическая польза получили сопоставимый вес.",
    "Meaning and practical value received comparable weight.",
  ],
  [
    "Готовность уступить своё время может меняться вместе со срочностью просьбы.",
    "Willingness to give up your time may vary with urgency.",
  ],
  [
    "При распределении задач ты можешь учитывать и возможности людей, и их пожелания.",
    "You may weigh both abilities and preferences when assigning tasks.",
  ],
  [
    "Выбор между немедленной помощью и ожиданием просьбы остаётся открытым.",
    "Offering help immediately and waiting for a request both remain possible.",
  ],
  [
    "Тебе может быть важно знать последствия, прежде чем допустить исключение.",
    "You may want to understand the consequences before allowing an exception.",
  ],
  [
    "Степень откровенности может зависеть от того, с кем ты говоришь.",
    "How much you disclose may depend on who is listening.",
  ],
  [
    "Не во всех ситуациях тебе требуется одинаковая пауза перед ответом.",
    "You may take different amounts of time to respond in different settings.",
  ],
  [
    "Первоначальное доверие может сочетаться с проверкой важных деталей.",
    "Initial trust can coexist with checking important details.",
  ],
  [
    "Общая история влияет на решение, но не всегда определяет его.",
    "Shared history can inform a decision without settling it.",
  ],
  [
    "Тебе могут подходить и совместный отдых, и время порознь.",
    "Both shared time and solitude may help you recharge.",
  ],
  [
    "Смена тона может зависеть от того, насколько знакома тебе аудитория.",
    "How much you adjust your tone may depend on the audience.",
  ],
  [
    "В одних разговорах проще показать сомнение, в других хочется сохранить его при себе.",
    "Some conversations make it easier to share doubts than others.",
  ],
  [
    "Выбор между прямым возражением и частным разговором может зависеть от присутствующих.",
    "Who is present may shape whether you object openly or privately.",
  ],
  [
    "Новые данные могут стать поводом проверить план, прежде чем менять его.",
    "New information may prompt a review before you change course.",
  ],
  [
    "Возможность манёвра и запас на случай ошибки имеют для тебя сопоставимую ценность.",
    "Room to maneuver and a safety margin hold similar value.",
  ],
  [
    "В одних обстоятельствах тебе подходит пересмотр правил, в других — поиск решения в их пределах.",
    "You may challenge rules in some circumstances and work within them in others.",
  ],
];
