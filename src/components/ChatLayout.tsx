import { useEffect, useRef, useState } from "react";
import {
  Image,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  type ImageSourcePropType,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { colors, radius, spacing } from "../theme";
import { typography } from "../typography";

import { initialsOf } from "./Avatar";
import { BackArrowIcon } from "./BackArrowIcon";
import { buttonColors } from "./buttonColors";
import { createRepeatGuard } from "./chatGuard";
import { chatKeyboardLift } from "./chatKeyboard";
import { IconButton } from "./IconButton";
import { PhoneIcon, SendIcon } from "./icons";

export type ChatLayoutMessage = {
  id: string;
  text: string;
  /** Sent by the person holding the phone: right side, yellow. */
  mine: boolean;
  /** Clock time under the bubble, already formatted. */
  time: string;
  /** Only for my own messages that are not saved yet. */
  status?: "sending" | "failed";
  testID?: string;
};

export type ChatComposer = {
  value: string;
  onChangeText: (text: string) => void;
  /**
   * Called with the trimmed text and where it came from: the field (`typed`, the app clears
   * the field) or a quick reply. A repeat with the same text inside a second is dropped.
   */
  onSend: (text: string, source: "typed" | "reply") => void;
  placeholder: string;
  sendLabel: string;
  maxLength?: number;
  /** Ready-made texts for this role; a tap sends one at once. */
  quickReplies: string[];
};

export type ChatLayoutProps = {
  title: string;
  subtitle?: string;
  /** A photo when there is one, else `initials` (default: the name's first two words). */
  avatar: { name: string; image?: ImageSourcePropType; initials?: string };
  backLabel: string;
  onBack: () => void;
  /** Left out when there is no number to call. */
  call?: { label: string; onPress: () => void } | null;
  privacyNote: string;
  emptyText: string;
  messages: ChatLayoutMessage[];
  /** Read out before each message ("Ty: …", "Kierowca: …"), so a screen reader says who wrote it. */
  authorLabels: { mine: string; theirs: string };
  /** A line above the messages, e.g. that loading failed. */
  notice?: string | null;
  /** Shown under a failed message while the chat can send; tapping it calls `onRetry` with its id. */
  retryLabel: string;
  /** Shown under a failed message once the chat is read-only ("Nie wysłano."): it still must not look sent. */
  failedLabel: string;
  onRetry: (id: string) => void;
  /** `null` = read-only (the tow ended): `readOnlyText` replaces the field. */
  composer: ChatComposer | null;
  readOnlyText?: string;
};

/** Keyboard height while it is up (iOS: only whether it is up). */
function useKeyboardHeight() {
  // A chat opened while the keyboard is up starts above it.
  const [height, setHeight] = useState(() => (Keyboard.isVisible() ? (Keyboard.metrics()?.height ?? 1) : 0));
  useEffect(() => {
    const ios = Platform.OS === "ios";
    const show = Keyboard.addListener(ios ? "keyboardWillShow" : "keyboardDidShow", (event) =>
      setHeight(Math.max(event.endCoordinates.height, 1)),
    );
    const hide = Keyboard.addListener(ios ? "keyboardWillHide" : "keyboardDidHide", () => setHeight(0));
    return () => {
      show.remove();
      hide.remove();
    };
  }, []);
  return height;
}

/**
 * The one chat screen of both apps (TOW-261, option B): header with photo and call
 * button, privacy line, messages, quick replies and a field with the send button inside.
 * It keeps the field above the keyboard itself; the app gives it the texts and messages.
 */
export function ChatLayout({
  authorLabels,
  avatar,
  backLabel,
  call,
  composer,
  emptyText,
  messages,
  notice,
  onBack,
  onRetry,
  privacyNote,
  readOnlyText,
  retryLabel,
  failedLabel,
  subtitle,
  title,
}: ChatLayoutProps) {
  const insets = useSafeAreaInsets();
  const scroll = useRef<ScrollView>(null);
  const guard = useRef(createRepeatGuard()).current;
  const keyboardHeight = useKeyboardHeight();
  // With the keyboard up the home indicator is covered, so its gap goes.
  const bottomPadding = keyboardHeight > 0 ? spacing.sm : Math.max(insets.bottom, spacing.md);
  const lift = chatKeyboardLift(Platform.OS, keyboardHeight, insets.bottom);

  function send(text: string, source: "typed" | "reply") {
    const body = text.trim();
    if (!composer || !body || !guard(`${source}:${body}`, Date.now())) {
      return;
    }
    composer.onSend(body, source);
  }

  function retry(id: string) {
    // A double tap on "tap to retry" resends once; a read-only chat sends nothing.
    if (composer && guard(`retry:${id}`, Date.now())) {
      onRetry(id);
    }
  }

  const draft = composer?.value.trim() ?? "";
  const sendLook = buttonColors("primary", !draft);

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      style={[styles.screen, { paddingBottom: lift }]}
    >
      <View style={[styles.header, { paddingTop: insets.top + spacing.sm }]}>
        <IconButton accessibilityLabel={backLabel} icon={<BackArrowIcon />} onPress={onBack} size="nav" />
        {avatar.image ? (
          <Image
            accessibilityElementsHidden
            importantForAccessibility="no"
            source={avatar.image}
            style={styles.avatar}
            testID="chat-avatar-photo"
          />
        ) : (
          <View
            accessibilityElementsHidden
            importantForAccessibility="no-hide-descendants"
            style={[styles.avatar, styles.avatarInitials]}
            testID="chat-avatar-initials"
          >
            <Text style={styles.avatarText}>{avatar.initials ?? initialsOf(avatar.name)}</Text>
          </View>
        )}
        <View style={styles.headerText}>
          <Text accessibilityRole="header" numberOfLines={1} style={styles.title}>
            {title}
          </Text>
          {subtitle ? (
            <Text numberOfLines={2} style={styles.subtitle}>
              {subtitle}
            </Text>
          ) : null}
        </View>
        {call ? (
          <Pressable
            accessibilityLabel={call.label}
            accessibilityRole="button"
            hitSlop={spacing.xxs}
            onPress={call.onPress}
            style={({ pressed }) => [styles.callButton, pressed ? styles.pressed : null]}
            testID="chat-call"
          >
            <PhoneIcon />
          </Pressable>
        ) : null}
      </View>

      <Text style={styles.privacy}>{privacyNote}</Text>
      {notice ? (
        <Text accessibilityRole="alert" style={styles.notice}>
          {notice}
        </Text>
      ) : null}

      <ScrollView
        contentContainerStyle={styles.list}
        keyboardDismissMode="interactive"
        keyboardShouldPersistTaps="handled"
        onContentSizeChange={() => scroll.current?.scrollToEnd({ animated: true })}
        ref={scroll}
        style={styles.listBox}
      >
        {messages.length === 0 ? (
          <View style={styles.empty} testID="chat-empty">
            <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={styles.emptyArt}>
              <View style={[styles.emptyBubble, styles.emptyBubbleBack]} />
              <View style={[styles.emptyBubble, styles.emptyBubbleFront]} />
            </View>
            <Text style={styles.emptyText}>{emptyText}</Text>
          </View>
        ) : (
          messages.map((message) => (
            <MessageRow
              author={message.mine ? authorLabels.mine : authorLabels.theirs}
              key={message.id}
              message={message}
              onRetry={composer ? retry : null}
              failedLabel={failedLabel}
              retryLabel={retryLabel}
            />
          ))
        )}
      </ScrollView>

      {composer ? (
        <View style={{ paddingBottom: bottomPadding }}>
          {composer.quickReplies.length > 0 ? (
            <ScrollView
              contentContainerStyle={styles.chips}
              horizontal
              keyboardShouldPersistTaps="handled"
              showsHorizontalScrollIndicator={false}
              style={styles.chipsBox}
            >
              {composer.quickReplies.map((reply) => (
                <Pressable
                  accessibilityRole="button"
                  key={reply}
                  onPress={() => send(reply, "reply")}
                  style={({ pressed }) => [styles.chip, pressed ? styles.chipPressed : null]}
                >
                  <Text style={styles.chipText}>{reply}</Text>
                </Pressable>
              ))}
            </ScrollView>
          ) : null}
          <View style={styles.field}>
            <TextInput
              accessibilityLabel={composer.placeholder}
              maxLength={composer.maxLength}
              multiline
              onChangeText={composer.onChangeText}
              placeholder={composer.placeholder}
              placeholderTextColor={colors.text.placeholder}
              style={styles.input}
              value={composer.value}
            />
            <Pressable
              accessibilityLabel={composer.sendLabel}
              accessibilityRole="button"
              accessibilityState={{ disabled: !draft }}
              disabled={!draft}
              hitSlop={spacing.xxs}
              onPress={() => send(composer.value, "typed")}
              style={({ pressed }) => [
                styles.send,
                { backgroundColor: sendLook.backgroundColor },
                pressed && draft ? { backgroundColor: colors.brand.primaryPressed } : null,
              ]}
              testID="chat-send"
            >
              <SendIcon color={sendLook.color} />
            </Pressable>
          </View>
        </View>
      ) : (
        <Text style={[styles.readOnly, { paddingBottom: bottomPadding }]}>{readOnlyText}</Text>
      )}
    </KeyboardAvoidingView>
  );
}

