/**
 * How far the chat rises above the Android keyboard (same rule as the driver app's
 * TOW-250 `keyboardLift`). Android draws edge to edge, so the window no longer shrinks
 * for the keyboard and the view is lifted by hand; iOS uses `KeyboardAvoidingView`.
 *
 * React Native on Android reports the keyboard height above the navigation bar, so the
 * keyboard's top edge is `keyboardHeight + bottomInset` above the screen bottom. The
 * chat drops its safe-area padding while the keyboard is up.
 */
export function chatKeyboardLift(platform: string, keyboardHeight: number, bottomInset: number): number {
  if (platform !== "android" || keyboardHeight <= 0) {
    return 0;
  }
  return keyboardHeight + bottomInset;
}
