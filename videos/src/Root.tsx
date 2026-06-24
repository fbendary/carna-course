import React from 'react';
import { Composition } from 'remotion';
import { VIDEOS } from './registry';

export const Root: React.FC = () => {
  return (
    <>
      {VIDEOS.map((v) => (
        <Composition
          key={v.id}
          id={v.id}
          component={v.component}
          durationInFrames={v.durationInFrames}
          fps={v.fps}
          width={v.width}
          height={v.height}
        />
      ))}
    </>
  );
};
