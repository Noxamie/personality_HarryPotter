import { chromium } from "playwright";
import assert from "node:assert/strict";
import fs from "node:fs";
const questions = JSON.parse(fs.readFileSync("QUESTION_BANK.json"));
const url = process.env.URL || "http://127.0.0.1:4211/personality_HarryPotter/";
const b = await chromium.launch({
  executablePath: process.env.CHROME || "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
try {
  const p = await b.newPage({
    reducedMotion: "reduce",
    ignoreHTTPSErrors: !!process.env.PROD,
  });
  p.setDefaultTimeout(10000);
  await p.goto(url);
  await p.waitForSelector(".hero");
  await p.evaluate(async () =>
    Promise.all(
      Array.from({ length: 42 }, async (_, i) => {
        const img = new Image();
        img.src = i + ".webp";
        await img.decode();
        if (img.naturalWidth < 260) throw new Error(img.src);
      }),
    ),
  );
  const old = "hogwarts.mirror.v1",
    key = "hogwarts.mirror.v2";
  await p.evaluate(
    (old) =>
      localStorage.setItem(
        old,
        JSON.stringify({
          seen: true,
          page: "result",
          run: {
            seed: 0,
            n: 24,
            pos: 24,
            a: { 0: [1], 1: [2], 2: [-1], 3: [-2], 4: [2] },
            version: "1.0",
          },
        }),
      ),
    old,
  );
  await p.reload();
  await p.locator("footer button").first().click();
  await p.locator(".archiveLink").click();
  await p.locator("dialog button").last().click();
  await p.locator(".portrait").waitFor();
  assert((await p.locator(".portrait").innerText()).includes("1.0"));
  await p.goto(url);
  await p.locator(".sortNow").focus();
  await p.keyboard.press("Enter");
  await p.locator(".option").first().click();
  await p.reload();
  await p.waitForSelector(".option[aria-pressed=true]");
  for (const seed of [0, 1]) {
    await p.evaluate(
      ({ seed, key }) =>
        localStorage.setItem(
          key,
          JSON.stringify({
            seen: true,
            page: "quiz",
            run: { seed, n: 100, pos: 6, a: {}, version: "2.0" },
          }),
        ),
      { seed, key },
    );
    await p.reload();
    const btn = p.locator(".option").first();
    const label = await btn.innerText();
    const first = label.includes(questions[6].options[0][0]);
    await btn.click();
    await p.locator(".foot .gold").click();
    await p.waitForFunction(
      (key) => JSON.parse(localStorage.getItem(key)).run.pos === 7,
      key,
    );
    assert.equal(
      await p.evaluate(
        (key) => JSON.parse(localStorage.getItem(key)).run.a[6][0],
        key,
      ),
      first ? 2 : -2,
    );
    console.log(seed, first);
  }
  await p.goto(url + "#mirror=3-823");
  await p.reload();
  await p.getByText("Драко Малфой · 82.3%").first().waitFor();
  await p.locator(".brand").click();
  for (const i of [1, 2, 3, 4]) {
    await p.locator(".tools button").nth(2).click();
    await p
      .locator(".popup button")
      .nth(i + 1)
      .click();
    await p.locator(".popup button").first().click();
    await p.waitForTimeout(500);
    if (!process.env.PROD)
      await p.screenshot({ path: "docs/room" + i + ".jpg", quality: 85 });
  }
  console.log(
    "42 portraits, saved v1, keyboard, draft, order, share, themes OK",
  );
} finally {
  await b.close();
}
