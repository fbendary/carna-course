import React from 'react';
import { AbsoluteFill, Audio, Series, staticFile } from 'remotion';
import { Stage } from './ds';
import { SCENES } from './timing';
import { SCENE_COMPONENTS } from './scenes';

export const M1_5Video: React.FC = () => (
  <AbsoluteFill>
    <Stage>
      <Series>
        {SCENES.map((scene) => {
          const Scene = SCENE_COMPONENTS[scene.key];
          return (
            <Series.Sequence key={scene.key} durationInFrames={scene.durationInFrames}>
              {Scene ? <Scene /> : null}
            </Series.Sequence>
          );
        })}
      </Series>
    </Stage>
    <Audio src={staticFile('m1_5/audio.mp3')} />
  </AbsoluteFill>
);
