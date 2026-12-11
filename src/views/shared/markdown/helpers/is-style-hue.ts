import { STYLE_HUE_TOKENS } from '../style/style.constants';
import { type StyleHue } from '../style/style.types';

export default function isStyleHue(value: unknown): value is StyleHue {
  return typeof value === 'string' && Object.hasOwn(STYLE_HUE_TOKENS, value);
}
