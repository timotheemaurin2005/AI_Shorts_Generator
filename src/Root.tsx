import React from 'react';
import {Composition} from 'remotion';
import {MyComposition, myCompSchema} from './Composition';


export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="MyComposition"
        component={MyComposition}
        durationInFrames={1260}
        fps={30}
        width={1080}
        height={1920}
        schema={myCompSchema}
        defaultProps={{
          titleText: 'GPT-5.4 — Your Mouse is Now Obsolete',
        }}
      />
    </>
  );
};
