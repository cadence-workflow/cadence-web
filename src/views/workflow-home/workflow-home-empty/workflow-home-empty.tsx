'use client';
import React from 'react';

import ErrorPanel from '@/components/error-panel/error-panel';

import {
  WORKFLOW_HOME_EMPTY_DESCRIPTION,
  WORKFLOW_HOME_GUIDE_URL,
  WORKFLOW_HOME_MESSAGES,
} from '../workflow-home.constants';

export default function WorkflowHomeEmpty() {
  return (
    <ErrorPanel
      omitLogging
      message={WORKFLOW_HOME_MESSAGES.empty}
      description={WORKFLOW_HOME_EMPTY_DESCRIPTION}
      actions={[
        {
          kind: 'link-external',
          label: 'Guide - cadenceworkflow.io',
          link: WORKFLOW_HOME_GUIDE_URL,
          buttonKind: 'secondary',
        },
      ]}
    />
  );
}
