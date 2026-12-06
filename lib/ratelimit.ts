import { Redis } from "@upstash/redis";

const IP_COURSES_PER_DAY = Number(process.env.IP_COURSES_PER_DAY ?? 3);
const GLOBAL_COURSES_PER_DAY = Number(process.env.GLOBAL_COURSES_PER_DAY ?? 100);
const IP_QUIZZES_PER_DAY = Number(process.env.IP_QUIZZES_PER_DAY ?? 15);
const GLOBAL_QUIZZES_PER_DAY = Number(process.env.GLOBAL_QUIZZES_PER_DAY ?? 400);

let redis: Redis | null | undefined;
function getRedis(): Redis | null {
  if (redis !== undefined) return redis;
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) {
    console.warn("Upstash not configured: rate limiting is disabled.");
    redis = null;
  } else {
    redis = new Redis({ url, token });
  }
  return redis;
}

const today = () => new Date().toISOString().slice(0, 10);

export type Limit = { ok: true } | { ok: false; message: string };
type Kind = "course" | "quiz";

const CAPS: Record<Kind, { ip: number; global: number }> = {
  course: { ip: IP_COURSES_PER_DAY, global: GLOBAL_COURSES_PER_DAY },
  quiz: { ip: IP_QUIZZES_PER_DAY, global: GLOBAL_QUIZZES_PER_DAY },
};

/** Reads the counters without changing them. */
export async function checkLimit(kind: Kind, ip: string): Promise<Limit> {
  const r = getRedis();
  if (!r) return { ok: true };
  try {
    const [ipCount, globalCount] = await Promise.all([
      r.get<number>(`rl:${kind}:ip:${today()}:${ip}`),
      r.get<number>(`rl:${kind}:global:${today()}`),
    ]);
    if ((globalCount ?? 0) >= CAPS[kind].global) {
      return {
        ok: false,
        message: "IN-LEARN has hit its free daily limit. Please come back tomorrow.",
      };
    }
    if ((ipCount ?? 0) >= CAPS[kind].ip) {
      return {
        ok: false,
        message: `You have reached today's limit of ${CAPS[kind].ip} ${kind === "course" ? "courses" : "quizzes"}. Please come back tomorrow.`,
      };
    }
    return { ok: true };
  } catch (err) {
    // If the counter store is down, fail open so the site keeps working.
    console.error("Rate limit check failed", err);
    return { ok: true };
  }
}

/** Counts one use. Call only after the work succeeded, so failed runs are free. */
export async function countUse(kind: Kind, ip: string): Promise<void> {
  const r = getRedis();
  if (!r) return;
  try {
    const ipKey = `rl:${kind}:ip:${today()}:${ip}`;
    const globalKey = `rl:${kind}:global:${today()}`;
    await Promise.all([r.incr(ipKey), r.incr(globalKey)]);
    await Promise.all([r.expire(ipKey, 172800), r.expire(globalKey, 172800)]);
  } catch (err) {
    console.error("Rate limit count failed", err);
  }
}

export function getIp(req: Request): string {
  const fwd = req.headers.get("x-forwarded-for");
  return fwd?.split(",")[0]?.trim() || req.headers.get("x-real-ip") || "unknown";
}
