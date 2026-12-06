import Box from '@mui/material/Box';
import type { SxProps, Theme } from '@mui/material/styles';
import type React from 'react';
import { useRef } from 'react';
import { useScroll } from 'react-use';
import { useResizeObserver } from 'usehooks-ts';

// Size of the shadows at the edges, in pixels
const SHADOW_SIZE = 8;

// Tolerance for subpixel rounding errors when checking the scroll position
const EPSILON = 1;

const SHADOW_COLOR = 'rgba(0, 0, 0, 0.3)';

type Orientation = 'horizontal' | 'vertical';

const styles = {
  root: {
    display: 'flex',
    minHeight: 0,
    minWidth: 0,
    position: 'relative',
  },

  horizontalViewport: {
    display: 'flex',
    flex: '1 1 auto',
    minWidth: 0,
    overflowX: 'auto',
    overflowY: 'hidden',
  },

  verticalViewport: {
    flex: '1 1 auto',
    minHeight: 0,
    overflowX: 'hidden',
    overflowY: 'auto',
  },

  horizontalContent: {
    display: 'flex',
    flexShrink: 0,
  },

  shadow: {
    pointerEvents: 'none',
    position: 'absolute',
    transition: (theme) => theme.transitions.create('opacity'),
    zIndex: 2,
  },
} satisfies Record<string, SxProps<Theme>>;

const shadowPlacement = {
  horizontal: {
    start: {
      background: `linear-gradient(to right, ${SHADOW_COLOR}, transparent)`,
      bottom: 0,
      left: 0,
      top: 0,
      width: SHADOW_SIZE,
    },
    end: {
      background: `linear-gradient(to left, ${SHADOW_COLOR}, transparent)`,
      bottom: 0,
      right: 0,
      top: 0,
      width: SHADOW_SIZE,
    },
  },
  vertical: {
    start: {
      background: `linear-gradient(to bottom, ${SHADOW_COLOR}, transparent)`,
      height: SHADOW_SIZE,
      left: 0,
      right: 0,
      top: 0,
    },
    end: {
      background: `linear-gradient(to top, ${SHADOW_COLOR}, transparent)`,
      bottom: 0,
      height: SHADOW_SIZE,
      left: 0,
      right: 0,
    },
  },
} satisfies Record<Orientation, Record<'start' | 'end', SxProps<Theme>>>;

type Props = Readonly<{
  children?: React.ReactNode;

  /**
   * Scrolling direction. In horizontal mode, the children are laid out in a
   * row.
   */
  orientation?: Orientation;

  sx?: SxProps<Theme>;
}>;

/**
 * Scrollable container that shows subtle shadows at the edges where more
 * content is available by scrolling.
 */
const ScrollableComponentHint = ({
  children,
  orientation = 'vertical',
  sx,
}: Props) => {
  const viewportRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  // The hooks are typed with pre-React 19 ref types that exclude null, but
  // they handle unattached refs correctly
  const { x, y } = useScroll(viewportRef as React.RefObject<HTMLElement>);
  const viewportSize = useResizeObserver({
    ref: viewportRef as React.RefObject<HTMLElement>,
  });
  const contentSize = useResizeObserver({
    ref: contentRef as React.RefObject<HTMLElement>,
  });

  const isHorizontal = orientation === 'horizontal';
  const position = isHorizontal ? x : y;
  const maxPosition = isHorizontal
    ? (contentSize.width ?? 0) - (viewportSize.width ?? 0)
    : (contentSize.height ?? 0) - (viewportSize.height ?? 0);

  const canScrollBackward = position > EPSILON;
  const canScrollForward = position < maxPosition - EPSILON;

  return (
    <Box sx={[styles.root, ...(Array.isArray(sx) ? sx : [sx])]}>
      <Box
        ref={viewportRef}
        sx={isHorizontal ? styles.horizontalViewport : styles.verticalViewport}
      >
        <Box
          ref={contentRef}
          sx={isHorizontal ? styles.horizontalContent : undefined}
        >
          {children}
        </Box>
      </Box>
      <Box
        sx={[
          styles.shadow,
          shadowPlacement[orientation].start,
          { opacity: canScrollBackward ? 1 : 0 },
        ]}
      />
      <Box
        sx={[
          styles.shadow,
          shadowPlacement[orientation].end,
          { opacity: canScrollForward ? 1 : 0 },
        ]}
      />
    </Box>
  );
};

export default ScrollableComponentHint;
