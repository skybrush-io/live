import { closeAppSettingsDialog } from '~/features/settings/actions';
import type { AppThunk } from '~/store/reducers';

import { setHeaderEditing } from './slice';

/**
 * Closes the app settings dialog if needed and switches the header to edit
 * mode.
 */
export const startHeaderEditing = (): AppThunk => (dispatch) => {
  dispatch(closeAppSettingsDialog());
  dispatch(setHeaderEditing(true));
};
