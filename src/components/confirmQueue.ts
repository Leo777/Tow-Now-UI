/**
 * The queue behind `showConfirmSheet()`: one sheet at a time, later requests wait
 * their turn (an equal one already waiting or shown is dropped), and each request settles once (a second tap on a closing sheet is ignored).
 * Plain TypeScript so it can be tested without React Native.
 */

/** primary: the one safe step forward (yellow); danger: cannot be undone; default: a plain choice. */
export type ConfirmTone = "primary" | "danger" | "default";

export type ConfirmAction = {
  label: string;
  tone?: ConfirmTone;
  onPress?: () => void;
  testID?: string;
};

export type ConfirmRequest = {
  title: string;
  body?: string;
  /** Shown top to bottom, above the way back. May be empty for a notice. */
  actions: ConfirmAction[];
  /** The way back: always the last button; the back key and a tap on the dim area do the same. */
  cancelLabel: string;
  onCancel?: () => void;
  testID?: string;
};

export type ConfirmQueue = {
  show: (request: ConfirmRequest) => void;
  current: () => ConfirmRequest | null;
  /** Closes `request` if it is the one shown and runs `action` (or the way back); false if it was already settled. */
  settle: (request: ConfirmRequest, action?: ConfirmAction) => boolean;
  subscribe: (listener: (current: ConfirmRequest | null) => void) => () => void;
};

function sameRequest(a: ConfirmRequest, b: ConfirmRequest) {
  return (
    a.title === b.title &&
    a.body === b.body &&
    a.cancelLabel === b.cancelLabel &&
    a.actions.map((action) => action.label).join("\n") ===
      b.actions.map((action) => action.label).join("\n")
  );
}

export function createConfirmQueue(): ConfirmQueue {
  let queue: ConfirmRequest[] = [];
  const listeners = new Set<(current: ConfirmRequest | null) => void>();
  const emit = () => {
    const current = queue[0] ?? null;
    listeners.forEach((listener) => listener(current));
  };

  return {
    show(request) {
      // A double tap, or an effect that runs twice, must not stack the same sheet.
      if (queue.some((queued) => sameRequest(queued, request))) return;
      queue = [...queue, request];
      if (queue.length === 1) emit();
    },
    current: () => queue[0] ?? null,
    settle(request, action) {
      if (queue[0] !== request) return false;
      queue = queue.slice(1);
      emit();
      if (action) action.onPress?.();
      else request.onCancel?.();
      return true;
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
  };
}
