import Apartment from '@mui/icons-material/Apartment';
import Park from '@mui/icons-material/Park';
import VisibilityOff from '@mui/icons-material/VisibilityOff';
import Box from '@mui/material/Box';
import type { SxProps, Theme } from '@mui/material/styles';
import type React from 'react';
import { useTranslation } from 'react-i18next';

import HeaderWidgetRenderer from './HeaderWidgetRenderer';
import {
  HeaderDisplayContext,
  type HeaderItem,
  type HeaderItemVisibility,
} from './types';
import { isSeparator } from './utils';
import { HEADER_WIDGETS } from './widgets';

const styles = {
  widget: {
    // Stretch the widget to the full height of the header like in normal
    // mode. Badges of the widget are misaligned otherwise.
    alignItems: 'stretch',
    display: 'flex',

    // Prevent the widgets from reacting to clicks in edit mode
    pointerEvents: 'none',

    // Show the name of the widget if it renders nothing
    '&:empty::before': {
      alignItems: 'center',
      color: 'text.secondary',
      content: 'attr(data-label)',
      display: 'flex',
      fontSize: 'small',
      px: 1,
      whiteSpace: 'nowrap',
    },
  },

  separator: {
    px: 1,
    '&::before': {
      backgroundColor: '#424242',
      boxShadow: '-1px 0 4px rgba(0, 0, 0, 0.65)',
      content: '""',
      display: 'block',
      height: '100%',
      width: '1px',
    },
  },

  visibilityBadge: {
    color: 'info.main',
    display: 'flex',
    filter: 'drop-shadow(0 1px 1px rgba(0, 0, 0, 0.6))',
    left: 4,
    position: 'absolute',
    top: 4,
    '& > svg': {
      fontSize: 14,
    },
  },
} satisfies Record<string, SxProps<Theme>>;

const CONTEXT_ICONS: Record<HeaderDisplayContext, React.ElementType> = {
  [HeaderDisplayContext.OUTDOOR]: Park,
  [HeaderDisplayContext.INDOOR]: Apartment,
};

/**
 * Badge that shows the contexts where a widget is visible, unless it is
 * visible in all of them.
 */
const VisibilityBadge = ({
  visibility,
}: {
  readonly visibility: HeaderItemVisibility;
}) => {
  const contexts = Object.values(HeaderDisplayContext);
  const visibleContexts = contexts.filter((context) => visibility[context]);

  if (visibleContexts.length === contexts.length) {
    return null;
  }

  return (
    <Box sx={styles.visibilityBadge}>
      {visibleContexts.length > 0 ? (
        visibleContexts.map((context) => {
          const Icon = CONTEXT_ICONS[context];
          return <Icon key={context} />;
        })
      ) : (
        <VisibilityOff />
      )}
    </Box>
  );
};

type Props = Readonly<{
  item: HeaderItem;
}>;

/**
 * Contents of a header item in edit mode: a separator, or a widget with a
 * badge that shows its visibility. The parent element must be positioned.
 */
const HeaderEditorItemContent = ({ item }: Props) => {
  const { t } = useTranslation();

  if (isSeparator(item)) {
    return <Box sx={styles.separator} />;
  }

  return (
    <>
      <Box sx={styles.widget} data-label={t(HEADER_WIDGETS[item.id].labelKey)}>
        <HeaderWidgetRenderer id={item.id} />
      </Box>
      <VisibilityBadge visibility={item.visibility} />
    </>
  );
};

export default HeaderEditorItemContent;
