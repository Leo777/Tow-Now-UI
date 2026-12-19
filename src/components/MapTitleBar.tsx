import type { ReactNode } from "react";
import {
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type ViewStyle,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { colors, radius, screen, shadow, spacing } from "../theme";
import { typography } from "../typography";

/** Least height of the title pill: the same as a `nav` IconButton beside it. */
export const MAP_TITLE_PILL_HEIGHT = 36;
/**
 * Largest text scale the title follows (Android's own maximum). Higher iOS
 * accessibility sizes would make the bar taller than the gap screens leave
 * above a dragged-up sheet (`insets.top + 60` on tow-details); at 2x the pill is
 * 22 * 2 + 8 = 52 px, so the bar ends at `insets.top + 60` at most.
 */
export const MAP_TITLE_MAX_FONT_SCALE = 2;

/** Vertical padding inside the pill. */
const PILL_PADDING_Y = spacing.xxs;

/**
 * The most the bar can reach below `insets.top`, at the largest text it
 * follows. A sheet that slides up under it must stop at least this far down.
 */
export const MAP_TITLE_BAR_MAX_EXTENT =
  spacing.sm +
  Math.max(
    MAP_TITLE_PILL_HEIGHT,
    typography.bodyStrong.lineHeight * MAP_TITLE_MAX_FONT_SCALE + 2 * PILL_PADDING_Y,
  );

export type MapTitleBarProps = {
  /** Screen title, shown in a white pill so it reads over any map. */
  title: string;
  /** The round button on the left, usually a `nav` IconButton (back or menu). */
  leading: ReactNode;
  /** Optional round button on the right; the title stays centred either way. */
  trailing?: ReactNode;
  style?: StyleProp<ViewStyle>;
};

/**
 * Top of a screen that shows a map behind its title (TOW-262): the round
 * button and the title in a white pill, so the title reads over any map.
 * Nothing else covers the map.
 */
export function MapTitleBar({ leading, style, title, trailing }: MapTitleBarProps) {
  const insets = useSafeAreaInsets();

  return (
    <View pointerEvents="box-none" style={[styles.root, style]}>
      <View
        pointerEvents="box-none"
        style={[styles.row, { paddingTop: insets.top + spacing.sm }]}
      >
        <View pointerEvents="box-none" style={styles.side}>
          {leading}
        </View>
        <View pointerEvents="box-none" style={styles.middle}>
          <View style={styles.pill} testID="map-title-pill">
            <Text
              accessibilityRole="header"
              maxFontSizeMultiplier={MAP_TITLE_MAX_FONT_SCALE}
              numberOfLines={1}
              style={styles.title}
            >
              {title}
            </Text>
          </View>
        </View>
        <View pointerEvents="box-none" style={[styles.side, styles.trailing]}>
          {trailing}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  middle: {
    alignItems: "center",
    flex: 1,
    paddingHorizontal: spacing.sm,
  },
  pill: {
    ...shadow.card,
    alignItems: "center",
    backgroundColor: colors.surface.base,
    borderRadius: radius.pill,
    justifyContent: "center",
    maxWidth: "100%",
    // At least as tall as the button; grows with large system text instead of
    // letting the title spill out of the pill onto the map.
    minHeight: MAP_TITLE_PILL_HEIGHT,
    paddingHorizontal: spacing.lg,
    paddingVertical: PILL_PADDING_Y,
  },
  root: {
    left: 0,
    position: "absolute",
    right: 0,
    top: 0,
    zIndex: 10,
  },
  row: {
    alignItems: "center",
    flexDirection: "row",
    paddingHorizontal: screen.horizontalPadding,
  },
  side: {
    alignItems: "flex-start",
    minWidth: screen.minTapTarget,
  },
  title: {
    ...typography.bodyStrong,
    color: colors.text.primary,
    fontSize: 16,
  },
  trailing: {
    alignItems: "flex-end",
  },
});
