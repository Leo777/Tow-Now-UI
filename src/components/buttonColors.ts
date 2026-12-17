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
 * One rule for switched-off buttons in both apps (TOW-260): never fade them. Filled
 * buttons (yellow, red) turn grey with dark grey text; white ones get a light grey fill
 * and muted text; transparent ones get muted text. Every label stays at 4.5:1 or more.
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
      return {
        backgroundColor: disabled ? colors.surface.muted : colors.surface.base,
        borderColor: colors.border.default,
        color: disabled ? colors.text.muted : colors.text.primary,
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
