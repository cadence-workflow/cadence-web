import { createTheme } from 'baseui';

import themeLight from '@/config/theme/theme-light.config';

import { STYLE_HUE_TOKENS, STYLE_HUES } from '../style.constants';

// WCAG 2.2 success criterion 1.4.3 (AA) for normal-size text.
const MIN_TEXT_CONTRAST = 4.5;

const { colors } = createTheme(themeLight);

describe('STYLE_HUE_TOKENS', () => {
  it('defines every hue token in the theme', () => {
    const missing = Object.values(STYLE_HUE_TOKENS)
      .flatMap(({ color, bg }) => [color, bg])
      .filter((token) => !/^#[0-9a-f]{6}$/i.test(colors[token] ?? ''));

    expect(missing).toEqual([]);
  });

  it('keeps every text and background combination readable', () => {
    const textColors = [
      ...Object.values(STYLE_HUE_TOKENS).map(({ color }) => colors[color]),
      colors.contentPrimary,
    ];
    const backgroundColors = [
      ...Object.values(STYLE_HUE_TOKENS).map(({ bg }) => colors[bg]),
      colors.backgroundPrimary,
    ];

    const unreadable = textColors.flatMap((text) =>
      backgroundColors
        .map((background) => ({
          text,
          background,
          ratio: getContrastRatio(text, background),
        }))
        .filter(({ ratio }) => ratio < MIN_TEXT_CONTRAST)
    );

    expect(unreadable).toEqual([]);
  });

  it('offers the ten Base Web hues', () => {
    expect(STYLE_HUES).toEqual([
      'gray',
      'red',
      'orange',
      'yellow',
      'green',
      'blue',
      'purple',
      'magenta',
      'teal',
      'lime',
    ]);
  });
});

function getContrastRatio(first: string, second: string): number {
  const [lighter, darker] = [getLuminance(first), getLuminance(second)].sort(
    (a, b) => b - a
  );
  return (lighter + 0.05) / (darker + 0.05);
}

// Relative luminance as defined by WCAG 2.2.
function getLuminance(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((start) => {
    const channel = parseInt(hex.slice(start, start + 2), 16) / 255;
    return channel <= 0.04045
      ? channel / 12.92
      : ((channel + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
