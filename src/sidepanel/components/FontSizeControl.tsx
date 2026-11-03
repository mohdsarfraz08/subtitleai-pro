/**
 * @file src/sidepanel/components/FontSizeControl.tsx
 * @description Slider control for subtitle overlay font size.
 */

import React from 'react';

interface Props {
  value: number;
  onChange: (size: number) => void;
}

export default function FontSizeControl({ value, onChange }: Props) {
  return (
    <div className="font-size-control">
      <div className="font-size-row">
        <span className="font-size-label">A</span>
        <input
          type="range"
          min={12}
          max={36}
          step={1}
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          className="slider"
        />
        <span className="font-size-label large">A</span>
      </div>
      <p className="font-size-value">{value}px</p>
    </div>
  );
}

