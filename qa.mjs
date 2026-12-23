import { chromium } from "playwright";
import assert from "node:assert/strict";
import fs from "node:fs";
const url = process.env.URL || "http://127.0.0.1:4212/personality_HarryPotter/";
const b = await chromium.launch({
  executablePath: process.env.CHROME || "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
fs.mkdirSync("../scratch", { recursive: true });
const key = "hogwarts.mirror.v2",
  bank = JSON.parse(fs.readFileSync("QUESTION_BANK.json"));
const errors = [];
try {
  for (const n of (process.env.MODES || "24,20,60,100")
    .split(",")
    .map(Number)) {
    const mobile = n === 60 || n === 20,
      cin = n === 24;
    const p = await b.newPage({
      viewport: { width: mobile ? 390 : 1440, height: mobile ? 844 : 900 },
      reducedMotion: cin ? "no-preference" : "reduce",
      ignoreHTTPSErrors: !!process.env.PROD,
    });
    p.setDefaultTimeout(9000);
    p.on("pageerror", (e) => {
      errors.push(e);
      console.log(String(e));
    });
    p.on("console", (m) => {
      if (m.type() === "error") errors.push(m.text());
    });
    const loc = (s) => p.locator(s),
      click = (s) => loc(s).first().click(),
      wait = (t) => p.waitForTimeout(t);
    const shot = async (name, t = 550) => {
      if (process.env.PROD) return;
      await wait(t);
      await p.screenshot({ path: "docs/" + name + ".jpg", quality: 90 });
    };
    async function check(s) {
      const sizes = await p.evaluate(() => [
        innerWidth,
        document.documentElement.scrollWidth,
      ]);
      assert(sizes[1] <= sizes[0] + 1, s + " " + sizes);
    }
    const start = Date.now();
    await p.goto(url);
    await p.waitForSelector("button");
    console.log("load", n, Date.now() - start);
    if (cin) {
      await shot("intro", 1200);
      await click(".mail");
      await shot("letter", 1900);
      await click(".skip");
      await shot("home", 900);
      for (const width of [320, 390, 768, 1024, 1920, 1440]) {
        await p.setViewportSize({ width, height: width < 500 ? 844 : 900 });
        await check("home");
        if (width === 390) await shot("mobile");
      }
      await click("nav button:nth-child(2)");
      await shot("archive");
      await loc(".filters select").nth(1).selectOption("1");
      await click(".grid button");
      await shot("character");
      await loc(".library select").selectOption("22");
      await check("archive");
      await click(".brand");
      await click(".tools button:nth-child(3)");
      for (const i of [1, 2, 3, 4, 0]) {
        await loc(".popup button")
          .nth(i + 1)
          .click();
        await check("theme");
        assert.equal(await loc("body").getAttribute("data-theme"), "" + i);
      }
      await click(".popup button");
      await click(".tools button");
      await click(".tools button");
    }
    if (n === 60) {
      await p.setViewportSize({ width: 320, height: 680 });
      await click(".tools button:nth-child(2)");
    }
    if (n === 20) await click(".sortNow");
    else {
      await click(".hero .gold");
      await loc(".modes button").nth([24, 60, 100].indexOf(n)).click();
      if (n === 100) await click("#modes input");
      await click("#modes .primary");
    }
    for (let i = 0; i < n; i++) {
      if (cin && i % 5 === 0) {
        await p.waitForSelector(".chapter");
        if (!i) await shot("act", 900);
        await click(".skip");
      }
      await p.waitForSelector(".option");
      if (i === 2) {
        await p.reload();
        await p.waitForSelector(".option");
        assert((await loc(".quiz small").last().innerText()).startsWith("2 "));
      }
      if (i === 3) {
        await click(".foot button");
        await click(".foot .gold");
      }
      if (i === 6) {
        await loc(".foot button").nth(1).click();
        continue;
      }
      let k = await loc(".option").count();
      if (k === 3) {
        for (let j of [1, 0, 2]) {
          await loc(".option").nth(j).click();
          if (await loc(".foot .gold").isEnabled()) break;
        }
      } else
        await loc(".option")
          .nth((i * 7) % 5)
          .click();
      if (!i) {
        await check("question");
        if (cin) await shot("question");
        if (n === 60) await shot("mobile-question");
      }
      await click(".foot .gold");
    }
    if (cin) {
      await shot("sorting", 2100);
      await click(".skip");
      await shot("reveal", 1800);
      await click(".skip");
    }
    await p.waitForSelector(".hat");
    await check("result");
    if (n !== 20) {
      assert.equal(await loc(".rank").count(), 42);
      if (cin) await shot("result", 1450);
      if (n === 60) await shot("mobile-result");
      await click(".portrait button");
      await wait(300);
      for (let i = 0; i < 6; i++) {
        await loc(".tabs button").nth(i).click();
        await check("tab" + i);
      }
      await click(".tabs button");
      await loc(".radar")
        .first()
        .evaluate((x) => x.scrollIntoView({ block: "center" }));
      if (cin) await shot("charts", 950);
      await loc("#details .noPrint select").first().selectOption({ index: 3 });
    } else await shot("mobile-hat");
    await click(n === 20 ? ".continue .actions button" : ".hat .gold");
    if (await loc(".hat fieldset").count()) {
      await loc(".hat fieldset button").nth(1).click();
      await check("hat choice");
    }
    if (cin && !process.env.PROD) {
      for (let i = 0; i < 5; i++) {
        await loc(".export select").selectOption("" + i);
        for (let j = 0; j < 3; j++) {
          const [dl] = await Promise.all([
            p.waitForEvent("download"),
            loc(".export button").nth(j).click(),
          ]);
          await dl.saveAs("../scratch/H2-" + i + "-" + j + ".png");
        }
      }
      await p.evaluate(async () =>
        Promise.all(
          Array.from(document.images, (x) => {
            x.loading = "eager";
            return x.decode();
          }),
        ),
      );
      await p.pdf({
        path: "../Hogwarts-2.pdf",
        format: "A4",
        preferCSSPageSize: true,
        printBackground: true,
      });
    }
    if (process.env.PROD || n === 20) {
      await p.evaluate(async () =>
        Promise.all(
          Array.from({ length: 42 }, async (_, i) => {
            const a = new Image();
            a.src = i + ".webp";
            await a.decode();
            if (a.naturalWidth < 260) throw Error(a.src);
          }),
        ),
      );
    }
    console.log(
      "result",
      n,
      await loc(".herald h2").innerText(),
      await loc(".portrait h2").allTextContents(),
      errors,
    );
    await click(
      n === 20
        ? ".continue .primary"
        : ".report > .noPrint:last-child button, #details > .noPrint:last-child button, .report > button:last-child",
    );
    await p.waitForSelector("#modes");
    p.once("dialog", (d) => d.accept());
    await click("#modes .primary");
    await p.waitForSelector(".quiz,.chapter");
    console.log("OK", n);
    await p.close();
  }
  assert.equal(errors.length, 0);
} finally {
  await b.close();
}
