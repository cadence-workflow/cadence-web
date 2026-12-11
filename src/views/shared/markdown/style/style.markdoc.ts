import { type Config, type Node, Tag } from '@markdoc/markdoc';

import { STYLE_HUES } from './style.constants';

export const styleMarkdocSchema = {
  render: 'Style',
  attributes: {
    color: {
      type: String,
      required: false,
      matches: STYLE_HUES,
    },
    bg: {
      type: String,
      required: false,
      matches: STYLE_HUES,
    },
  },
  // When the opening and closing tags sit on their own lines, the tag wraps
  // paragraphs and must render as a block element. A <p> inside a <span> is
  // invalid HTML.
  transform(node: Node, config: Config) {
    return new Tag(
      'Style',
      { ...node.transformAttributes(config), isBlock: !node.inline },
      node.transformChildren(config)
    );
  },
};
