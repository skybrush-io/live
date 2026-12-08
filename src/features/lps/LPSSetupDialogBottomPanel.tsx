import Box from '@mui/material/Box';
import { connect } from 'react-redux';

import {
  createSecondaryAreaStyle,
  isThemeDark,
  makeStyles,
} from '@skybrush/app-theme-mui';

import type { RootState } from '~/store/reducers';

import LPSAnchorTable from './LPSAnchorTable';
import LPSAnchorView from './LPSAnchorView';
import {
  getAnchorsShownInSetupDialog,
  getLocalPositioningSystemShownInSetupDialog,
} from './selectors';
import type { Anchor } from './types';

const ANCHOR_TABLE_WIDTH = 260;
const HEIGHT = 360;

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
  anchors: Anchor[];
  lpsId: string | undefined;
};

/**
 * Secondary area at the bottom of the LPS setup dialog that shows the status
 * of the selected local positioning system.
 */
const LPSSetupDialogBottomPanel = ({ anchors, lpsId }: Props) => {
  const classes = useStyles();

  return (
    <Box className={classes.root}>
      <Box sx={{ flex: 1, minWidth: 0 }}>
        <LPSAnchorView anchors={anchors} height={HEIGHT} lpsId={lpsId} />
      </Box>
      <Box
        sx={{
          borderLeft: 1,
          borderColor: 'divider',
          height: HEIGHT,
          // The sticky header of the table has a z-index that would place it
          // above the inset shadow of the panel. The isolation keeps that
          // z-index local to this box.
          isolation: 'isolate',
          overflow: 'auto',
          width: ANCHOR_TABLE_WIDTH,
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
    anchors: getAnchorsShownInSetupDialog(state),
    lpsId: getLocalPositioningSystemShownInSetupDialog(state)?.id,
  })
)(LPSSetupDialogBottomPanel);
