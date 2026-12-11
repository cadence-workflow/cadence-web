import { type Config } from '@markdoc/markdoc';

import { brSchema } from './br/br.markdoc';
import { codeBlockMarkdocSchema } from './code-block/code-block.markdoc';
import { headingMarkdocSchema } from './heading/heading.markdoc';
import { imageSchema } from './image/image.markdoc';
import { inlineCodeMarkdocSchema } from './inline-code/inline-code.markdoc';
import { inputFieldMarkdocSchema } from './input-field/input-field.markdoc';
import { listMarkdocSchema } from './list/list.markdoc';
import { workflowsListMarkdocSchema } from './markdoc-workflows-list/markdoc-workflows-list.markdoc';
import { signalButtonMarkdocSchema } from './signal-button/signal-button.markdoc';
import { startWorkflowButtonMarkdocSchema } from './start-workflow-button/start-workflow-button.markdoc';
import { styleMarkdocSchema } from './style/style.markdoc';

export const markdocConfig: Config = {
  tags: {
    signal: signalButtonMarkdocSchema,
    start: startWorkflowButtonMarkdocSchema,
    'input-field': inputFieldMarkdocSchema,
    image: imageSchema,
    br: brSchema,
    style: styleMarkdocSchema,
    workflows: workflowsListMarkdocSchema,
  },
  nodes: {
    // Standard HTML nodes
    paragraph: {
      render: 'Paragraph',
    },
    link: {
      render: 'Link',
      attributes: {
        href: { type: String, required: true },
        title: { type: String },
      },
    },
    item: {
      render: 'ListItem',
    },
    strong: {
      render: 'Strong',
    },
    em: {
      render: 'Em',
    },
    image: {
      render: 'Image',
      attributes: {
        src: { type: String, required: true },
        alt: { type: String },
        title: { type: String },
        width: { type: String },
        height: { type: String },
      },
    },
    blockquote: {
      render: 'Blockquote',
    },
    hr: {
      render: 'Hr',
    },
    table: {
      render: 'Table',
    },
    thead: {
      render: 'thead',
    },
    tbody: {
      render: 'tbody',
    },
    tr: {
      render: 'tr',
    },
    th: {
      render: 'Th',
      attributes: {
        align: { type: String },
      },
    },
    td: {
      render: 'Td',
      attributes: {
        align: { type: String },
      },
    },

    // Custom component nodes
    heading: headingMarkdocSchema,
    list: listMarkdocSchema,
    fence: codeBlockMarkdocSchema,
    code: inlineCodeMarkdocSchema,
  },
};
