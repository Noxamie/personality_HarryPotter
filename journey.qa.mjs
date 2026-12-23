import { chromium } from "playwright";
import fs from "node:fs";
import assert from "node:assert/strict";
const url = process.env.URL || "http://127.0.0.1:4211/personality_HarryPotter/";
const b = await chromium.launch({
  executablePath: process.env.CHROME || "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
const p = await b.newPage({
  ignoreHTTPSErrors: !!process.env.PROD,
  reducedMotion: "reduce",
  viewport: { width: 1440, height: 900 },
});
const errors = [];
p.on("pageerror", (e) => {
  errors.push(e);
  console.log(e);
});
p.setDefaultTimeout(7500);
const key = "hogwarts.mirror.v2",
  old = "hogwarts.mirror.v1";
const get = (k = key) =>
  p.evaluate((k) => JSON.parse(localStorage.getItem(k)), k);
const put = (data, k = key) =>
  p.evaluate(([k, d]) => localStorage.setItem(k, JSON.stringify(d)), [k, data]);
const loc = (s) => p.locator(s),
  click = (s) => loc(s).first().click(),
  wait = (s) => loc(s).first().waitFor(),
  txt = (s) => loc(s).first().innerText();
const shot = async (n) => {
  await p.evaluate(() => document.fonts.ready);
  if (!process.env.PROD)
    await p.screenshot({ path: "docs/201-" + n + ".jpg", quality: 91 });
};
async function fit() {
  const bad = await p.evaluate(() =>
    [
      document.documentElement,
      ...document.querySelectorAll(
        ".paths button,.continue button,.modes button,dialog[open] button",
      ),
    ]
      .filter(
        (x) =>
          x.scrollWidth > x.clientWidth + 1 ||
          x.getBoundingClientRect().right > innerWidth + 1 ||
          x.getBoundingClientRect().left < -1,
      )
      .map((x) => [x.className, x.scrollWidth, x.clientWidth]),
  );
  assert.deepEqual(bad, []);
}
async function answer(i) {
  const opts = loc(".option");
  if ((await opts.count()) === 3) {
    for (const j of [1, 0, 2]) {
      await opts.nth(j).click();
      if (await loc(".foot .gold").isEnabled()) break;
    }
  } else await opts.nth(i % 5).click();
  await click(".foot .gold");
}
async function load(data, selector) {
  await put(data);
  await p.reload();
  await wait(selector);
}
try {
  await p.goto(url);
  await wait(".paths");
  assert.match(await p.title(), /2.0.1/);
  await shot("home");
  const legacy = {
    seen: true,
    page: "result",
    run: {
      seed: 0,
      n: 24,
      pos: 24,
      a: { 0: [1], 1: [2], 2: [-1], 3: [-2], 4: [2] },
      version: "1.0",
    },
  };
  await put(legacy, old);
  await p.reload();
  await wait(".paths");
  assert.equal(p.url(), url);
  assert.equal(await loc('a[href*="v1/"]').count(), 0);
  await click("footer button");
  await click(".archiveLink");
  await wait("dialog[open]");
  await shot("archive");
  assert(
    await loc("dialog button")
      .first()
      .evaluate((x) => x === document.activeElement),
  );
  await click("dialog button");
  assert.equal(p.url(), url);
  await click(".archiveLink");
  await p.keyboard.press("Escape");
  await click(".archiveLink");
  await loc("dialog button").last().click();
  await wait(".portrait");
  assert.equal(p.url().split("#")[0], url + "v1/");
  assert.deepEqual((await get(old)).run, legacy.run);
  await p.getByText("Вернуться в актуальный HOGWARTS").click();
  await wait(".paths");
  assert.equal(p.url(), url);
  await click(".hero .gold");
  await click("#modes .primary");
  await answer(1);
  await click(".option");
  const pending = (await get()).run;
  await click(".brand");
  await click(".sortNow");
  for (let i = 0; i < 20; i++) await answer(i);
  await wait(".continue");
  await shot("ceremony");
  const saved = await get(),
    house = await txt(".herald h2");
  assert.deepEqual(saved.run, pending);
  assert.equal(saved.theme, 0);
  await p.reload();
  await wait(".continue");
  assert.equal(await txt(".herald h2"), house);
  await click(".continue .primary");
  await shot("modes");
  p.once("dialog", (d) => d.dismiss());
  await click("#modes .primary");
  assert.deepEqual((await get()).run, pending);
  await click(".resume");
  await wait(".option[aria-pressed=true]");
  assert.deepEqual((await get()).run, pending);
  await p.goBack();
  await wait("#modes");
  await p.goBack();
  await wait(".continue");
  console.log(
    "Archive, separate study draft, cancellation, reload, history OK",
  );
  const migrated = {
    page: "result",
    seen: true,
    run: saved.ceremony,
    pref: saved.ceremonyPref,
  };
  for (const [j, n] of [24, 60, 100].entries()) {
    await load({ ...migrated, l: j % 2 }, ".continue");
    await click(".continue .primary");
    assert((await loc(".carry").nth(j).innerText()).includes("" + (n - 20)));
    await loc(".modes button").nth(j).click();
    await click("#modes .primary");
    await wait(".quiz");
    assert.deepEqual((await get()).run.a, saved.ceremony.a);
    assert.equal(await loc("progress").getAttribute("value"), "20");
    assert((await txt(".remaining")).endsWith("" + (n - 20)));
    const first = await loc(".quiz").getAttribute("data-id");
    assert(!Object.hasOwn(saved.ceremony.a, first));
    await answer(0);
    await p.reload();
    await wait(".quiz");
    assert.equal(await loc("progress").getAttribute("value"), "21");
    await click(".foot button");
    assert.equal(await loc(".quiz").getAttribute("data-id"), first);
    await click(".foot .gold");
    if (!j) {
      for (let i = 1; i < 4; i++) await answer(i);
      await wait(".prior");
      assert.deepEqual((await get()).ceremony, saved.ceremony);
      assert.equal((await get()).theme, 0);
      assert.equal(Object.keys((await get()).run.a).length, 24);
      await shot("result");
      await click(".prior button");
      await wait(".continue");
      assert.equal(await txt(".herald h2"), house);
      await p.goBack();
      await wait(".portrait");
    }
    console.log(n, "transfer OK");
  }
  const bank = JSON.parse(fs.readFileSync("QUESTION_BANK.json"));
  for (const sign of [1, -1]) {
    const a = Object.fromEntries(
      bank.map((q) => [
        q.id,
        q.options.length === 3
          ? sign === 1
            ? [0, 1, 2]
            : [2, 1, 0]
          : [sign * 2],
      ]),
    );
    await load(
      { ...saved, sorting: false, run: { ...pending, n: 100, pos: 100, a } },
      ".prior",
    );
    if ((await txt(".herald h2")) !== house) {
      assert.match(await txt(".prior"), /Факультет изменился/);
      await shot("changed");
      break;
    }
    assert.equal(sign, 1, "Need a different house fixture");
  }
  const partial = structuredClone(migrated);
  delete partial.run.a[0];
  partial.run.a[99] = [1];
  await load(partial, ".continue");
  await click(".continue .primary");
  await click(".modes button");
  await click("#modes .primary");
  await wait(".quiz");
  assert.equal(await loc(".quiz").getAttribute("data-id"), "0");
  assert.equal(Object.keys((await get()).run.a).length, 19);
  await loc(".foot button").nth(1).click();
  assert.equal(await loc("progress").getAttribute("value"), "19");
  await load(migrated, ".continue");
  await click(".continue .primary");
  await click(".fresh");
  await click("#modes .primary");
  await wait(".quiz");
  assert.deepEqual((await get()).run.a, {});
  await load(
    { ...migrated, run: { ...migrated.run, version: "1.0" } },
    ".paths",
  );
  await click(".paths .gold");
  await click("#modes .primary");
  await wait(".quiz");
  assert.deepEqual((await get()).run.a, {});
  console.log("Partial, foreign ID, scratch and incompatible version OK");
  for (let theme = 0; theme <= 4; theme++) {
    const l = theme % 2;
    await p.setViewportSize({ width: theme === 1 ? 390 : 320, height: 844 });
    await load({ ...migrated, l, theme, page: "home" }, ".paths");
    await fit();
    assert.equal(await loc("body").getAttribute("data-theme"), String(theme));
    assert((await txt(".paths")).includes(house) || l === 1);
    if (theme === 1) await shot("mobile");
    await click(".sortNow");
    await wait(".continue");
    await fit();
    assert.equal(
      await loc(".continue .primary").textContent(),
      l ? "Discover your character →" : "Узнать своего персонажа →",
    );
    await click(".continue .primary");
    await fit();
    await click("#modes .primary");
    await wait(".quiz");
    await fit();
    await click(".brand");
    await click("footer button");
    await click(".archiveLink");
    await fit();
    await click("dialog button");
    if (theme === 1) {
      await click(".archiveLink");
      await loc("dialog button").last().click();
      await p.getByText("Return to current HOGWARTS").click();
      await wait(".paths");
    }
  }
  assert.deepEqual(errors, []);
  console.log("RU EN, 5 themes, 320/390 px OK");
} finally {
  await b.close();
}
