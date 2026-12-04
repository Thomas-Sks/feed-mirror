// One 16:9 composition (1920x1080) from the storyboard.
import React from 'react';
import { Composition } from 'remotion';
import { ProductVideo } from './ProductVideo';
import { storyboard } from './storyboard';
import { placeScenes } from './lib/timeline';
import { layout } from './layout';

export const COMPOSITION_ID = 'Video';

export const Root: React.FC = () => (
  <Composition
    id={COMPOSITION_ID}
    component={ProductVideo}
    width={layout.width}
    height={layout.height}
    fps={storyboard.fps}
    durationInFrames={placeScenes(storyboard.scenes, storyboard.fps).total}
    defaultProps={{ storyboard, debug: false }}
  />
);
