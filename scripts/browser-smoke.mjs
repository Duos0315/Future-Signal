import assert from "node:assert/strict";
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { extname, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium, firefox, webkit } from "playwright";

const root = resolve(fileURLToPath(new URL("..", import.meta.url)));
const mime = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8", ".svg": "image/svg+xml",
  ".png": "image/png", ".ico": "image/x-icon"
};
const server = createServer(async (request, response) => {
  try {
    const url = new URL(request.url || "/", "http://127.0.0.1");
    const pathname = decodeURIComponent(url.pathname);
    let file = resolve(root, "." + pathname);
    if (file !== root && !file.startsWith(root + sep)) {
      response.writeHead(403).end("Forbidden"); return;
    }
    try { if ((await stat(file)).isDirectory()) file = resolve(file, "index.html"); }
    catch { /* file read below returns the 404 */ }
    const body = await readFile(file);
    response.writeHead(200, { "content-type": mime[extname(file)] || "application/octet-stream", "cache-control": "no-store" });
    response.end(body);
  } catch {
    response.writeHead(404).end("Not found");
  }
});

await new Promise((resolveListen, reject) => {
  server.once("error", reject);
  server.listen(0, "127.0.0.1", resolveListen);
});
const address = server.address();
const browserName = process.env.FUTURE_SIGNAL_BROWSER || "chromium";
const browserTypes = { chromium, firefox, webkit };
if (!Object.hasOwn(browserTypes, browserName)) throw new Error(`Unsupported browser: ${browserName}`);
const launchOptions = { headless: true };
if (browserName === "chromium") launchOptions.args = ["--no-sandbox"];
const browser = await browserTypes[browserName].launch(launchOptions);
const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, acceptDownloads: true });
const pageErrors = [];
page.on("pageerror", error => pageErrors.push(error.message));

