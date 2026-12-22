import { chromium } from "playwright";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const url = process.env.URL || "http://127.0.0.1:4211/personality_HarryPotter/";
const b = await chromium.launch({
  executablePath: process.env.CHROME || "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
try {
  const p = await b.newPage({ reducedMotion: "reduce" });
  await p.goto(url);
  await p.waitForSelector(".hero");
  await p.evaluate(async () =>
    Promise.all(
      Array.from({ length: 38 }, async (_, i) => {
        const img = new Image();
        img.src = i + ".webp";
        await img.decode();
        if (img.naturalWidth < 260) throw new Error(img.src);
      }),
    ),
  );
  const q = JSON.parse(readFileSync("QUESTION_BANK.json"))[0];
  for (const seed of [0, 2]) {
    await p.evaluate(
      (seed) =>
        localStorage.setItem(
          "hogwarts.mirror.v1",
          JSON.stringify({
            seen: true,
            page: "quiz",
            run: { seed, n: 24, pos: 0, a: {}, version: "1.0" },
          }),
        ),
      seed,
    );
    await p.reload();
    const btn = p.locator(".option").first();
    const label = await btn.innerText();
    assert(label.includes(q.options[seed === 0 ? 1 : 0][0]));
    await btn.click();
    await p.locator(".foot .gold").click();
    await p.waitForFunction(
      () =>
        JSON.parse(localStorage.getItem("hogwarts.mirror.v1")).run.pos === 1,
    );
    assert.equal(
      await p.evaluate(
        () =>
          JSON.parse(localStorage.getItem("hogwarts.mirror.v1")).run.a[0][0],
      ),
      seed === 0 ? -2 : 2,
    );
  }
  await p.goto(url + "#mirror=3-823");
  await p.reload();
  await p
    .getByText("Драко Малфой · 82.3%")
    .first()
    .waitFor({ timeout: 5000 });
  console.log("38 images, both orders, saved values and shared result OK", url);
} finally {
  await b.close();
}
