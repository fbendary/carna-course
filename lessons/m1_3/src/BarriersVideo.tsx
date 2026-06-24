import React from 'react';
import { AbsoluteFill, Audio, Series, staticFile } from 'remotion';
import { Stage } from './ds';
import { SCENES } from './timing';
import { SCENE_COMPONENTS } from './scenes';

export const BarriersVideo: React.FC = () => {
  return (
    <AbsoluteFill>
      <Stage>
        <Series>
          {SCENES.map((scene) => {
            const Scene = SCENE_COMPONENTS[scene.key];
            return (
              <Series.Sequence key={scene.key} durationInFrames={scene.durationInFrames}>
                <Scene />
              </Series.Sequence>
            );
          })}
        </Series>
      </Stage>
      <Audio src={staticFile('m1_3/audio.mp3')} />
    </AbsoluteFill>
  );
};
