import isStyleHue from '../is-style-hue';

describe(isStyleHue.name, () => {
  it.each(['gray', 'red', 'yellow', 'lime'])('accepts the hue "%s"', (hue) => {
    expect(isStyleHue(hue)).toBe(true);
  });

  it.each([
    'Red',
    'red600',
    'contentNegative',
    '#ff0000',
    '',
    'constructor',
    'toString',
  ])('rejects "%s", which is not a hue name', (value) => {
    expect(isStyleHue(value)).toBe(false);
  });

  it.each([undefined, null, 1])('rejects the non-string %p', (value) => {
    expect(isStyleHue(value)).toBe(false);
  });
});
