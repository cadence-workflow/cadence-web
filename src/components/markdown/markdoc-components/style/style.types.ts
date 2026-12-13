import { type ReactNode } from 'react';

import { type STYLE_HUE_TOKENS } from './style.constants';

export type StyleHue = keyof typeof STYLE_HUE_TOKENS;

export type StyleProps = {
  color?: string;
  bg?: string;
  isBlock?: boolean;
  children?: ReactNode;
};

export type StyledTextProps = {
  $color?: StyleHue;
  $bg?: StyleHue;
};
