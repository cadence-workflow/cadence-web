import isStyleHue from '../../helpers/is-style-hue';

import { styled } from './style.styles';
import { type StyleProps } from './style.types';

export default function Style({ color, bg, isBlock, children }: StyleProps) {
  return (
    <styled.Text
      $as={isBlock ? 'div' : 'span'}
      $color={isStyleHue(color) ? color : undefined}
      $bg={isStyleHue(bg) ? bg : undefined}
    >
      {children}
    </styled.Text>
  );
}
