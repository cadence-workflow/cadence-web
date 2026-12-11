// Each hue maps to the text and background tokens Base Web uses for its
// subtle Tag. Base Web leaves most of them out of its Theme type, so
// style.constants.test.ts checks that they exist and that every combination
// meets WCAG AA contrast.
export const STYLE_HUE_TOKENS = {
  gray: {
    color: 'tagGrayContentSecondary',
    bg: 'tagGrayBackgroundSecondary',
  },
  red: {
    color: 'tagRedContentSecondary',
    bg: 'tagRedBackgroundSecondary',
  },
  orange: {
    color: 'tagOrangeContentSecondary',
    bg: 'tagOrangeBackgroundSecondary',
  },
  yellow: {
    color: 'tagYellowContentSecondary',
    bg: 'tagYellowBackgroundSecondary',
  },
  green: {
    color: 'tagGreenContentSecondary',
    bg: 'tagGreenBackgroundSecondary',
  },
  blue: {
    color: 'tagBlueContentSecondary',
    bg: 'tagBlueBackgroundSecondary',
  },
  purple: {
    color: 'tagPurpleContentSecondary',
    bg: 'tagPurpleBackgroundSecondary',
  },
  magenta: {
    color: 'tagMagentaContentSecondary',
    bg: 'tagMagentaBackgroundSecondary',
  },
  teal: {
    color: 'tagTealContentSecondary',
    bg: 'tagTealBackgroundSecondary',
  },
  lime: {
    color: 'tagLimeContentSecondary',
    bg: 'tagLimeBackgroundSecondary',
  },
} as const;

export const STYLE_HUES = Object.keys(STYLE_HUE_TOKENS);
