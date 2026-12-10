import {
  Fragment,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

import { Button } from 'baseui/button';
import { Checkbox } from 'baseui/checkbox';
import isEqual from 'lodash/isEqual';

import { overrides, styled } from './multi-select-menu.styles';
import { type Props } from './multi-select-menu.types';

export default function MultiSelectMenu<T extends string>({
  values,
  options,
  onChangeValues,
  onCloseMenu,
}: Props<T>) {
  const [tempValues, setTempValues] = useState<Array<T>>(values);
  const latestTempValuesRef = useRef<Array<T>>(tempValues);
  const latestValuesRef = useRef<Array<T>>(values);
  const latestOnChangeValuesRef = useRef(onChangeValues);
  const skipCommitOnUnmountRef = useRef(false);
  const previousValuesRef = useRef<Array<T>>(values);

  latestTempValuesRef.current = tempValues;
  latestValuesRef.current = values;
  latestOnChangeValuesRef.current = onChangeValues;

  useEffect(() => {
    // The menu unmounts whenever the dropdown closes (outside click, Escape,
    // Tab, etc.), so commit any pending selection at that point. Apply and
    // Cancel set the skip flag because they already handle the selection.
    skipCommitOnUnmountRef.current = false;

    return () => {
      if (skipCommitOnUnmountRef.current) return;
      if (
        !isEqual(
          new Set(latestValuesRef.current),
          new Set(latestTempValuesRef.current)
        )
      ) {
        latestOnChangeValuesRef.current(latestTempValuesRef.current);
      }
    };
  }, []);

  const resetTempValues = useCallback(() => {
    if (values.length > 0) {
      setTempValues(values);
    } else {
      setTempValues([]);
    }
  }, [values]);

  const isUnchanged = useMemo(
    () => isEqual(new Set(values), new Set(tempValues)),
    [values, tempValues]
  );

  useEffect(() => {
    // The dropdown deep-merges override props, so `values` may be a new array
    // on every render. Only reset when the selection itself changed, otherwise
    // a pending (not yet applied) selection would be lost.
    if (!isEqual(new Set(previousValuesRef.current), new Set(values))) {
      resetTempValues();
    }
    previousValuesRef.current = values;
  }, [values, resetTempValues]);

  const onChangeCheckbox = useCallback(
    (id: T, checked: boolean) => {
      let newValue: Array<T> = tempValues;

      if (!checked) {
        newValue = tempValues.filter((v) => v !== id);
      } else if (checked && !tempValues.includes(id)) {
        newValue = tempValues.concat(id);
      }

      setTempValues(newValue);
    },
    [tempValues]
  );

  return (
    <styled.MenuContainer>
      <styled.SelectAllContainer>
        <Checkbox
          checked={tempValues.length === options.length}
          isIndeterminate={
            tempValues.length > 0 && tempValues.length !== options.length
          }
          onChange={(e) => {
            if (e.target.checked) {
              setTempValues(options.map(({ id }) => id));
            } else {
              setTempValues([]);
            }
          }}
          labelPlacement="right"
          overrides={overrides.checkbox}
        >
          Select All
        </Checkbox>
      </styled.SelectAllContainer>
      <styled.OptionsContainer>
        {options.map(({ id, label }) => {
          return (
            <Fragment key={id}>
              <Checkbox
                checked={tempValues.includes(id)}
                onChange={(e) => onChangeCheckbox(id, e.target.checked)}
                overrides={overrides.checkbox}
              >
                {label}
              </Checkbox>
            </Fragment>
          );
        })}
      </styled.OptionsContainer>
      <styled.ActionButtonsContainer>
        <Button
          kind="secondary"
          size="mini"
          disabled={isUnchanged}
          onClick={() => {
            skipCommitOnUnmountRef.current = true;
            resetTempValues();
            onCloseMenu();
          }}
        >
          Cancel
        </Button>
        <Button
          kind="primary"
          size="mini"
          disabled={isUnchanged}
          onClick={() => {
            skipCommitOnUnmountRef.current = true;
            onChangeValues(tempValues);
            onCloseMenu();
          }}
        >
          Apply
        </Button>
      </styled.ActionButtonsContainer>
    </styled.MenuContainer>
  );
}
