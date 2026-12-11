import workflowHistoryEventGroupDetailsConfig from '../workflow-history-event-group-details.config';
import getHistoryEventFieldRenderConfig from '../../helpers/get-history-event-field-render-config';

describe('workflow history cluster attribute details', () => {
  it.each([
    ['activeClusterSelectionPolicy.clusterAttribute.scope', 'Scope'],
    ['activeClusterSelectionPolicy.clusterAttribute.name', 'Name'],
  ])('labels %s as %s', (path, label) => {
    const config = getHistoryEventFieldRenderConfig({
      path,
      key: path.split('.').at(-1) ?? '',
      value: 'configured-value',
    }, [...workflowHistoryEventGroupDetailsConfig]);

    expect(config?.getLabel?.({
      path,
      key: path.split('.').at(-1) ?? '',
      value: 'configured-value',
    })).toBe(label);
  });

  it('does not match unrelated event fields', () => {
    const config = getHistoryEventFieldRenderConfig({
      path: 'workflowExecutionStartedEventAttributes.workflowType.name',
      key: 'name',
      value: 'example-workflow',
    }, [...workflowHistoryEventGroupDetailsConfig]);

    expect(config).toBeNull();
  });
});
