/**
 * Counts the sheets that run in their own Modal (a controlled `ConfirmSheet`, a screen's
 * own Modal). While any is open the shared host waits: iOS cannot present a second Modal
 * from the root while one is up, and a notice it failed to show would block the queue.
 * Plain TypeScript so it can be tested without React Native.
 */
export type SheetGate = {
  /** Marks one sheet open; call the returned function once it closes (extra calls are ignored). */
  hold: () => () => void;
  isClear: () => boolean;
  subscribe: (listener: (clear: boolean) => void) => () => void;
};

export function createSheetGate(): SheetGate {
  let open = 0;
  const listeners = new Set<(clear: boolean) => void>();
  const emit = () => listeners.forEach((listener) => listener(open === 0));

  return {
    hold() {
      open += 1;
      if (open === 1) emit();
      let released = false;
      return () => {
        if (released) return;
        released = true;
        open -= 1;
        if (open === 0) emit();
      };
    },
    isClear: () => open === 0,
    subscribe(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
  };
}
