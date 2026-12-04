// Product on one side (~62% of the width), explainer panel on the other.
import React from 'react';
import { layout, type Rect } from '../layout';

export const Split: React.FC<{
  facecam: boolean;
  side?: 'left' | 'right'; // where the product goes
  ratio?: number;
  product: (rect: Rect) => React.ReactNode;
  panel: React.ReactNode;
}> = ({ facecam, side = 'left', ratio = 0.62, product, panel }) => {
  const { productRect, panelRect } = layout.split({ side, ratio, facecam });
  return (
    <>
      {product(productRect)}
      <div style={{ position: 'absolute', left: panelRect.x, top: panelRect.y, width: panelRect.w, height: panelRect.h, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 28 }}>
        {panel}
      </div>
    </>
  );
};
