import { styled as createStyled } from 'baseui';
import { type StyleObject } from 'styletron-react';

export const styled = {
  NewTabIcon: createStyled(
    'span',
    (): StyleObject => ({
      display: 'inline-flex',
      verticalAlign: 'middle',
      marginLeft: '4px',
    })
  ),
  VisuallyHidden: createStyled(
    'span',
    (): StyleObject => ({
      position: 'absolute',
      width: '1px',
      height: '1px',
      padding: '0',
      margin: '-1px',
      overflow: 'hidden',
      clipPath: 'inset(50%)',
      whiteSpace: 'nowrap',
      borderWidth: '0',
    })
  ),
};
