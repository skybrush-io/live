import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { useTranslation } from 'react-i18next';

import type { LocalPositioningSystem } from './types';

/**
 * Types of local positioning systems that Live knows how to configure.
 */
const SUPPORTED_LPS_TYPES = new Set([
  'crazyflie-lighthouse',
  'crazyflie-loco',
  'dummy',
]);

type Props = {
  lps: LocalPositioningSystem | undefined;
};

/**
 * Panel that shows the configuration and calibration UI of the given local
 * positioning system.
 *
 * TODO: Add the type-specific configuration and calibration UIs.
 */
const LPSConfigurationPanel = ({ lps }: Props) => {
  const { t } = useTranslation();

  if (!lps) {
    return null;
  }

  return (
    <Box
      sx={{
        alignItems: 'center',
        display: 'flex',
        justifyContent: 'center',
        minHeight: 100,
        my: 2,
      }}
    >
      <Typography color='textSecondary' variant='body2'>
        {SUPPORTED_LPS_TYPES.has(lps.type)
          ? t('LPSConfigurationPanel.comingSoon')
          : t('LPSConfigurationPanel.unsupported')}
      </Typography>
    </Box>
  );
};

export default LPSConfigurationPanel;
