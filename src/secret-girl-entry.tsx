import React from 'react';
import { Composition, registerRoot } from 'remotion';
import './engine/fonts';
import { secretGirl } from './episodes/secret-girl';

const SecretGirlRoot: React.FC = () => (
  <>
    <Composition
      id={secretGirl.id}
      component={secretGirl.Main}
      durationInFrames={secretGirl.total}
      fps={secretGirl.fps}
      width={secretGirl.width}
      height={secretGirl.height}
    />
    <Composition
      id={`${secretGirl.id}Board`}
      component={secretGirl.Board}
      durationInFrames={secretGirl.shotCount}
      fps={secretGirl.fps}
      width={secretGirl.width}
      height={secretGirl.height}
    />
  </>
);

registerRoot(SecretGirlRoot);
