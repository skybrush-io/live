import Box from '@mui/material/Box';
import { useTheme } from '@mui/material/styles';
import { useEffect, useRef } from 'react';

import { isThemeDark } from '@skybrush/app-theme-mui';

import type { Identifier } from '~/utils/collections';

import { LPSScene } from './lps-scene';
import type { Anchor } from './types';

type Props = {
  anchors: Anchor[];
  height: number;

  /** ID of the LPS; the view is reset when it changes. */
  lpsId: Identifier | undefined;
};

/* TODO: rewrite LPSScene in a declarative manner once we start depending on
 * `react-three-fiber` */

/**
 * 3D wireframe view of the local space of a positioning system, showing its
 * anchors.
 */
const LPSAnchorView = ({ anchors, height, lpsId }: Props) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<LPSScene>(undefined);
  const dark = isThemeDark(useTheme());

  useEffect(() => {
    // The container is mounted when the effect runs
    const scene = new LPSScene(containerRef.current!, { dark });
    sceneRef.current = scene;
    return () => {
      scene.dispose();
      sceneRef.current = undefined;
    };
  }, [dark]);

  useEffect(() => {
    sceneRef.current?.setAnchors(anchors);
  }, [anchors, dark]);

  useEffect(() => {
    sceneRef.current?.resetView();
  }, [lpsId, dark]);

  return (
    <Box
      ref={containerRef}
      sx={{
        height,
        overflow: 'hidden',
        position: 'relative',
        '& canvas': { display: 'block' },
      }}
    />
  );
};

export default LPSAnchorView;
