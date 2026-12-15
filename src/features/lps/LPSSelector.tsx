import FormControl from '@mui/material/FormControl';
import InputLabel from '@mui/material/InputLabel';
import MenuItem from '@mui/material/MenuItem';
import Select, { type SelectChangeEvent } from '@mui/material/Select';
import { useId } from 'react';
import { useTranslation } from 'react-i18next';
import { connect } from 'react-redux';

import { isConnected } from '~/features/servers/selectors';
import type { RootState } from '~/store/reducers';
import type { Identifier } from '~/utils/collections';

import {
  getLocalPositioningSystems,
  getLocalPositioningSystemShownInSetupDialog,
} from './selectors';
import { selectLPSInSetupDialog } from './slice';
import type { LocalPositioningSystem } from './types';

const NULL_ID = '__null__';

type Props = {
  isConnected: boolean;
  onChange: (id: Identifier) => void;
  selectedId: Identifier | undefined;
  systems: LocalPositioningSystem[];
};

/**
 * Dropdown that allows the user to select one of the local positioning
 * systems known to the server.
 */
const LPSSelector = ({ isConnected, onChange, selectedId, systems }: Props) => {
  const { t } = useTranslation();
  const inputId = useId();

  const handleChange = (event: SelectChangeEvent) => {
    onChange(event.target.value);
  };

  return (
    <FormControl fullWidth variant='filled'>
      <InputLabel htmlFor={inputId}>{t('LPSSelector.label')}</InputLabel>
      <Select
        disabled={!isConnected || systems.length === 0}
        inputProps={{ id: inputId }}
        value={selectedId ?? NULL_ID}
        onChange={handleChange}
      >
        {systems.length > 0 ? (
          systems.map((lps) => (
            <MenuItem key={lps.id} value={lps.id}>
              {lps.name}
            </MenuItem>
          ))
        ) : (
          <MenuItem disabled value={NULL_ID}>
            {isConnected
              ? t('LPSSelector.noSystems')
              : t('LPSSelector.notConnected')}
          </MenuItem>
        )}
      </Select>
    </FormControl>
  );
};

export default connect(
  // mapStateToProps
  (state: RootState) => ({
    isConnected: isConnected(state),
    selectedId: getLocalPositioningSystemShownInSetupDialog(state)?.id,
    systems: getLocalPositioningSystems(state),
  }),
  // mapDispatchToProps
  {
    onChange: selectLPSInSetupDialog,
  }
)(LPSSelector);
