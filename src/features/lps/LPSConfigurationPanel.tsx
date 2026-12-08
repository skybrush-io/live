import { useTranslation } from 'react-i18next';

import { BackgroundHint } from '@skybrush/mui-components';
import LighthouseConfigurationPanel from './lighthouse/LighthouseConfigurationPanel';
import { LIGHTHOUSE_LPS_TYPE } from './lighthouse/types';
import type { LocalPositioningSystem } from './types';

type Props = {
  lps: LocalPositioningSystem | undefined;
};

/**
 * Panel that shows the configuration and calibration UI of the given local
 * positioning system.
 */
const LPSConfigurationPanel = ({ lps }: Props) => {
  const { t } = useTranslation();

  switch (lps?.type) {
    case LIGHTHOUSE_LPS_TYPE:
      return <LighthouseConfigurationPanel lps={lps} />;

    case null:
    case undefined:
      return null;

    default:
      return (
        <BackgroundHint text={t('LPSConfigurationPanel.unsupported')} />
      );
  }
};

export default LPSConfigurationPanel;
