# HOGWARTS · The Mirror Within

[![Хогвартс](docs/home.jpg)](https://noxamie.github.io/personality_HarryPotter/)

**[Пройти тест](https://noxamie.github.io/personality_HarryPotter/)** · [Персонажи](CHARACTER_RESEARCH.md) · [Модель](PSYCHOMETRIC_MODEL.md) · [Проверка](VALIDATION_REPORT.md)

Как ты поступишь, если школьный указ оставит ваш кружок без помещения? Кого возьмёшь в команду, когда новичок и старый друг летают одинаково хорошо? Сравни свои решения с поступками 38 героев мира Гарри Поттера. Знать сюжет не требуется.

| Express | Full | Deep |
|---|---|---|
| 24 вопроса | 60 вопросов | 100 вопросов |
| 5–8 мин | 15–25 мин | 25–40 мин |

Русский и английский языки, пять актов, темы факультетов, звук по желанию и режим без спойлеров. Результат включает 32 шкалы, сравнение героев, аргументы из ответов, расхождения и устойчивость. [Формула](SCORING.md) учитывает покрытие и направление шкал. [Достижимость героев](REACH.md) проверяется с помощью синтетических ответов.

| [Вступление](docs/intro.jpg) | [Вопрос](docs/question.jpg) | [Переход](docs/act.jpg) |
|---|---|---|
| ![](docs/intro.jpg) | ![](docs/question.jpg) | ![](docs/act.jpg) |
| [Раскрытие](docs/reveal.jpg) | [Результат](docs/result.jpg) | [Диаграммы](docs/charts.jpg) |
| ![](docs/reveal.jpg) | ![](docs/result.jpg) | ![](docs/charts.jpg) |

[Страница героя](docs/character.jpg) · [Телефон](docs/mobile.jpg) · [Мобильный вопрос](docs/mobile-question.jpg) · [Мобильный результат](docs/mobile-result.jpg)

## Библиотека

Философский камень · Тайная комната · Узник Азкабана · Кубок огня · Орден Феникса · Принц-полукровка · Дары Смерти

[Источники](SOURCES.md) · [Различия книг и фильмов](CANON_DIFFERENCES.md) · [Изображения](IMAGE_CREDITS.md) · [Ключи вопросов](QUESTION_AUDIT.md)

## Приватность

Ответы остаются в localStorage браузера. Регистрация и аналитика отсутствуют. Можно сохранить PNG 1080×1920 или 1080×1350, текст и PDF через печать. Передача имени персонажа и процента в ссылке включается отдельно.

## Запуск

React, TypeScript, Vite, Web Audio, Canvas, Vitest и Playwright. Node.js 24.

```sh
npm ci
npm run dev
npm test
npm run build
npx vite preview --port 4211 --host 127.0.0.1
```

В другом терминале для проверки интерфейса и обновления снимков

```sh
export URL=http://127.0.0.1:4211/personality_HarryPotter/
export CHROME=/usr/bin/chromium
node check.mjs
node qa.mjs
REPORT=1 npm test
```

Публикация в GitHub Pages через Actions из main. Для другого адреса обновите base в vite.config.ts и метаданные client/index.html.

Неофициальный фан-проект. Персонажи и мир принадлежат соответствующим правообладателям. Художественные портреты созданы для теста. Результаты не имеют диагностического значения.
