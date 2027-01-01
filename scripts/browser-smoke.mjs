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

async function auditAccessibility(label) {
  if (browserName !== "chromium") return;
  const audit = await page.evaluate(async () => {
    const result = await axe.run(document, {
      runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"] }
    });
    return result.violations.map(({ id, impact, help, nodes }) => ({
      id, impact, help, targets: nodes.map(node => node.target)
    }));
  });
  const blocking = audit.filter(item => item.impact === "critical" || item.impact === "serious");
  process.stdout.write("Accessibility audit (" + label + ", Chromium WCAG 2.0/2.1/2.2 A/AA): " + JSON.stringify(audit) + "\\n");
  assert.equal(blocking.length, 0, "no critical or serious accessibility violations in state: " + label);
}

try {
  await page.route(/^https:\/\/api\.github\.com\/repos\/Duos0315\/Future-Signal\/issues\?/, route => route.fulfill({
    status: 200,
    contentType: "application/json",
    body: JSON.stringify([{
      number: 123, title: "<script>not executable</script> Shared research fixture",
      body: "A public test submission. <img src=x onerror=alert(1)>",
      state: "open", updated_at: "2026-12-31T00:00:00Z",
      labels: [{ name: "research-submission" }, { name: "needs-review" }]
    }])
  }));
  await page.goto("http://127.0.0.1:" + address.port + "/", { waitUntil: "domcontentloaded" });
  await page.locator("#research-community-list .research-community-card").waitFor();
  assert.equal(await page.locator("#research-community-list .research-community-card").count(), 1, "shared GitHub research submissions should render");
  assert.ok((await page.locator("#research-community-list").innerText()).includes("Shared research fixture"));
  assert.equal(await page.locator("#research-community-list img").count(), 0, "untrusted issue text must never become executable markup");
  assert.ok((await page.locator("#research-community-status").innerText()).includes("Shared public ledger"));
  if (browserName === "chromium") await page.addScriptTag({ path: resolve(root, "node_modules/axe-core/axe.min.js") });
  await page.locator("#technology-network .technology-node").first().waitFor();
  await page.waitForFunction(() => {
    const cards = [...document.querySelectorAll("#world-health-grid .world-health-item")];
    return cards.find(item => item.querySelector("b")?.textContent === "DAILY SIGNAL")?.dataset.state === "READY";
  });
  assert.equal((await page.locator("#world-cycle-status").innerText()).trim(), "WORLD CYCLE LOADED");
  assert.equal(await page.locator("#world-health-grid .world-health-item").filter({ hasText: "AGENT COUNCIL" }).locator("strong").innerText(), "READY");
  await page.locator("#learning-field").selectOption("ai");
  await page.locator("#learning-level").selectOption("BEGINNER");
  assert.ok((await page.locator("#learning-lesson").innerText()).includes("PLAIN-LANGUAGE EXPLANATION"));
  await page.locator('#learning-lesson input[name="learning-answer"][value="0"]').check();
  await page.locator("#check-learning-answer").click();
  assert.ok((await page.locator("#learning-feedback").innerText()).includes("Correct."));

  await page.locator("#frontier-question").fill("How does sensor failure change the safe operating envelope of a low-cost mobile robot?");
  await page.locator("#frontier-context").fill("A browser smoke test of a bounded research question.");
  await page.locator("#frontier-databases").fill("IEEE Xplore; arXiv");
  await page.locator("#frontier-query").fill("(mobile robot) AND (sensor failure)");
  await page.locator("#frontier-date-range").fill("2015-01-01 to 2026-12-05");
  await page.locator("#frontier-inclusion").fill("Studies reporting mobile robot sensor failure methods.");
  await page.locator("#frontier-exclusion").fill("Opinion pieces without methods.");
  await page.locator("#frontier-source-title").fill("Illustrative research source A");
  await page.locator("#frontier-source-url").fill("https://example.org/source-a");
  await page.locator("#frontier-additional-sources").fill("Illustrative research source B | https://example.org/source-b");
  await page.locator("#create-frontier-record").click();
  await page.waitForFunction(() => document.querySelector("#frontier-preview")?.textContent.includes("LITERATURE_REVIEW_INCOMPLETE"));
  assert.equal(await page.locator("#frontier-record-history option").count(), 1, "frontier records should persist locally");
  await page.locator("#frontier-reviewer").fill("Browser test reviewer");
  await page.locator("#frontier-evidence-status").selectOption("METHOD_REVIEWED");
  await page.locator("#frontier-review-notes").fill("Reviewed the source method and relevance for this test record.");
  const sourceSelector = page.locator("#frontier-evidence-source");
  assert.equal(await sourceSelector.locator("option").count(), 2, "both attached sources must be available for review");
  await sourceSelector.selectOption({ index: 0 });
  await page.locator("#review-frontier-evidence").click();
  await sourceSelector.selectOption({ index: 1 });
  await page.locator("#review-frontier-evidence").click();
  await page.waitForFunction(() => document.querySelector("#frontier-preview")?.textContent.includes("READY_FOR_HUMAN_REVIEW"));
  await page.locator("#frontier-novelty-outcome").selectOption("NO_MATCH_IN_SEARCH_SCOPE");
  await page.locator("#frontier-novelty-scope").fill("The two illustrative sources and the stated date range only.");
  await page.locator("#frontier-novelty-notes").fill("No match was identified in this deliberately bounded smoke-test scope.");
  await page.locator("#record-frontier-novelty").click();
  await page.waitForFunction(() => document.querySelector("#frontier-preview")?.textContent.includes("NO_MATCH_IN_SEARCH_SCOPE"));
  const frontierBackupPromise = page.waitForEvent("download");
  await page.locator("#export-frontier-backup").click();
  const frontierBackup = await frontierBackupPromise;
  assert.match(frontierBackup.suggestedFilename(), /frontier-backup\.json$/i);
  const frontierBackupBuffer = await readFile(await frontierBackup.path());
  await page.locator("#import-frontier-backup").setInputFiles({
    name: "frontier-backup.json", mimeType: "application/json", buffer: frontierBackupBuffer
  });
  await page.waitForFunction(() => document.querySelector("#frontier-status")?.textContent.includes("imported locally"));
  const frontierRecords = await page.evaluate(() => JSON.parse(localStorage.getItem("future-signal.frontier-records.v1") || "[]"));
  assert.equal(frontierRecords.length, 1, "frontier backup import should preserve one validated record");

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
  assert.equal(await page.locator(".data-table-wrap").getAttribute("tabindex"), "0", "scrollable data table must be keyboard focusable");
  await page.locator(".data-table-wrap").focus();
  assert.equal(await page.evaluate(() => document.activeElement?.classList.contains("data-table-wrap")), true, "scrollable data table must receive keyboard focus");
  await page.keyboard.press("ArrowRight");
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
  await auditAccessibility("learning, frontier and data explorer state");
  assert.equal(await page.locator("#technology-network .technology-node").count(), 9, "all nine technology fields must render in the atlas graph");

  await page.locator("#run-council").click();
  await page.waitForFunction(() => document.querySelector("#council-quality")?.textContent.includes("STRUCTURE COMPLETE NOT VALIDATED"));
  assert.equal(await page.locator("#agent-council .agent-card").count(), 4, "all four specialists must produce handoffs");
  await page.waitForFunction(() => {
    const card = [...document.querySelectorAll("#world-health-grid .world-health-item")].find(item => item.querySelector("b")?.textContent === "AGENT COUNCIL");
    return card?.dataset.state === "COMPLETED";
  });
  assert.ok((await page.locator("#world-achievements").innerText()).includes("Frontier Scout"), "council completion should unlock its local achievement");
  await auditAccessibility("agent council and achievement state");

  assert.ok((await page.locator(".result-explanation-note").innerText()).includes("not a completion percentage"), "model result must explain that 100% is not completion");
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
  await auditAccessibility("simulation results and export state");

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
  const invalidResearchBackup = { schemaVersion: 1, records: [{ ...saved[0], unexpected: "must be rejected" }] };
  await page.locator("#import-research-records").setInputFiles({ name: "invalid-research.json", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(invalidResearchBackup)) });
  await page.waitForFunction(() => document.querySelector("#research-notebook-status")?.textContent.includes("invalid research record"));
  assert.equal(JSON.parse(await page.evaluate(() => localStorage.getItem("future-signal:research-notebook:v1"))).length, 1, "invalid import must not mutate saved notebook records");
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
  const importedWorld = JSON.parse(await readFile(await worldBackup.path(), "utf8"));
  importedWorld.world.events = [null, { date: "2026-12-10", text: "Validated import fixture" }];
  importedWorld.world.agentReports = [{ signalId: await page.evaluate(() => window.FUTURE_SIGNAL_CURRENT.id), outputs: [null, { name: "NOVA", title: "Scout", text: "Safe imported report" }] }];
  await page.locator("#import-world-file").setInputFiles({
    name: "world-backup.json", mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify(importedWorld))
  });
  await page.waitForFunction(() => document.querySelector("#evidence-feedback")?.textContent.includes("Validated world backup imported"));
  assert.equal(await page.locator("#discovery-log .discovery-entry").count(), 1, "malformed event entries must be skipped safely");
  assert.equal(await page.locator("#agent-council .agent-card").count(), 1, "malformed agent handoffs must be skipped safely");
  assert.equal(await page.locator("#world-health-grid .world-health-item").filter({ hasText: "AGENT COUNCIL" }).locator("strong").innerText(), "READY", "a partial imported report must not be shown as a completed council");

  await page.evaluate(() => localStorage.setItem("future-signal:research-notebook:v1", "{corrupted-json"));
  await page.reload({ waitUntil: "domcontentloaded" });
  if (browserName === "chromium") await page.addScriptTag({ path: resolve(root, "node_modules/axe-core/axe.min.js") });
  await page.waitForFunction(() => document.querySelector("#research-notebook-status")?.textContent.includes("Recovery required"));
  assert.equal(await page.locator("#export-research-records").isDisabled(), true, "corrupt notebook must not be exported as an empty backup");
  await page.locator("#research-field").selectOption("ai");
  await page.locator("#research-knowledge-state").selectOption("KNOWN_UNKNOWN");
  await page.locator("#research-data-status").selectOption("OBSERVED");
  await page.locator("#research-evidence-status").selectOption("UNREVIEWED");
  await page.locator("#research-statement").fill("Attempted write while notebook recovery is required.");
  await page.locator("#research-sources").fill("Test dataset | https://example.org/dataset | dataset");
  await page.locator("#research-record-form button[type=submit]").click();
  await page.waitForFunction(() => document.querySelector("#research-notebook-status")?.textContent.includes("Import a valid research backup"));
  assert.equal(await page.evaluate(() => localStorage.getItem("future-signal:research-notebook:v1")), "{corrupted-json", "new writes must not overwrite unreadable notebook data");
  await page.locator("#import-research-records").setInputFiles({
    name: "recovery-backup.json", mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify({ schemaVersion: 1, records: JSON.parse(backupText) }))
  });
  await page.waitForFunction(() => document.querySelector("#research-notebook-status")?.textContent.includes("imported or updated locally"));
  assert.equal(JSON.parse(await page.evaluate(() => localStorage.getItem("future-signal:research-notebook:v1"))).length, 1, "a valid backup must recover the notebook");
  assert.deepEqual(pageErrors, [], "malformed but structurally valid imported entries must not crash the UI");

  await page.setViewportSize({ width: 390, height: 844 });
  assert.equal(await page.locator("#knowledge-map").isVisible(), false, "mobile uses the accessible text graph instead of a compressed canvas");
  assert.equal(await page.locator("#knowledge-graph-details").isVisible(), true, "mobile graph relationships remain readable");
  await auditAccessibility("mobile reflow state");

  assert.deepEqual(pageErrors, [], "browser page must not emit uncaught JavaScript errors");
  process.stdout.write(`Browser smoke passed on ${browserName}: Technology Atlas, Agent Council, Mission Arcade, Simulation CSV/JSON, Research Notebook, backup import/export and mobile graph accessibility.\n`);
} finally {
  await browser.close();
  await new Promise(resolveClose => server.close(resolveClose));
}
