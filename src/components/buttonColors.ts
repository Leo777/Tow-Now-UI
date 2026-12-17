import { colors } from "../theme";

export type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";

export type ButtonColors = {
  backgroundColor: string;
  borderColor?: string;
  /** Label (and spinner) colour. */
  color: string;
  /** Filled buttons that work get the card shadow; switched-off ones lie flat. */
  raised: boolean;
};

/**
 * One rule for switched-off buttons in both apps (TOW-260, TOW-278): never fade them.
 * Every button with a shape (yellow, red, white) turns the same flat grey with dark grey
 * text, so "switched off" looks the same whatever the kind; text-only (ghost) buttons
 * keep only muted text. Every label stays at 4.5:1 or more.
 * Plain TypeScript so it can be tested without React Native.
 */
export function buttonColors(variant: ButtonVariant, disabled: boolean): ButtonColors {
  switch (variant) {
    case "primary":
    case "danger":
      if (disabled) {
        return { backgroundColor: colors.surface.disabled, color: colors.text.disabled, raised: false };
      }
      return variant === "primary"
        ? { backgroundColor: colors.brand.primary, color: colors.text.primary, raised: true }
        : { backgroundColor: colors.feedback.danger, color: colors.text.inverse, raised: true };
    case "secondary":
      if (disabled) {
        // The border takes the fill's colour so the button keeps its size.
        return {
          backgroundColor: colors.surface.disabled,
          borderColor: colors.surface.disabled,
          color: colors.text.disabled,
          raised: false,
        };
      }
      return {
        backgroundColor: colors.surface.base,
        borderColor: colors.border.default,
        color: colors.text.primary,
        raised: false,
      };
    case "ghost":
      return {
        backgroundColor: "transparent",
        color: disabled ? colors.text.muted : colors.text.primary,
        raised: false,
      };
  }
}
