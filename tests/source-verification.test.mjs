import test from "node:test";
import assert from "node:assert/strict";
import { DISCOVERY_FEEDS } from "../scripts/lib/discovery-feeds.mjs";
import { readAndVerifyFeedResponse } from "../scripts/lib/source-verification.mjs";

test("source payload hash is calculated over the exact retrieved bytes", async () => {
  const source = DISCOVERY_FEEDS[0];
  const bytes = new TextEncoder().encode("abc");
  const result = await readAndVerifyFeedResponse({
    ok: true, url: source.url, headers: { get: name => name === "content-type" ? "application/atom+xml" : null },
    arrayBuffer: async () => bytes.buffer
  }, source);
  assert.equal(result.integrity.sha256, "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad");
  assert.equal(result.integrity.publisherAuthenticated, false);
  assert.equal(result.integrity.claimsValidated, false);
});

test("untrusted final host, unsafe URL, missing XML content type and oversized bodies fail closed", async () => {
  const source = DISCOVERY_FEEDS[0];
  await assert.rejects(() => readAndVerifyFeedResponse({
    ok: true, url: "https://evil.example/feed", headers: { get: () => "application/atom+xml" }, text: async () => "x"
  }, source), /allow-listed HTTPS host/);
  await assert.rejects(() => readAndVerifyFeedResponse({
    ok: true, url: source.url, headers: { get: () => "text/html" }, text: async () => "x"
  }, source), /XML content type/);
  await assert.rejects(() => readAndVerifyFeedResponse({ ok: true, text: async () => "12345" }, source, { maxBytes: 4 }), /byte limit/);
});

test("redirect to a configured HTTPS host is recorded, not called publisher authentication", async () => {
  const source = DISCOVERY_FEEDS[0];
  const result = await readAndVerifyFeedResponse({
    ok: true, url: "https://arxiv.org/api/feed", redirected: true,
    headers: { get: name => name === "content-type" ? "application/atom+xml" : null },
    text: async () => "<feed></feed>"
  }, source, { retrievedAt: "2027-01-01T00:00:00.000Z" });
  assert.equal(result.integrity.finalHost, "arxiv.org");
  assert.equal(result.integrity.redirected, true);
  assert.equal(result.integrity.publisherAuthenticated, false);
});
