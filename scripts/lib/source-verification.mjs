export const DEFAULT_MAX_FEED_BYTES = 2_000_000;
const XML_TYPES = /^(?:application\/(?:atom\+xml|rss\+xml|xml|rdf\+xml)|text\/xml)(?:\s*;|$)/i;

function allowedHttpsUrl(value, hosts) {
  let url;
  try { url = new URL(value); } catch { throw new Error("Feed response URL is invalid."); }
  const allowed = new Set((hosts || []).map(host => String(host).toLowerCase()));
  if (url.protocol !== "https:" || url.username || url.password || url.port ||
      !allowed.has(url.hostname.toLowerCase())) {
    throw new Error("Feed response URL is not an allow-listed HTTPS host.");
  }
  return url;
}

async function readBoundedBytes(response, maxBytes) {
  const lengthHeader = response.headers?.get?.("content-length");
  if (lengthHeader && Number.isFinite(Number(lengthHeader)) && Number(lengthHeader) > maxBytes) {
    throw new Error("Feed response exceeds the configured byte limit.");
  }

  if (response.body && typeof response.body.getReader === "function") {
    const reader = response.body.getReader();
    const chunks = [];
    let total = 0;
    try {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        total += value.byteLength;
        if (total > maxBytes) {
          await reader.cancel("Feed response exceeds byte limit.");
          throw new Error("Feed response exceeds the configured byte limit.");
        }
        chunks.push(value);
      }
    } finally {
      reader.releaseLock?.();
    }
    const bytes = new Uint8Array(total);
    let offset = 0;
    for (const chunk of chunks) { bytes.set(chunk, offset); offset += chunk.byteLength; }
    return bytes;
  }

  let bytes;
  if (typeof response.arrayBuffer === "function") {
    bytes = new Uint8Array(await response.arrayBuffer());
  } else if (typeof response.text === "function") {
    // Text-only response mocks are supported for deterministic unit tests.
    bytes = new TextEncoder().encode(await response.text());
  } else {
    throw new Error("Feed response has no readable body.");
  }
  if (bytes.byteLength > maxBytes) throw new Error("Feed response exceeds the configured byte limit.");
  return bytes;
}

/**
 * Verify transport and payload integrity for a fetched feed.
 * This does not authenticate the publisher or validate any research claim.
 */
export async function readAndVerifyFeedResponse(response, source, {
  maxBytes = DEFAULT_MAX_FEED_BYTES,
  retrievedAt = new Date().toISOString()
} = {}) {
  if (!response || response.ok !== true) throw new Error("Feed response was not successful.");
  if (!Number.isInteger(maxBytes) || maxBytes < 1 || maxBytes > 10_000_000) {
    throw new RangeError("maxBytes must be an integer from 1 to 10000000.");
  }
  if (!source || !Array.isArray(source.hosts) || !source.hosts.length) {
    throw new TypeError("A source with an explicit host allow-list is required.");
  }

  const requestedUrl = allowedHttpsUrl(source.url, source.hosts);
  const finalUrlValue = typeof response.url === "string" && response.url ? response.url : requestedUrl.href;
  const finalUrl = allowedHttpsUrl(finalUrlValue, source.hosts);
  const contentType = response.headers?.get?.("content-type") || "";
  if (response.headers && typeof response.headers.get === "function" &&
      (!contentType || !XML_TYPES.test(contentType.trim()))) {
    throw new Error("Feed response has an unexpected or missing XML content type.");
  }

  const bytes = await readBoundedBytes(response, maxBytes);
  let text;
  try { text = new TextDecoder("utf-8", { fatal: true }).decode(bytes); }
  catch { throw new Error("Feed response is not valid UTF-8."); }
  if (!globalThis.crypto?.subtle) throw new Error("Web Crypto SHA-256 is unavailable in this runtime.");
  const digest = await globalThis.crypto.subtle.digest("SHA-256", bytes);
  const sha256 = Array.from(new Uint8Array(digest), value => value.toString(16).padStart(2, "0")).join("");

  return {
    text,
    integrity: {
      status: "FETCHED_FROM_ALLOWLISTED_HTTPS_HOST",
      scope: "retrieved_feed_payload",
      requestedUrl: requestedUrl.href,
      finalUrl: finalUrl.href,
      finalHost: finalUrl.hostname.toLowerCase(),
      redirected: Boolean(response.redirected),
      contentType: contentType || "NOT_EXPOSED_BY_TEST_FIXTURE",
      byteLength: bytes.byteLength,
      sha256,
      retrievedAt,
      publisherAuthenticated: false,
      claimsValidated: false
    }
  };
}
