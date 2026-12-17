import type { ReactNode } from "react";
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  type PressableProps,
  type StyleProp,
  type TextStyle,
  type ViewStyle,
} from "react-native";

import { radius, screen, shadow, spacing } from "../theme";
import { typography } from "../typography";
import { buttonColors, type ButtonVariant } from "./buttonColors";

type ButtonSize = "default" | "compact";

export type ButtonProps = Omit<PressableProps, "style" | "children"> & {
  title: string;
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
};

export function Button({
  accessibilityLabel,
  disabled,
  leftIcon,
  loading = false,
  rightIcon,
  size = "default",
  style,
  textStyle,
  title,
  variant = "primary",
  ...pressableProps
}: ButtonProps) {
  const isDisabled = disabled || loading;
  const palette = buttonColors(variant, isDisabled);
  const labelStyle = { color: palette.color };

  return (
    <Pressable
      accessibilityLabel={accessibilityLabel ?? title}
      accessibilityRole="button"
      accessibilityState={{ busy: loading, disabled: isDisabled }}
      disabled={isDisabled}
      hitSlop={size === "compact" ? spacing.xxs : undefined}
      style={({ pressed }) => [
        styles.base,
        size === "compact" ? styles.compact : styles.default,
        {
          backgroundColor: palette.backgroundColor,
          ...(palette.borderColor ? { borderColor: palette.borderColor, borderWidth: 1 } : null),
        },
        palette.raised ? shadow.card : null,
        pressed && !isDisabled ? styles.pressed : null,
        style,
      ]}
      {...pressableProps}
    >
      {loading ? (
        <ActivityIndicator color={labelStyle.color} />
      ) : (
        <>
          {leftIcon}
          <Text style={[styles.label, labelStyle, textStyle]} numberOfLines={1}>
            {title}
          </Text>
          {rightIcon}
        </>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    alignItems: "center",
    borderRadius: radius.button,
    flexDirection: "row",
    gap: spacing.sm,
    justifyContent: "center",
    minHeight: screen.minTapTarget,
    paddingHorizontal: spacing.xl,
  },
  compact: {
    height: 48,
  },
  default: {
    height: 60,
  },
  label: {
    ...typography.button,
    flexShrink: 1,
    textAlign: "center",
  },
  pressed: {
    opacity: 0.82,
  },
});
