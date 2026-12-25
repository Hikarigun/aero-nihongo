import React from 'react';
import type { AeroTheme } from '../types';

interface AeroBackdropProps {
  theme: AeroTheme;
  bubblesEnabled: boolean;
}

const BUBBLES = [
  { left: '6%', size: 46, dur: 19, delay: 0 },
  { left: '16%', size: 24, dur: 14, delay: 4 },
  { left: '28%', size: 62, dur: 24, delay: 2 },
  { left: '42%', size: 30, dur: 16, delay: 7 },
  { left: '58%', size: 52, dur: 21, delay: 1 },
  { left: '72%', size: 26, dur: 15, delay: 5 },
  { left: '84%', size: 68, dur: 25, delay: 3 },
  { left: '92%', size: 34, dur: 17, delay: 8 },
];

export const AeroBackdrop: React.FC<AeroBackdropProps> = ({ theme, bubblesEnabled }) => {
  const skyStyle: React.CSSProperties | undefined =
    theme === 'vista-sky'
      ? {
          backgroundImage:
            'radial-gradient(circle at 14% 12%, rgba(255, 255, 235, 0.45) 0%, rgba(255, 255, 255, 0) 36%), linear-gradient(180deg, rgba(0, 128, 214, 0.14) 0%, rgba(255, 255, 255, 0.04) 55%, rgba(45, 168, 52, 0.14) 100%), url("./images/aero-sky.jpg")',
        }
      : undefined;

  return (
    <div className={`aero-backdrop theme-${theme}`} style={skyStyle} aria-hidden="true">
      <div className="aero-aurora-ribbon" />
      {bubblesEnabled &&
        BUBBLES.map((b, idx) => (
          <div
            key={idx}
            className="aero-bubble"
            style={{
              left: b.left,
              width: b.size,
              height: b.size,
              animationDuration: `${b.dur}s`,
              animationDelay: `-${b.delay}s`,
            }}
          />
        ))}
    </div>
  );
};
