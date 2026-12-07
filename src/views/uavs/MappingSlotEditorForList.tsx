import Box from '@mui/material/Box';
import InputBase from '@mui/material/InputBase';
import Color from 'color';
import type { FocusEventHandler, KeyboardEventHandler } from 'react';
import { connect } from 'react-redux';

import { makeStyles, monospacedFont } from '@skybrush/app-theme-mui';

import Colors from '~/components/colors';
import { commitMappingEditorSessionAtCurrentSlot } from '~/features/mission/actions';
import { getUAVIdForMappingSlotBeingEdited } from '~/features/mission/selectors';
import { cancelMappingEditorSessionAtCurrentSlot } from '~/features/mission/slice';
import type { MissionMappingEditorContinuation } from '~/features/mission/utils';
import { shouldOptimizeUIForTouch } from '~/features/settings/selectors';
import type { RootState } from '~/store/reducers';

import { DEFAULT_CELL_PADDING, ID_COLUMN_CONTENT_WIDTH } from './columns';

/** Width of the border of the editor, in pixels */
const BORDER_WIDTH = 1;

const useStyles = makeStyles((theme) => ({
  // The editor covers the ID and sID cells of the row. The font is the same
  // as in the row to make `ch` units match the width of the cells.
  root: {
    position: 'absolute',

    boxSizing: 'border-box',
    fontFamily: monospacedFont,
    fontSize: 'small',
    // Same as the left padding of the rows in DroneListItem
    left: theme.spacing(0.5),
    width: `calc(2 * (${ID_COLUMN_CONTENT_WIDTH} + ${2 * DEFAULT_CELL_PADDING}px))`,
    top: -5,
    bottom: -6,
    zIndex: 1000,

    backgroundColor: 'rgba(0, 0, 0, 0.16)',
    border: `${BORDER_WIDTH}px solid rgba(0, 0, 0, 0.5)`,
    borderRadius: theme.spacing(0.5),
    boxShadow: `0 0 4px 2px rgba(0, 0, 0, 0.3)`,

    padding: theme.spacing(0, 0.5),
  },

  input: {
    fontFamily: monospacedFont,
    fontSize: 'small',

    padding: 0,
    position: 'absolute',
    top: '50%',
    // Aligns the input with the content of the ID cell. The offset is
    // relative to the inner edge of the border.
    left: DEFAULT_CELL_PADDING - BORDER_WIDTH,
    width: ID_COLUMN_CONTENT_WIDTH,
    transform: 'translateY(-50%)',

    '& input': {
      textAlign: 'right',
    },

    '& input::selection': {
      backgroundColor: new Color(Colors.info).darken(0.2).string(),
    },
  },
}));

type Props = {
  cancelMappingEditorSessionAtCurrentSlot: () => void;
  defaultValue?: string | null;
  commitMappingEditorSessionAtCurrentSlot: (payload: {
    value: string;
    continuation: MissionMappingEditorContinuation;
  }) => void;
  optimizeUIForTouch: boolean;
};

/**
 * Simple text field overlaid on top of a drone avatar or drone placeholder
 * when we are editing the mapping slot at a given index.
 */
const MappingSlotEditorForList = ({
  cancelMappingEditorSessionAtCurrentSlot,
  defaultValue,
  commitMappingEditorSessionAtCurrentSlot,
  optimizeUIForTouch,
}: Props) => {
  const classes = useStyles();

  const onBlur: FocusEventHandler = (event) => {
    const value = (event.target as HTMLInputElement)?.value;
    if (value) {
      commitMappingEditorSessionAtCurrentSlot({
        continuation: 'stay',
        value,
      });
    }
  };

  const onFocus: FocusEventHandler = (event) =>
    (event.target as HTMLInputElement)?.select();

  const onKeyDown: KeyboardEventHandler = (event) => {
    const value = (event.target as HTMLInputElement)?.value;

    if (event.key === 'Enter') {
      commitMappingEditorSessionAtCurrentSlot({
        continuation: event.shiftKey ? 'prev' : 'next',
        value,
      });

      event.preventDefault();
      return false;
    }

    if (event.key === 'Tab') {
      commitMappingEditorSessionAtCurrentSlot({
        continuation: event.shiftKey ? 'prevEmpty' : 'nextEmpty',
        value,
      });

      event.preventDefault();
      return false;
    }

    if (event.key === 'Escape') {
      cancelMappingEditorSessionAtCurrentSlot();
    }
  };

  return (
    <Box className={classes.root}>
      <InputBase
        autoFocus={!optimizeUIForTouch}
        className={classes.input}
        defaultValue={defaultValue}
        onBlur={onBlur}
        onFocus={onFocus}
        onKeyDown={onKeyDown}
      />
    </Box>
  );
};

export default connect(
  // mapStateToProps
  (state: RootState) => ({
    defaultValue: getUAVIdForMappingSlotBeingEdited(state),
    optimizeUIForTouch: shouldOptimizeUIForTouch(state),
  }),
  // mapDispatchToProps
  {
    cancelMappingEditorSessionAtCurrentSlot,
    commitMappingEditorSessionAtCurrentSlot,
  }
)(MappingSlotEditorForList);
