import { createTheme } from 'baseui';

import { render, screen } from '@/test-utils/rtl';

import themeLight from '@/config/theme/theme-light.config';

import Style from '../style';
import { type StyleProps } from '../style.types';

const { colors } = createTheme(themeLight);

describe(Style.name, () => {
  it('renders its children inside a span', () => {
    setup({});

    expect(screen.getByText('styled text').tagName).toBe('SPAN');
  });

  it('renders its children inside a div when it wraps block content', () => {
    setup({ isBlock: true });

    expect(screen.getByText('styled text').tagName).toBe('DIV');
  });

  it('colors the text with the token of the hue', () => {
    setup({ color: 'red' });

    expect(screen.getByText('styled text')).toHaveStyle({
      color: colors.tagRedContentSecondary,
    });
  });

  it('colors the background with the token of the hue', () => {
    setup({ bg: 'yellow' });

    expect(screen.getByText('styled text')).toHaveStyle({
      backgroundColor: colors.tagYellowBackgroundSecondary,
    });
  });

  it('applies text and background hues together', () => {
    setup({ color: 'blue', bg: 'green' });

    expect(screen.getByText('styled text')).toHaveStyle({
      color: colors.tagBlueContentSecondary,
      backgroundColor: colors.tagGreenBackgroundSecondary,
    });
  });

  it('ignores values that are not hue names', () => {
    setup({ color: 'contentNegative', bg: '#ffff00' });

    const span = screen.getByText('styled text');
    expect(getComputedStyle(span).color).toBe('');
    expect(getComputedStyle(span).backgroundColor).toBe('');
  });
});

function setup(props: Omit<StyleProps, 'children'>) {
  render(<Style {...props}>styled text</Style>);
}
