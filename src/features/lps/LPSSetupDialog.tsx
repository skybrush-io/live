import { useTranslation } from 'react-i18next';
import { connect } from 'react-redux';

import { DraggableDialog } from '@skybrush/mui-components';

import type { RootState } from '~/store/reducers';

import Stack from '@mui/material/Stack';
import LPSConfigurationFileButtons from './LPSConfigurationFileButtons';
import LPSConfigurationPanel from './LPSConfigurationPanel';
import LPSSelector from './LPSSelector';
import LPSSetupDialogBottomPanel from './LPSSetupDialogBottomPanel';
import {
    getLocalPositioningSystemShownInSetupDialog,
    isLPSSetupDialogOpen,
} from './selectors';
import { closeLPSSetupDialog } from './slice';
import type { LocalPositioningSystem } from './types';

type Props = {
  lps: LocalPositioningSystem | undefined;
  onClose: () => void;
  open: boolean;
};

/**
 * Presentation component for the dialog that allows the user to set up and
 * monitor the local positioning systems of the server.
 */
const LPSSetupDialog = ({ lps, onClose, open }: Props) => {
  const { t } = useTranslation();

  return (
    <DraggableDialog
      fullWidth
      maxWidth='sm'
      open={open}
      title={t('LPSSetupDialog.title')}
      onClose={onClose}
    >
      <Stack spacing={2} sx={{ p: 3 }}>
        <Stack direction='row' spacing={1} sx={{ alignItems: 'center' }}>
          <LPSSelector />
          <LPSConfigurationFileButtons lps={lps} />
        </Stack>
        <LPSConfigurationPanel lps={lps} />
      </Stack>
      <LPSSetupDialogBottomPanel />
    </DraggableDialog>
  );
};

export default connect(
  // mapStateToProps
  (state: RootState) => ({
    lps: getLocalPositioningSystemShownInSetupDialog(state),
    open: isLPSSetupDialogOpen(state),
  }),
  // mapDispatchToProps
  {
    onClose: closeLPSSetupDialog,
  }
)(LPSSetupDialog);