try {
  await page.goto("http://127.0.0.1:" + address.port + "/", { waitUntil: "domcontentloaded" });
  await page.locator("#technology-network .technology-node").first().waitFor();
  await page.route("https://api.worldbank.org/**", route => route.fulfill({
    status: 200,
    contentType: "application/json",
    body: JSON.stringify([
      { page: 1, pages: 1, total: 3, lastupdated: "2026-01-01" },
      [
        { country: { id: "PAK", value: "Pakistan" }, indicator: { id: "SP.POP.TOTL", value: "Population, total" }, date: "2020", value: 220892331, unit: "", obs_status: "", note: "" },
        { country: { id: "PAK", value: "Pakistan" }, indicator: { id: "SP.POP.TOTL", value: "Population, total" }, date: "2021", value: null, unit: "", obs_status: "", note: "" },
        { country: { id: "PAK", value: "Pakistan" }, indicator: { id: "SP.POP.TOTL", value: "Population, total" }, date: "2022", value: 231402117, unit: "", obs_status: "", note: "" }
      ]
    ])
  }));
  await page.locator("#load-worldbank-data").click();
  await page.waitForFunction(() => document.querySelector("#data-status")?.textContent.includes("Source retrieved"));
  assert.equal(await page.locator("#data-table tbody tr").count(), 3, "World Bank observations, including missing years, must render");
  const worldCsvPromise = page.waitForEvent("download");
  await page.locator("#export-data-csv").click();
  const worldCsv = await worldCsvPromise;
  assert.match(worldCsv.suggestedFilename(), /world-bank-PAK-SP\.POP\.TOTL\.csv$/i, "World Bank data CSV must use its own CSV filename");
  const worldCsvText = await readFile(await worldCsv.path(), "utf8");
  assert.match(worldCsvText, /"year","value","unit","observation_status","footnote"/);
  assert.match(worldCsvText, /"2021","","people"/, "missing observations must remain explicit empty CSV cells");
  const worldJsonPromise = page.waitForEvent("download");
  await page.locator("#export-data-json").click();
  const worldJson = await worldJsonPromise;
  assert.match(worldJson.suggestedFilename(), /world-bank-PAK-SP\.POP\.TOTL\.json$/i, "World Bank data JSON must remain a separate JSON download");
  const worldJsonRecord = JSON.parse(await readFile(await worldJson.path(), "utf8"));
  assert.equal(worldJsonRecord.provider, "The World Bank");
  assert.equal(worldJsonRecord.coverage.missing, 1);
  assert.equal(worldJsonRecord.observations.length, 3);
  if (browserName === "chromium") {
    await page.addScriptTag({ path: resolve(root, "node_modules/axe-core/axe.min.js") });
    const audit = await page.evaluate(async () => {
      const result = await axe.run(document, {
        runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"] }
      });
      return result.violations.map(({ id, impact, help, nodes }) => ({
        id, impact, help, targets: nodes.map(node => node.target)
      }));
    });
    const blocking = audit.filter(item => item.impact === "critical" || item.impact === "serious");
    process.stdout.write("Accessibility audit (Chromium, WCAG 2.0/2.1/2.2 A/AA): " + JSON.stringify(audit) + "\n");
    assert.equal(blocking.length, 0, "automated accessibility audit must have no critical or serious violations");
  }
  assert.equal(await page.locator("#technology-network .technology-node").count(), 9, "all nine technology fields must render in the atlas graph");

  await page.locator("#run-council").click();
  await page.waitForFunction(() => document.querySelector("#council-quality")?.textContent.includes("STRUCTURE COMPLETE NOT VALIDATED"));
  assert.equal(await page.locator("#agent-council .agent-card").count(), 4, "all four specialists must produce handoffs");
  assert.ok((await page.locator("#world-achievements").innerText()).includes("Frontier Scout"), "council completion should unlock its local achievement");

  await page.locator("#run-sim").click();
  await page.waitForFunction(() => document.querySelector("#run-status")?.textContent.includes("100 TRIALS COMPLETE"));
  const csvPromise = page.waitForEvent("download");
  await page.locator("#export-results").click();
  const csv = await csvPromise;
  assert.match(csv.suggestedFilename(), /\.csv$/i, "experiment CSV must download as CSV");
  const jsonPromise = page.waitForEvent("download");
  await page.locator("#export-experiment-json").click();
  const experimentJson = await jsonPromise;
  assert.match(experimentJson.suggestedFilename(), /\.json$/i, "experiment JSON must remain a separate JSON download");

  await page.locator("#research-field").selectOption("ai");
  await page.locator("#research-knowledge-state").selectOption("KNOWN_UNKNOWN");
  await page.locator("#research-data-status").selectOption("OBSERVED");
  await page.locator("#research-evidence-status").selectOption("UNREVIEWED");
  await page.locator("#research-statement").fill("Browser smoke test: a sourced research observation awaiting review.");
  await page.locator("#research-sources").fill("Test dataset | https://example.org/dataset | dataset");
  await page.locator("#research-limitations").fill("Automated browser test; source is illustrative.");
  await page.locator("#research-record-form button[type=submit]").click();
  await page.waitForFunction(() => document.querySelector("#research-notebook-status")?.textContent.includes("Record saved locally"));
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem("future-signal:research-notebook:v1") || "[]"));
  assert.equal(saved.length, 1, "research record should persist in browser storage");
  await page.waitForFunction(() => document.querySelector("#graph-summary")?.textContent.includes("1 local research records"));
  const notebookPromise = page.waitForEvent("download");
  await page.locator("#export-research-records").click();
  const notebookBackup = await notebookPromise;
  assert.match(notebookBackup.suggestedFilename(), /research-records\.json$/i);

  const backupText = await page.evaluate(() => localStorage.getItem("future-signal:research-notebook:v1"));
  await page.locator("#import-research-records").setInputFiles({
    name: "research-backup.json", mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify({ schemaVersion: 1, records: JSON.parse(backupText) }))
  });
  await page.waitForFunction(() => document.querySelector("#research-notebook-status")?.textContent.includes("imported or updated locally"));
  const worldPromise = page.waitForEvent("download");
  await page.locator("#export-world").click();
  const worldBackup = await worldPromise;
  assert.match(worldBackup.suggestedFilename(), /^future-signal-world-.*\.json$/i);

  await page.setViewportSize({ width: 390, height: 844 });
  assert.equal(await page.locator("#knowledge-map").isVisible(), false, "mobile uses the accessible text graph instead of a compressed canvas");
  assert.equal(await page.locator("#knowledge-graph-details").isVisible(), true, "mobile graph relationships remain readable");

  assert.deepEqual(pageErrors, [], "browser page must not emit uncaught JavaScript errors");
  process.stdout.write(`Browser smoke passed on ${browserName}: Technology Atlas, Agent Council, Mission Arcade, Simulation CSV/JSON, Research Notebook, backup import/export and mobile graph accessibility.\n`);
} finally {
  await browser.close();
  await new Promise(resolveClose => server.close(resolveClose));
}
