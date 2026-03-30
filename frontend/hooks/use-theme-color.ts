/**
 * Returns a themed color, using the user's gender-based palette.
 * Falls back to the 'default' palette for unauthenticated screens.
 */

import { Colors } from '@/constants/theme';
import { useAppTheme } from '@/hooks/use-app-theme';

export function useThemeColor(
  props: { light?: string; dark?: string },
  colorName: keyof typeof Colors.default
) {
  const theme = useAppTheme();

  // Support legacy 'light' props passed by older components (like ParallaxScrollView)
  const colorFromProps = props.light;

  if (colorFromProps) {
    return colorFromProps;
  } else {
    return theme[colorName];
  }
}
