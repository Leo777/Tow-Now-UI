import { useRef, type ReactNode } from "react";
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  type StyleProp,
  type TextInputProps,
  type ViewStyle,
  View,
} from "react-native";

import { colors, radius, shadow, spacing } from "../theme";
import { fontFamily, typography } from "../typography";

type TextFieldVariant = "field" | "search";

export type TextFieldProps = TextInputProps & {
  label?: string;
  error?: string;
  helperText?: string;
  leftIcon?: ReactNode;
  /**
   * Fixed text in front of the typed value, on the input's line (e.g. "+48").
   * It is not part of `value`; screen readers hear it after the label.
   */
  prefix?: string;
  rightIcon?: ReactNode;
  variant?: TextFieldVariant;
  containerStyle?: StyleProp<ViewStyle>;
};

export function TextField({
  containerStyle,
  editable = true,
  error,
  helperText,
  label,
  leftIcon,
  prefix,
  rightIcon,
  style,
  variant = "field",
  ...inputProps
}: TextFieldProps) {
  const supportingText = error ?? helperText;
  const inputRef = useRef<TextInput>(null);
  const {
    accessibilityHint,
    accessibilityLabel,
    placeholder,
    ...restInputProps
  } = inputProps;
  const fieldName =
    accessibilityLabel ??
    label ??
    (typeof placeholder === "string" ? placeholder : undefined);
  const defaultAccessibilityLabel =
    prefix && fieldName ? `${fieldName}, ${prefix}` : fieldName;

  return (
    <View style={containerStyle}>
      <View
        style={[
          styles.container,
          variant === "search" ? styles.searchContainer : styles.fieldContainer,
          !editable ? styles.disabled : null,
          error ? styles.errorBorder : null,
        ]}
      >
        {leftIcon ? <View style={styles.icon}>{leftIcon}</View> : null}
        <View style={styles.textColumn}>
          {label ? <Text style={styles.label}>{label}</Text> : null}
          <View style={styles.inputRow}>
            {prefix ? (
              // A tap on the prefix focuses the field, as if it were part of the input.
              <Pressable
                accessibilityElementsHidden
                accessible={false}
                importantForAccessibility="no-hide-descendants"
                onPress={() => inputRef.current?.focus()}
                style={styles.prefix}
                testID="text-field-prefix"
              >
                <Text style={styles.prefixText}>{prefix}</Text>
                <View style={styles.prefixDivider} />
              </Pressable>
            ) : null}
            <TextInput
              accessibilityHint={accessibilityHint ?? supportingText}
              accessibilityLabel={defaultAccessibilityLabel}
              editable={editable}
              placeholderTextColor={colors.text.placeholder}
              style={[
                styles.input,
                variant === "search" ? styles.searchInput : null,
                style,
              ]}
              placeholder={placeholder}
              ref={inputRef}
              {...restInputProps}
            />
          </View>
        </View>
        {rightIcon ? <View style={styles.icon}>{rightIcon}</View> : null}
      </View>
      {supportingText ? (
        <Text style={[styles.supportingText, error ? styles.errorText : null]}>
          {supportingText}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    flexDirection: "row",
    gap: spacing.sm,
  },
  disabled: {
    opacity: 1,
  },
  errorBorder: {
    borderColor: colors.feedback.danger,
  },
  errorText: {
    color: colors.feedback.danger,
  },
  fieldContainer: {
    backgroundColor: colors.surface.base,
    borderColor: colors.border.default,
    borderRadius: radius.md,
    borderWidth: 1,
    minHeight: 56,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
  },
  icon: {
    alignItems: "center",
    justifyContent: "center",
  },
  input: {
    ...typography.body,
    color: colors.text.primary,
    // In a row with the optional prefix: the input takes the rest of it.
    flex: 1,
    minHeight: 24,
    minWidth: 0,
    padding: 0,
  },
  inputRow: {
    alignItems: "center",
    flexDirection: "row",
  },
  label: {
    ...typography.caption,
    color: colors.text.muted,
  },
  prefix: {
    alignItems: "center",
    flexDirection: "row",
    gap: spacing.sm,
    marginRight: spacing.sm,
  },
  prefixDivider: {
    alignSelf: "stretch",
    backgroundColor: colors.border.default,
    marginVertical: spacing.xxs,
    width: 1,
  },
  prefixText: {
    ...typography.body,
    color: colors.text.primary,
    fontFamily: fontFamily.semiBold,
  },
  searchContainer: {
    ...shadow.card,
    backgroundColor: colors.surface.base,
    borderRadius: radius.xl,
    height: 44,
    paddingHorizontal: spacing.md,
  },
  searchInput: {
    minHeight: 20,
  },
  supportingText: {
    ...typography.caption,
    color: colors.text.muted,
    marginTop: spacing.xs,
  },
  textColumn: {
    flex: 1,
    justifyContent: "center",
  },
});
