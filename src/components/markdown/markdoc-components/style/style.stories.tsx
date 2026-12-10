import type { Meta, StoryObj } from '@storybook/nextjs';

import Markdown from '../../markdown';

import { STYLE_HUES } from './style.constants';

const meta = {
  title: 'Components/Markdown/Style',
  component: Markdown,
  parameters: {
    layout: 'padded',
    controls: { include: ['markdown'] },
  },
  tags: ['autodocs'],
  argTypes: {
    markdown: { control: 'text' },
  },
  args: {
    markdown: `Status: {% style color="red" %}Payment failed{% /style %}

{% style bg="yellow" %}Retrying in 5 minutes{% /style %}

{% style color="blue" %}Blue text with {% style bg="yellow" %}a yellow highlight{% /style %} and {% style color="red" %}a red part{% /style %}.{% /style %}`,
  },
} satisfies Meta<typeof Markdown>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const AllHues: Story = {
  args: {
    markdown: STYLE_HUES.map(
      (hue) =>
        `{% style color="${hue}" %}${hue} text{% /style %} {% style bg="${hue}" %}${hue} background{% /style %} {% style color="${hue}" bg="${hue}" %}${hue} on ${hue}{% /style %}`
    ).join('\n\n'),
  },
};

export const WrapsParagraphs: Story = {
  args: {
    markdown: `{% style color="green" %}
First paragraph inside the tag.

Second paragraph inside the tag.
{% /style %}`,
  },
};

export const UnknownHue: Story = {
  args: {
    markdown: '{% style color="crimson" %}Not a hue, so no color{% /style %}',
  },
};
