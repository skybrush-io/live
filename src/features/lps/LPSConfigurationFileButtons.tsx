import FolderOpen from '@mui/icons-material/FolderOpen';
import SaveAlt from '@mui/icons-material/SaveAlt';
import IconButton from '@mui/material/IconButton';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { connect } from 'react-redux';

import { Tooltip } from '@skybrush/mui-components';

import { isConnected } from '~/features/servers/selectors';
import type { RootState } from '~/store/reducers';

import {
  loadLocalPositioningSystemConfigurationFromFile,
  saveLocalPositioningSystemConfigurationToFile,
} from './actions';
import type { LocalPositioningSystem } from './types';

type Props = {
  isConnected: boolean;
  lps: LocalPositioningSystem | undefined;
};

/**
 * Buttons that load the configuration of a local positioning system from a
 * file or save it into a file.
 */
const LPSConfigurationFileButtons = ({ isConnected, lps }: Props) => {
  const { t } = useTranslation();
  const [busy, setBusy] = useState(false);

  const disabled = busy || !isConnected || !lps?.features.includes('configure');

  const run = async (
    action: (lps: LocalPositioningSystem) => Promise<void>
  ) => {
    if (lps) {
      setBusy(true);
      try {
        await action(lps);
      } finally {
        setBusy(false);
      }
    }
  };

  return (
    <>
      <Tooltip content={t('LPSConfigurationFileButtons.load')}>
        <IconButton
          disabled={disabled}
          onClick={() => {
            void run(loadLocalPositioningSystemConfigurationFromFile);
          }}
        >
          <FolderOpen />
        </IconButton>
      </Tooltip>
      <Tooltip content={t('LPSConfigurationFileButtons.save')}>
        <IconButton
          disabled={disabled}
          onClick={() => {
            void run(saveLocalPositioningSystemConfigurationToFile);
          }}
        >
          <SaveAlt />
        </IconButton>
      </Tooltip>
    </>
  );
};

export default connect(
  // mapStateToProps
  (state: RootState) => ({
    isConnected: isConnected(state),
  })
)(LPSConfigurationFileButtons);
