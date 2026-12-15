import CellTower from '@mui/icons-material/CellTower';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import { useTranslation } from 'react-i18next';

import type { Anchor } from './types';
import { BackgroundHint } from '@skybrush/mui-components';

const formatCoordinate = (value: number | undefined): string =>
  value === undefined ? '—' : value.toFixed(3);

type Props = {
  anchors: Anchor[];
};

/**
 * Table that shows the known coordinates of the anchors of a local
 * positioning system.
 */
const LPSAnchorTable = ({ anchors }: Props) => {
  const { t } = useTranslation();

  if (anchors.length === 0) {
    return (
      <BackgroundHint
        sx={{ p: 2 }}
        icon={<CellTower />}
        text={t('LPSAnchorTable.noAnchors')}
      />
    );
  }

  return (
    <TableContainer>
      <Table stickyHeader size='small'>
        <TableHead>
          <TableRow>
            <TableCell>{t('LPSAnchorTable.id')}</TableCell>
            <TableCell align='right'>X [m]</TableCell>
            <TableCell align='right'>Y [m]</TableCell>
            <TableCell align='right'>Z [m]</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {anchors.map(({ active, id, position }) => (
            <TableRow key={id} sx={active ? undefined : { opacity: 0.5 }}>
              <TableCell>{id}</TableCell>
              {[0, 1, 2].map((axis) => (
                <TableCell key={axis} align='right'>
                  {formatCoordinate(position?.[axis])}
                </TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
};

export default LPSAnchorTable;
