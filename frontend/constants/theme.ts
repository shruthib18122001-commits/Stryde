/**
 * Below are the colors that are used in the app. The colors are defined in the light and dark mode.
 * There are many other ways to style your app. For example, [Nativewind](https://www.nativewind.dev/), [Tamagui](https://tamagui.dev/), [unistyles](https://reactnativeunistyles.vercel.app), etc.
 */

import { Platform } from 'react-native';

const tintColorLight = '#0a7ea4';
const tintColorDark = '#fff';

export const Colors = {
  default: {
    text: '#544641',
    background: '#FDFBF7',
    primary: '#7574B3',
    primaryText: '#FFFFFF',
    secondary: '#FFFFFF',
    secondaryText: '#7574B3',
    border: '#EAE1D5',
    icon: '#8A7F79',
    tabIconDefault: '#8A7F79',
    tabIconSelected: '#7574B3',
    error: '#E86666',
    palette: ['#7574B3', '#87B07E', '#ECA160', '#6EA6AD', '#D27676', '#D4A373'],
  },
  female: {
    text: '#3A4F3F', // Deep forest green text
    background: '#F4FAF5', // Very light mint/white background
    primary: '#7BAE8A', // Sage green primary
    primaryText: '#FFFFFF',
    secondary: '#FFFFFF', // Clean white cards
    secondaryText: '#7BAE8A',
    border: '#C8DFCe', // Soft sage-tinted border
    icon: '#9AB8A0', // Muted sage for subtitles
    tabIconDefault: '#B5CDB9',
    tabIconSelected: '#7BAE8A',
    error: '#E07A7A',
    palette: ['#7BAE8A', '#A8C5A0', '#6FA89C', '#D4A373', '#C9908A', '#7574B3'], // Sage greens + earthy accents
  },
  male: {
    text: '#1A2E3B', // Deep navy text for contrast on white
    background: '#F5F9FC', // Clean bright white with a very slight blue tint
    primary: '#438EA3', // Sleek teal/blue — stays the same
    primaryText: '#FFFFFF',
    secondary: '#FFFFFF', // Pure white cards
    secondaryText: '#438EA3',
    border: '#D6E8EE', // Soft blue-tinted border
    icon: '#7AAABB', // Mid teal for subtitles and icons
    tabIconDefault: '#A0BCC5',
    tabIconSelected: '#438EA3',
    error: '#EF6868',
    palette: ['#438EA3', '#68A484', '#6682B1', '#C6A974', '#9973A8', '#6A92A6'],
  },
};

export const Fonts = Platform.select({
  ios: {
    /** iOS `UIFontDescriptorSystemDesignDefault` */
    sans: 'system-ui',
    /** iOS `UIFontDescriptorSystemDesignSerif` */
    serif: 'ui-serif',
    /** iOS `UIFontDescriptorSystemDesignRounded` */
    rounded: 'ui-rounded',
    /** iOS `UIFontDescriptorSystemDesignMonospaced` */
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
    serif: "Georgia, 'Times New Roman', serif",
    rounded: "'SF Pro Rounded', 'Hiragino Maru Gothic ProN', Meiryo, 'MS PGothic', sans-serif",
    mono: "SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace",
  },
});
