import { chromium } from "playwright";
import assert from "node:assert/strict";
import { mkdirSync } from "node:fs";
mkdirSync("../scratch", { recursive: true });
const browser = await chromium.launch({
  executablePath: process.env.CHROME || "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
const url = process.env.URL || "http://localhost:3000/personality_HarryPotter/";
const errors = [];
for (const n of [60, 100, 24]) {
  const p = await browser.newPage({
    viewport: { width: 1440, height: 900 },
    acceptDownloads: true,
    reducedMotion: n === 24 ? "no-preference" : "reduce",
  });
  p.setDefaultTimeout(5000);
  p.on("pageerror", (e) => {
    errors.push(e);
    console.log(e);
  });
  p.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  const loc = (s) => p.locator(s),
    click = (s) => loc(s).first().click(),
    wait = (t) => p.waitForTimeout(t);
  async function shot(name, t = 600) {
    await wait(t);
    await p.screenshot({ path: "docs/" + name + ".jpg", quality: 92 });
  }
  async function check() {
    assert(
      await p.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      "overflow " + n + " " + (await p.title()),
    );
  }
  await p.goto(url);
  await p.waitForSelector("button");
  if (n === 24) {
    await shot("intro", 1680);
    await click(".scene button");
    await shot("home");
    for (const width of [320, 390, 768, 1280]) {
      await p.setViewportSize({ width, height: width === 320 ? 660 : 844 });
      await check();
      if (width === 390) await shot("mobile");
    }
    await p.setViewportSize({ width: 1440, height: 900 });
    await click("nav button:nth-child(2)");
    await click(".grid button");
    await shot("character");
    await click(".brand");
    await click(".tools button:nth-child(3)");
    for (let i = 2; i <= 6; i++) {
      await loc(".popup button")
        .nth(i - 1)
        .click();
      await check();
      assert.equal(await loc("body").getAttribute("data-theme"), String(i - 2));
    }
    await loc(".popup button").nth(1).click();
    await click(".popup button");
  }
  if (n === 60) {
    await p.setViewportSize({ width: 320, height: 680 });
    await click(".tools button:nth-child(2)");
  }
  await click(".hero .primary");
  await loc(".modes button").nth([24, 60, 100].indexOf(n)).click();
  if (n === 100) await click("#modes input");
  await click("#modes .primary");
  if (n === 24) {
    await shot("act", 1050);
    await click(".scene button");
  }
  await p.waitForSelector(".option");
  const start = Date.now();
  for (let i = 0; i < n; i++) {
    if (n === 24 && [5, 10, 15, 20].includes(i)) await click(".scene button");
    await p.waitForSelector(".option");
    if (i === 2) {
      await p.reload();
      await p.waitForSelector(".option");
      assert((await loc(".quiz small").last().innerText()).startsWith("3 "));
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
      for (let j of [1, 0, 2]) await loc(".option").nth(j).click();
    } else
      await loc(".option")
        .nth((i * 7 + 1) % 5)
        .click();
    if (!i) {
      await check();
      if (n === 24) await shot("question");
      if (n === 60) await shot("mobile-question");
    }
    await click(".foot .gold");
  }
  console.log(n, (Date.now() - start) / 1000);
  if (n === 24) {
    await shot("reveal", 1500);
    await click(".scene button");
  }
  await p.waitForSelector(".portrait");
  assert.equal(await loc(".rank").count(), 38);
  assert((await loc(".portrait").innerText()).includes("1.0"));
  await check();
  if (n === 24) await shot("result", 1450);
  if (n === 60) await shot("mobile-result");
  await click(".portrait button");
  await check();
  for (let i = 1; i <= 3; i++) await loc(".tabs button").nth(i).click();
  await click(".tabs button");
  await loc(".radar").evaluate((x) => x.scrollIntoView({ block: "center" }));
  if (n === 24) await shot("charts");
  await loc("#details select").first().selectOption({ index: 3 });
  await click("summary");
  await check();
  if (n === 24) {
    for (let i = 0; i < 2; i++) {
      let [dl] = await Promise.all([
        p.waitForEvent("download"),
        loc(".export button").nth(i).click(),
      ]);
      await dl.saveAs("../scratch/hp" + i + ".png");
    }
    await p.pdf({
      path: "../scratch/hpcheck.pdf",
      format: "A4",
      margin: { top: "15mm", bottom: "15mm", left: "15mm", right: "15mm" },
    });
  }
  await click("#details > .noPrint:last-child button");
  await p.waitForSelector("#modes");
  p.once("dialog", (d) => d.accept());
  await click("#modes .primary");
  await p.waitForSelector(".quiz,.chapter");
  console.log("OK", n, errors);
  await p.close();
}
await browser.close();
assert.equal(errors.length, 0);
