import React, { useEffect, useState } from 'react';

interface SpeedometerProps {
  value: number; // 0 - 100
}

export const Speedometer: React.FC<SpeedometerProps> = ({ value }) => {
  const [animatedValue, setAnimatedValue] = useState(0);

  useEffect(() => {
    // Smooth initial animation trigger
    const timeout = setTimeout(() => {
      setAnimatedValue(value);
    }, 100);
    return () => clearTimeout(timeout);
  }, [value]);

  // Radius of the gauge circle arc is 80. Length = pi * 80 = 251.3
  const radius = 80;
  const strokeLength = Math.PI * radius; // 251.32
  const strokeOffset = strokeLength - (strokeLength * (animatedValue / 100));

  // Calculate rotation angle for needle. 0% is -90deg (pointing left), 100% is 90deg (pointing right)
  const angle = (animatedValue / 100) * 180 - 90;

  // Determine colors based on value
  const gaugeColorClass = 
    animatedValue >= 95 
      ? 'high' 
      : animatedValue >= 90 
        ? 'mid' 
        : 'low';

  return (
    <div className="speedometer-card">
      <svg className="speedometer-svg" viewBox="0 0 200 115" xmlns="http://www.w3.org/2000/svg">
        {/* Grey Background Arc */}
        <path
          className="speedometer-bg"
          d="M 20 100 A 80 80 0 0 1 180 100"
        />
        {/* Active Colored Arc */}
        <path
          className={`speedometer-fill ${gaugeColorClass}`}
          d="M 20 100 A 80 80 0 0 1 180 100"
          strokeDasharray={strokeLength}
          strokeDashoffset={strokeOffset}
        />
        
        {/* Center Pivot Pin */}
        <circle cx="100" cy="100" r="6" fill="var(--md-sys-color-on-surface)" />

        {/* Pointer Needle */}
        <polygon
          className="speedometer-needle"
          points="97,100 100,20 103,100"
          style={{ transform: `rotate(${angle}deg)` }}
        />

        {/* Minimum / Maximum Labels */}
        <text x="20" y="112" fontSize="10" fill="var(--md-sys-color-on-surface-variant)" textAnchor="middle" fontWeight="bold">0%</text>
        <text x="180" y="112" fontSize="10" fill="var(--md-sys-color-on-surface-variant)" textAnchor="middle" fontWeight="bold">100%</text>
      </svg>
      <div className="speedometer-text">{animatedValue}%</div>
      <div className="confidence-label">Consensus Confidence</div>
    </div>
  );
};
