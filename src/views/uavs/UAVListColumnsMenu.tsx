import Menu, { type MenuProps } from '@mui/material/Menu';
import { useTranslation } from 'react-i18next';
import { connect } from 'react-redux';

import CheckableMenuItem from '~/components/CheckableMenuItem';
import { toggleUAVListColumnVisibility } from '~/features/settings/actions';
import { getUAVListHiddenColumns } from '~/features/settings/selectors';
import type { UAVDataItemId } from '~/model/uav-columns';
import type { RootState } from '~/store/reducers';

import { UAV_LIST_COLUMNS } from './columns';

type Props = Readonly<{
  hiddenColumns: UAVDataItemId[];
  toggleUAVListColumnVisibility: (column: UAVDataItemId) => void;
}> &
  MenuProps;

/**
 * Menu that lets the user choose the columns shown in the list layout of the
 * UAV list. The menu stays open to let the user toggle several columns.
 */
const UAVListColumnsMenu = ({
  hiddenColumns,
  toggleUAVListColumnVisibility,
  ...rest
}: Props) => {
  const { t } = useTranslation();

  return (
    <Menu {...rest}>
      {UAV_LIST_COLUMNS.filter(({ item }) => !item.essential).map(
        ({ item: { id, label } }) => {
          const isVisible = !hiddenColumns.includes(id);
          return (
            <CheckableMenuItem
              key={id}
              dense
              checked={isVisible}
              label={label(t)}
              onClick={() => {
                toggleUAVListColumnVisibility(id);
              }}
            />
          );
        }
      )}
    </Menu>
  );
};

export default connect(
  // mapStateToProps
  (state: RootState) => ({
    hiddenColumns: getUAVListHiddenColumns(state),
  }),
  // mapDispatchToProps
  { toggleUAVListColumnVisibility }
)(UAVListColumnsMenu);