function MessageRow({
  author,
  message,
  onRetry,
  retryLabel,
  failedLabel,
}: {
  author: string;
  message: ChatLayoutMessage;
  /** `null` once the chat is read-only: a failed message can no longer be sent. */
  onRetry: ((id: string) => void) | null;
  retryLabel: string;
  failedLabel: string;
}) {
  const { mine, status } = message;
  const failed = status === "failed";
  return (
    <View style={[styles.row, mine ? styles.rowMine : null]} testID={message.testID}>
      {/* One stop for a screen reader: who wrote it, the text and the time. */}
      <View
        accessibilityLabel={`${author}: ${message.text}, ${failed ? failedLabel : message.time}`}
        accessible
        style={[styles.row, mine ? styles.rowMine : null]}
      >
        <View
          style={[
            styles.bubble,
            mine ? styles.bubbleMine : styles.bubbleTheirs,
            status === "sending" ? styles.sending : null,
          ]}
        >
          <Text style={styles.bubbleText}>{message.text}</Text>
        </View>
        {failed ? null : <Text style={styles.time}>{message.time}</Text>}
      </View>
      {/* Outside the group above, so a screen reader can still reach it. */}
      {failed && onRetry ? (
        <Pressable accessibilityRole="button" hitSlop={spacing.sm} onPress={() => onRetry(message.id)}>
          <Text style={styles.failed}>{retryLabel}</Text>
        </Pressable>
      ) : null}
      {failed && !onRetry ? (
        // Read-only: nothing can be sent any more, but the message still says it was not.
        <Text importantForAccessibility="no" accessibilityElementsHidden style={styles.failed}>
          {failedLabel}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  avatar: {
    borderRadius: radius.pill,
    height: 40,
    width: 40,
  },
  avatarInitials: {
    alignItems: "center",
    backgroundColor: colors.brand.primarySoft,
    justifyContent: "center",
  },
  avatarText: {
    ...typography.bodyStrong,
    color: colors.text.primary,
  },
  bubble: {
    borderRadius: radius.xl,
    maxWidth: "80%",
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  bubbleMine: {
    backgroundColor: colors.brand.primary,
  },
  bubbleText: {
    ...typography.body,
    // Dark on yellow too: white on the brand yellow is 1.8:1.
    color: colors.text.primary,
  },
  bubbleTheirs: {
    backgroundColor: colors.surface.muted,
  },
  callButton: {
    alignItems: "center",
    backgroundColor: colors.surface.muted,
    borderRadius: radius.pill,
    height: 44,
    justifyContent: "center",
    width: 44,
  },
  chip: {
    borderColor: colors.border.default,
    borderRadius: radius.pill,
    borderWidth: 1,
    height: 36,
    justifyContent: "center",
    paddingHorizontal: 14,
  },
  chipPressed: {
    backgroundColor: colors.surface.muted,
  },
  chipText: {
    ...typography.body,
    color: colors.text.primary,
  },
  chips: {
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
  },
  chipsBox: {
    flexGrow: 0,
  },
  empty: {
    alignItems: "center",
    paddingHorizontal: spacing.xxl,
    paddingTop: spacing.huge,
  },
  emptyArt: {
    height: 88,
    width: 132,
  },
  emptyBubble: {
    borderRadius: 31,
    height: 62,
    position: "absolute",
    width: 96,
  },
  emptyBubbleBack: {
    backgroundColor: colors.surface.disabled,
    left: 0,
    top: 0,
  },
  emptyBubbleFront: {
    backgroundColor: colors.brand.primarySoft,
    borderColor: colors.surface.base,
    borderWidth: 2,
    left: 36,
    top: 26,
  },
  emptyText: {
    ...typography.body,
    color: colors.text.muted,
    marginTop: spacing.md,
    textAlign: "center",
  },
  failed: {
    ...typography.bodySmall,
    color: colors.feedback.dangerText,
    marginTop: spacing.xxs,
  },
  field: {
    alignItems: "flex-end",
    borderColor: colors.border.default,
    borderRadius: 24,
    borderWidth: 1,
    flexDirection: "row",
    gap: spacing.sm,
    marginHorizontal: spacing.lg,
    marginTop: spacing.sm,
    minHeight: 48,
    padding: spacing.xxs,
    paddingLeft: spacing.lg,
  },
  header: {
    alignItems: "center",
    backgroundColor: colors.surface.base,
    borderBottomColor: colors.border.default,
    borderBottomWidth: StyleSheet.hairlineWidth,
    flexDirection: "row",
    gap: 10,
    paddingBottom: spacing.md,
    paddingHorizontal: spacing.lg,
  },
  headerText: {
    flex: 1,
    minWidth: 0,
  },
  input: {
    ...typography.body,
    color: colors.text.primary,
    flex: 1,
    maxHeight: 112,
    minHeight: 40,
    paddingBottom: 9,
    paddingTop: 9,
  },
  list: {
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.lg,
  },
  listBox: {
    flex: 1,
  },
  notice: {
    ...typography.bodySmall,
    color: colors.feedback.dangerText,
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.sm,
    textAlign: "center",
  },
  pressed: {
    opacity: 0.78,
  },
  privacy: {
    ...typography.bodySmall,
    color: colors.text.muted,
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.md,
    textAlign: "center",
  },
  title: {
    ...typography.heading3,
    color: colors.text.primary,
  },
  readOnly: {
    ...typography.bodySmall,
    color: colors.text.muted,
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.md,
    textAlign: "center",
  },
  row: {
    alignItems: "flex-start",
  },
  rowMine: {
    alignItems: "flex-end",
  },
  screen: {
    backgroundColor: colors.surface.base,
    flex: 1,
  },
  send: {
    alignItems: "center",
    borderRadius: radius.pill,
    height: 40,
    justifyContent: "center",
    width: 40,
  },
  sending: {
    opacity: 0.6,
  },
  subtitle: {
    ...typography.bodySmall,
    color: colors.text.muted,
  },
  time: {
    ...typography.caption,
    color: colors.text.muted,
    marginTop: spacing.xxs,
  },
});
