import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  KeyboardAvoidingView,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { colors, radius, screen, shadow, spacing } from "../theme";
import { typography } from "../typography";
import { Button } from "./Button";
import {
  createConfirmQueue,
  type ConfirmAction,
  type ConfirmRequest,
  type ConfirmTone,
} from "./confirmQueue";
import { createSheetGate } from "./sheetGate";

export type { ConfirmAction, ConfirmRequest, ConfirmTone } from "./confirmQueue";

/**
 * Taps in the first moments after the sheet opens are ignored: a double tap on the
 * trigger must not land on the button that appears under the finger (e.g. "Wyloguj się").
 */
export const CONFIRM_SHEET_TAP_GUARD_MS = 350;

export type ConfirmSheetContentProps = {
  title: string;
  body?: string;
  /** Extra content between the text and the buttons, such as a reason field. */
  children?: ReactNode;
  actions: ConfirmAction[];
  cancelLabel: string;
  /** The way back: the last button, the back key and a tap on the dim area. */
  onCancel: () => void;
  /** Runs one action; the sheet does not close itself, the caller does. */
  onAction: (action: ConfirmAction) => void;
  /** Disables every button, e.g. while the chosen action is in flight. */
  busy?: boolean;
  testID?: string;
};

/**
 * The one confirmation and notice style for both apps (TOW-259): a bottom sheet with a
 * title, optional body, actions top to bottom, and the way back as the last, muted button.
 * Render it inside your own Modal, or use `ConfirmSheet` / `showConfirmSheet()`.
 */
