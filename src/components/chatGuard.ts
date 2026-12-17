/** A repeat of the same send within this window is a double tap, not a second message. */
export const CHAT_REPEAT_GUARD_MS = 1_000;

/**
 * Returns a check that lets a key through once per window: a second tap on the same
 * quick reply (or a second press of send with the same text) inside the window is
 * dropped. A different key, or the same one after the window, goes through.
 */
export function createRepeatGuard(windowMs: number = CHAT_REPEAT_GUARD_MS) {
  let lastKey: string | null = null;
  let lastAt = Number.NEGATIVE_INFINITY;

  return function allow(key: string, now: number): boolean {
    if (key === lastKey && now - lastAt < windowMs) {
      return false;
    }
    lastKey = key;
    lastAt = now;
    return true;
  };
}
