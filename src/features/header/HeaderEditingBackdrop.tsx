import { connect } from 'react-redux';

import { BlurredBackdrop } from '@skybrush/mui-components';

import type { RootState } from '~/store/reducers';

import { isEditingHeader } from './selectors';
import { setHeaderEditing } from './slice';

type Props = Readonly<{
  open: boolean;
  onClick: () => void;
}>;

/**
 * Backdrop that covers the workbench while the header is being edited.
 * Clicking on it finishes editing.
 */
const HeaderEditingBackdrop = ({ open, onClick }: Props) => (
  <BlurredBackdrop open={open} onClick={onClick} />
);

export default connect(
  // mapStateToProps
  (state: RootState) => ({
    open: isEditingHeader(state),
  }),
  // mapDispatchToProps
  {
    onClick: () => setHeaderEditing(false),
  }
)(HeaderEditingBackdrop);
