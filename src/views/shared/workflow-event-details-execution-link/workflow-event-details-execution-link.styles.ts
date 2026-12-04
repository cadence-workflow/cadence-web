import { styled as createStyled, type Theme } from 'baseui';
import { type StyleObject } from 'styletron-react';

export const styled = {
  NewTabIcon: createStyled(
    'span',
    ({ $theme }: { $theme: Theme }): StyleObject => ({
      display: 'inline-flex',
      verticalAlign: 'middle',
      marginLeft: $theme.sizing.scale100,
    })
  ),
  // Keeps the new-tab hint available to assistive technology without showing it
  VisuallyHidden: createStyled('span', {
    position: 'absolute',
    width: '1px',
    height: '1px',
    padding: 0,
    margin: '-1px',
    overflow: 'hidden',
    clip: 'rect(0, 0, 0, 0)',
    whiteSpace: 'nowrap',
    borderWidth: 0,
  }),
};
