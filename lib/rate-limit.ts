type MemoryEntry = { count: number; resetAt: number };
const memoryAttempts = new Map<string, MemoryEntry>();
const WINDOW_SECONDS = 60;
const MAX_ATTEMPTS = 4;

function memoryRateLimit(key: string): boolean {
  const now = Date.now();
  const current = memoryAttempts.get(key);
  if (!current || current.resetAt <= now) {
    memoryAttempts.set(key, { count: 1, resetAt: now + WINDOW_SECONDS * 1000 });
    return false;
  }
  current.count += 1;
  if (memoryAttempts.size > 512) {
    for (const [storedKey, entry] of memoryAttempts) {
      if (entry.resetAt <= now) memoryAttempts.delete(storedKey);
    }
  }
  return current.count > MAX_ATTEMPTS;
}

export async function isRateLimited(key: string): Promise<boolean> {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) return memoryRateLimit(key);
  try {
    const response = await fetch(`${url}/eval`, {
      method: "POST",
      headers: { authorization: `Bearer ${token}`, "content-type": "application/json" },
      body: JSON.stringify([
        "local n=redis.call('INCR',KEYS[1]); if n==1 then redis.call('EXPIRE',KEYS[1],ARGV[1]) end; return n",
        1,
        `contact:${key}`,
        WINDOW_SECONDS,
      ]),
      signal: AbortSignal.timeout(2_500),
      cache: "no-store",
    });
    if (!response.ok) throw new Error(`rate-limit ${response.status}`);
    const payload = (await response.json()) as { result?: number };
    if (typeof payload.result !== "number") throw new Error("invalid rate-limit response");
    return payload.result > MAX_ATTEMPTS;
  } catch (error) {
    console.error("Distributed rate limit unavailable:", error);
    return memoryRateLimit(key);
  }
}
