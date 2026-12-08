import Box from '@mui/material/Box';
import { connect } from 'react-redux';

import {
  createSecondaryAreaStyle,
  isThemeDark,
  makeStyles,
} from '@skybrush/app-theme-mui';

import type { RootState } from '~/store/reducers';
import { EMPTY_ARRAY } from '~/utils/redux';

import LPSAnchorTable from './LPSAnchorTable';
import LPSAnchorView from './LPSAnchorView';
import { getLocalPositioningSystemShownInSetupDialog } from './selectors';
import type { LocalPositioningSystem } from './types';

const HEIGHT = 240;

const useStyles = makeStyles((theme) => ({
  root: {
    ...createSecondaryAreaStyle(theme),
    borderTop: `1px solid ${
      isThemeDark(theme) ? 'rgba(0, 0, 0, 0.54)' : 'rgba(255, 255, 255, 0.54)'
    }`,
    display: 'flex',
    position: 'relative',

    // The inset shadow is drawn on an overlay because the canvas of the 3D
    // view would cover it otherwise
    '&::after': {
      boxShadow: '0 2px 6px -2px inset rgba(0, 0, 0, 0.54)',
      content: '""',
      inset: 0,
      pointerEvents: 'none',
      position: 'absolute',
    },
  },
}));

type Props = {
  lps: LocalPositioningSystem | undefined;
};

/**
 * Secondary area at the bottom of the LPS setup dialog that shows the status
 * of the selected local positioning system.
 */
const LPSSetupDialogBottomPanel = ({ lps }: Props) => {
  const classes = useStyles();
  const anchors = lps?.anchors ?? EMPTY_ARRAY;

  return (
    <Box className={classes.root}>
      <Box sx={{ flex: 3, minWidth: 0 }}>
        <LPSAnchorView anchors={anchors} height={HEIGHT} lpsId={lps?.id} />
      </Box>
      <Box
        sx={{
          borderLeft: 1,
          borderColor: 'divider',
          flex: 2,
          height: HEIGHT,
          overflow: 'auto',
          py: 1,
        }}
      >
        <LPSAnchorTable anchors={anchors} />
      </Box>
    </Box>
  );
};

export default connect(
  // mapStateToProps
  (state: RootState) => ({
    lps: getLocalPositioningSystemShownInSetupDialog(state),
  })
)(LPSSetupDialogBottomPanel);
