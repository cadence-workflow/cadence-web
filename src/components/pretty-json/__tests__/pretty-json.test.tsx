import React from 'react';

import { render, screen } from '@/test-utils/rtl';

import PrettyJson from '../pretty-json';
import { type Props } from '../pretty-json.types';

const mockStackTrace =
  'panic: something went wrong\n\ngoroutine 1 [running]:\nmain.main()\n\t/app/main.go:10 +0x25';

describe(PrettyJson.name, () => {
  it('renders object keys and primitive values', () => {
    setup({ json: { name: 'test-value', count: 5, enabled: true } });

    expect(screen.getByText('"name"', { exact: false })).toBeInTheDocument();
    expect(screen.getByText('"test-value"')).toBeInTheDocument();
    expect(screen.getByText('5')).toBeInTheDocument();
    expect(screen.getByText('true')).toBeInTheDocument();
  });

  it('keeps line breaks and tabs of multi-line string values', () => {
    setup({ json: { details: mockStackTrace } });

    const stringValue = screen.getByText(/panic: something went wrong/);

    expect(stringValue.textContent).toBe(`"${mockStackTrace}"`);
    expect(stringValue).toHaveStyle({ whiteSpace: 'pre-wrap' });
  });
});

function setup({ json = {} }: Partial<Props>) {
  render(<PrettyJson json={json} />);
}
