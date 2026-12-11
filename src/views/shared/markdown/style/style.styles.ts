import { styled as createStyled } from 'baseui';
import { type StyleObject } from 'styletron-react';

import { STYLE_HUE_TOKENS } from './style.constants';
import { type StyledTextProps } from './style.types';

export const styled = {
  Text: createStyled<'span', StyledTextProps>(
    'span',
    ({ $theme, $color, $bg }): StyleObject => ({
      ...($color && { color: $theme.colors[STYLE_HUE_TOKENS[$color].color] }),
      ...($bg && {
        backgroundColor: $theme.colors[STYLE_HUE_TOKENS[$bg].bg],
      }),
    })
  ),
};
