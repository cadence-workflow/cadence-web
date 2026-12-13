/**
 * Returns whether the Batch Actions UI uses the BatchAPI instead of the generic workflow endpoints.
 *
 * To use the BatchAPI, set the CADENCE_BATCH_OPERATIONS_API_ENABLED env variable to true.
 * It is disabled by default, which keeps the generic workflow endpoints.
 * Requires a Cadence server that includes the BatchAPI (1.4.6-prerelease05 or later).
 * For further customization, override the implementation of this resolver.
 *
 * @returns {Promise<boolean>} Whether the Batch Actions UI uses the BatchAPI.
 */
export default async function batchOperationsApiEnabled(): Promise<boolean> {
  return process.env.CADENCE_BATCH_OPERATIONS_API_ENABLED === 'true';
}