export function ConfirmSheetContent({
  actions,
  body,
  busy = false,
  cancelLabel,
  children,
  onAction,
  onCancel,
  testID,
  title,
}: ConfirmSheetContentProps) {
  const insets = useSafeAreaInsets();
  const openedAt = useRef(Date.now());
  const afterOpening = (run: () => void) => () => {
    if (Date.now() - openedAt.current < CONFIRM_SHEET_TAP_GUARD_MS) return;
    run();
  };
  return (
    <KeyboardAvoidingView
      // Android too: with edge-to-edge a Modal window is not resized for the keyboard.
      behavior="padding"
      style={styles.overlay}
      testID={testID}
    >
      <Pressable
        // Screen readers use the last button or the back gesture; the dim area would be a
        // second, full-screen "way back" in the focus order.
        accessible={false}
        importantForAccessibility="no-hide-descendants"
        disabled={busy}
        onPress={afterOpening(onCancel)}
        style={StyleSheet.absoluteFill}
      />
      <View
        accessibilityViewIsModal
        style={[styles.sheet, { paddingBottom: insets.bottom + spacing.xxl }]}
      >
        <View style={styles.handle} />
        <Text accessibilityRole="header" style={styles.title}>
          {title}
        </Text>
        {body ? <Text style={styles.body}>{body}</Text> : null}
        {children}
        <View style={styles.actions}>
          {actions.map((action) => (
            <Button
              disabled={busy}
              key={action.label}
              onPress={afterOpening(() => onAction(action))}
              size="compact"
              style={toneStyles[action.tone ?? "default"]}
              testID={action.testID}
              textStyle={toneTextStyles[action.tone ?? "default"]}
              title={action.label}
              variant={action.tone === "primary" ? "primary" : "secondary"}
            />
          ))}
          <Button
            disabled={busy}
            onPress={afterOpening(onCancel)}
            size="compact"
            style={styles.back}
            title={cancelLabel}
            variant="ghost"
          />
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

const gate = createSheetGate();
/** After the last sheet closes, wait for its dismiss animation before the host presents. */
const HOST_AFTER_SHEET_MS = 400;

/**
 * Call from any screen that shows a sheet in its own `Modal` (with `ConfirmSheetContent`):
 * while `visible`, `showConfirmSheet()` requests wait instead of opening a second Modal.
 * `ConfirmSheet` does this itself.
 */
export function useConfirmHostPause(visible: boolean) {
  useEffect(() => (visible ? gate.hold() : undefined), [visible]);
}

export type ConfirmSheetProps = Omit<ConfirmSheetContentProps, "onAction"> & {
  visible: boolean;
};

/**
 * A controlled sheet. Each action's `onPress` must close it (set `visible` to false);
 * per opening only the first tap counts, so a double tap cannot run an action twice.
 */
export function ConfirmSheet({ visible, onCancel, ...content }: ConfirmSheetProps) {
  const settled = useRef(false);
  useConfirmHostPause(visible);
  useEffect(() => {
    if (visible) settled.current = false;
  }, [visible]);

  function once(run: () => void) {
    if (settled.current) return;
    settled.current = true;
    run();
  }

  return (
    <Modal
      animationType="fade"
      onRequestClose={() => once(onCancel)}
      statusBarTranslucent
      transparent
      visible={visible}
    >
      <ConfirmSheetContent
        {...content}
        onAction={(action) => once(() => action.onPress?.())}
        onCancel={() => once(onCancel)}
      />
    </Modal>
  );
}

const queue = createConfirmQueue();

/**
 * Drop-in for `Alert.alert`, callable from anywhere (effects, providers). Needs one
 * `<ConfirmSheetHost />` mounted near the app root. Requests are shown one at a time.
 */
export function showConfirmSheet(request: ConfirmRequest) {
  queue.show(request);
}

/** Shows the requests from `showConfirmSheet()`. Mount it once, inside the safe-area provider. */
export function ConfirmSheetHost() {
  const [current, setCurrent] = useState<ConfirmRequest | null>(queue.current);
  const [clear, setClear] = useState(gate.isClear);
  useEffect(() => {
    setCurrent(queue.current());
    return queue.subscribe(setCurrent);
  }, []);
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    // A sheet may have opened between this render and this effect.
    if (!gate.isClear()) setClear(false);
    const unsubscribe = gate.subscribe((isClear) => {
      if (timer) clearTimeout(timer);
      timer = undefined;
      if (isClear) timer = setTimeout(() => setClear(true), HOST_AFTER_SHEET_MS);
      else setClear(false);
    });
    return () => {
      unsubscribe();
      if (timer) clearTimeout(timer);
    };
  }, []);

  return (
    <Modal
      animationType="fade"
      onRequestClose={() => current && queue.settle(current)}
      statusBarTranslucent
      transparent
      visible={current !== null && clear}
    >
      {current ? (
        <ConfirmSheetContent
          actions={current.actions}
          body={current.body}
          cancelLabel={current.cancelLabel}
          onAction={(action) => queue.settle(current, action)}
          // A new request is a new opening, with its own tap guard.
          key={`${current.title}\n${current.body ?? ""}`}
          onCancel={() => queue.settle(current)}
          testID={current.testID}
          title={current.title}
        />
      ) : null}
    </Modal>
  );
}

const toneStyles = StyleSheet.create({
  danger: {
    borderColor: colors.feedback.dangerBorder,
    borderWidth: 1.5,
  },
  default: {},
  primary: {},
});

const toneTextStyles = StyleSheet.create({
  danger: { color: colors.feedback.dangerText },
  default: {},
  primary: {},
});

const styles = StyleSheet.create({
  actions: {
    gap: spacing.md,
    marginTop: spacing.xxl,
  },
  back: {
    backgroundColor: colors.surface.muted,
  },
  body: {
    ...typography.body,
    color: colors.text.muted,
    marginTop: spacing.sm,
  },
  handle: {
    alignSelf: "center",
    backgroundColor: colors.border.default,
    borderRadius: radius.pill,
    height: 5,
    marginBottom: spacing.xl,
    width: 48,
  },
  overlay: {
    backgroundColor: colors.overlay,
    flex: 1,
    justifyContent: "flex-end",
  },
  sheet: {
    ...shadow.bottomSheet,
    backgroundColor: colors.surface.base,
    borderTopLeftRadius: radius.bottomSheet,
    borderTopRightRadius: radius.bottomSheet,
    paddingHorizontal: screen.horizontalPadding,
    paddingTop: spacing.md,
  },
  title: {
    ...typography.heading2,
    color: colors.text.primary,
  },
});
