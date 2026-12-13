import { type ReactNode } from 'react';

import { HttpResponse } from 'msw';

import { waitFor } from '@/test-utils/rtl';

import useConfigValue from '@/hooks/use-config-value/use-config-value';
import { type GetConfigResponse } from '@/route-handlers/get-config/get-config.types';
import { type HttpEndpointMock } from '@/test-utils/msw-mock-handlers/msw-mock-handlers.types';

export type BatchOperationsFlagState =
  | 'enabled'
  | 'disabled'
  | 'loading'
  | 'error';

// Mocks the config endpoint the BATCH_OPERATIONS_API_ENABLED flag is read from.
export function getBatchOperationsFlagEndpointMock(
  state: BatchOperationsFlagState
): HttpEndpointMock {
  return {
    path: '/api/config',
    httpMethod: 'GET',
    mockOnce: false,
    httpResolver: async ({ request }) => {
      const url = new URL(request.url);
      if (
        url.searchParams.get('configKey') !== 'BATCH_OPERATIONS_API_ENABLED'
      ) {
        return HttpResponse.json(false);
      }

      if (state === 'loading') {
        // Never responds, so the flag stays loading for the whole test.
        await new Promise(() => {});
      }

      if (state === 'error') {
        return HttpResponse.json(
          { message: 'Failed to load config' },
          { status: 500 }
        );
      }

      return HttpResponse.json(
        (state ===
          'enabled') satisfies GetConfigResponse<'BATCH_OPERATIONS_API_ENABLED'>
      );
    },
  };
}

// Pass FlagWatcher as the renderHook wrapper, then await waitForFlag() to be
// sure the flag has loaded (or failed) before acting on the hook under test.
export function createBatchOperationsFlagWatcher() {
  let isFlagPending = true;

  const FlagWatcher = ({ children }: { children: ReactNode }) => {
    isFlagPending = useConfigValue('BATCH_OPERATIONS_API_ENABLED').isPending;
    return <>{children}</>;
  };

  const waitForFlag = () =>
    waitFor(() => {
      expect(isFlagPending).toBe(false);
    });

  return { FlagWatcher, waitForFlag };
}
