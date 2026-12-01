/**
 * Offline copies of server data in the browser's Cache Storage (API mode). Every successful GET is
 * kept, so anything opened (or downloaded on the Offline page) still opens without internet; speech
 * audio is kept the same way. Cleared on sign-out. Never throws — storage can be unavailable.
 */
const CACHE = "shikkhaai-offline-v1";
const SPEECH = "https://offline.shikkhaai/speech/";

const available = () => typeof window !== "undefined" && "caches" in window;

async function open(): Promise<Cache | null> {
  if (!available()) return null;
  try {
    return await caches.open(CACHE);
  } catch {
    return null;
  }
}

/** The signed-in user's id is part of the key so two accounts on one browser never mix. */
let owner = "anon";
export function setOfflineOwner(userId: string | null | undefined) {
  owner = userId || "anon";
}

const keyOf = (url: string) => {
  const u = new URL(url);
  u.searchParams.set("__u", owner);
  return u.toString();
};

export async function rememberJson(url: string, payload: unknown): Promise<void> {
  const cache = await open();
  if (!cache) return;
  try {
    await cache.put(keyOf(url), new Response(JSON.stringify(payload), { headers: { "content-type": "application/json", "x-saved-at": new Date().toISOString() } }));
  } catch {
    // Quota exceeded or private mode: offline copies are best effort.
  }
}

export async function recallJson<T>(url: string): Promise<T | undefined> {
  const cache = await open();
  const hit = await cache?.match(keyOf(url)).catch(() => undefined);
  return hit ? ((await hit.json().catch(() => undefined)) as T | undefined) : undefined;
}

export async function rememberBlob(key: string, blob: Blob): Promise<void> {
  const cache = await open();
  try {
    await cache?.put(keyOf(SPEECH + encodeURIComponent(key)), new Response(blob, { headers: { "content-type": blob.type } }));
  } catch {
    // best effort
  }
}

export async function recallBlob(key: string): Promise<Blob | undefined> {
  const cache = await open();
  const hit = await cache?.match(keyOf(SPEECH + encodeURIComponent(key))).catch(() => undefined);
  return hit ? hit.blob() : undefined;
}

/** Bytes used by this site's storage (all of it, as the browser reports). */
export async function offlineBytes(): Promise<number> {
  try {
    return (await navigator.storage?.estimate?.())?.usage ?? 0;
  } catch {
    return 0;
  }
}

export async function clearOffline(): Promise<void> {
  if (!available()) return;
  try {
    await caches.delete(CACHE);
  } catch {
    // ignore
  }
}
