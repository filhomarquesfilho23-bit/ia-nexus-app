import React from 'react';
import { ROBOT_AVATARS, CATEGORY_ROBOT_AVATARS } from '../utils/robotAvatars';

export interface RobotEyeColorTheme {
  name: string;
  hex: string;
  rgb: string;
  hueDeg: number;
}

export const ROBOT_EYE_PALETTE: RobotEyeColorTheme[] = [
  { name: 'cyan', hex: '#00e5ff', rgb: '0, 229, 255', hueDeg: 0 },
  { name: 'magenta', hex: '#ff2e93', rgb: '255, 46, 147', hueDeg: 145 },
  { name: 'emerald', hex: '#22ff88', rgb: '34, 255, 136', hueDeg: -42 },
  { name: 'gold', hex: '#ffb800', rgb: '255, 184, 0', hueDeg: -145 },
  { name: 'violet', hex: '#a855f7', rgb: '168, 85, 247', hueDeg: 85 },
  { name: 'crimson', hex: '#ff4d5a', rgb: '255, 77, 90', hueDeg: 172 },
  { name: 'lime', hex: '#a3e635', rgb: '163, 230, 53', hueDeg: -95 },
  { name: 'plasma', hex: '#ff6b2b', rgb: '255, 107, 43', hueDeg: -162 },
  { name: 'orchid', hex: '#e879f9', rgb: '232, 121, 249', hueDeg: 116 },
  { name: 'sky', hex: '#38bdf8', rgb: '56, 189, 248', hueDeg: 22 },
  { name: 'mint', hex: '#2dd4bf', rgb: '45, 212, 191', hueDeg: -18 },
  { name: 'indigo', hex: '#818cf8', rgb: '129, 140, 248', hueDeg: 58 },
  { name: 'solar', hex: '#facc15', rgb: '250, 204, 21', hueDeg: -128 },
  { name: 'coral', hex: '#fb7185', rgb: '251, 113, 133', hueDeg: 160 },
  { name: 'matrix', hex: '#4ade80', rgb: '74, 222, 128', hueDeg: -58 },
  { name: 'astral', hex: '#c084fc', rgb: '192, 132, 252', hueDeg: 98 },
];

interface EyeSpot {
  x: number;
  y: number;
  w: number;
  h: number;
}

function getEyePositionsForRobot(src: string): EyeSpot[] {
  // ROBOT_AVATARS order: [aiCore, cyberVision, codeSentinel, shieldGuard, creativeBot, quantumUnit]
  if (src === ROBOT_AVATARS[0]) {
    return [
      { x: 42, y: 37, w: 14, h: 7 },
      { x: 58, y: 37, w: 14, h: 7 },
    ];
  }
  if (src === ROBOT_AVATARS[1]) {
    return [
      { x: 53, y: 36, w: 15, h: 12 },
      { x: 74, y: 38, w: 14, h: 12 },
    ];
  }
  if (src === ROBOT_AVATARS[2]) {
    return [
      { x: 44, y: 28, w: 12, h: 8 },
      { x: 56, y: 28, w: 12, h: 8 },
    ];
  }
  if (src === ROBOT_AVATARS[3]) {
    return [
      { x: 44, y: 27, w: 12, h: 8 },
      { x: 56, y: 27, w: 12, h: 8 },
    ];
  }
  if (src === ROBOT_AVATARS[4]) {
    return [
      { x: 47, y: 26, w: 11, h: 11 },
      { x: 57, y: 26, w: 11, h: 11 },
    ];
  }
  if (src === ROBOT_AVATARS[5]) {
    return [
      { x: 42, y: 30, w: 12, h: 9 },
      { x: 58, y: 30, w: 12, h: 9 },
    ];
  }

  // CATEGORY_ROBOT_AVATARS order: [drone, mecha, audio, analyst, builder, astra]
  if (src === CATEGORY_ROBOT_AVATARS[0]) {
    return [{ x: 50, y: 50, w: 28, h: 28 }];
  }
  if (src === CATEGORY_ROBOT_AVATARS[1]) {
    return [
      { x: 38, y: 49, w: 18, h: 10 },
      { x: 62, y: 49, w: 18, h: 10 },
    ];
  }
  if (src === CATEGORY_ROBOT_AVATARS[2]) {
    return [{ x: 50, y: 42, w: 36, h: 14 }];
  }
  if (src === CATEGORY_ROBOT_AVATARS[3]) {
    return [{ x: 50, y: 50, w: 22, h: 22 }];
  }
  if (src === CATEGORY_ROBOT_AVATARS[4]) {
    return [
      { x: 47, y: 16, w: 9, h: 6 },
      { x: 53, y: 16, w: 9, h: 6 },
    ];
  }
  if (src === CATEGORY_ROBOT_AVATARS[5]) {
    return [
      { x: 42, y: 30, w: 12, h: 9 },
      { x: 58, y: 30, w: 12, h: 9 },
    ];
  }

  // Default fallback eyes
  return [
    { x: 43, y: 33, w: 12, h: 8 },
    { x: 57, y: 33, w: 12, h: 8 },
  ];
}

export function getRobotEyeTheme(index: number): RobotEyeColorTheme {
  const safeIdx = Math.abs(index) % ROBOT_EYE_PALETTE.length;
  return ROBOT_EYE_PALETTE[safeIdx];
}

interface BlinkingRobotAvatarProps {
  src: string;
  alt: string;
  colorIndex: number;
  className?: string;
  imgClassName?: string;
  loading?: 'eager' | 'lazy';
}

export const BlinkingRobotAvatar: React.FC<BlinkingRobotAvatarProps> = ({
  src,
  alt,
  colorIndex,
  className = 'w-9 h-9',
  imgClassName = 'object-cover',
  loading = 'lazy',
}) => {
  const theme = getRobotEyeTheme(colorIndex);
  const eyes = getEyePositionsForRobot(src);

  // Staggered natural blink timing so every robot blinks independently
  const blinkDuration = 2.7 + ((colorIndex * 7) % 15) * 0.14;
  const blinkDelay = ((colorIndex * 1.17) % 3.4).toFixed(2);

  return (
    <div
      className={`relative rounded-full overflow-hidden bg-black shrink-0 border-2 transition-all duration-300 ${className}`}
      style={{
        borderColor: `rgba(${theme.rgb}, 0.85)`,
        boxShadow: `0 0 14px rgba(${theme.rgb}, 0.42)`,
      }}
    >
      <img
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        loading={loading}
        className={`w-full h-full select-none group-hover:scale-110 transition-transform duration-300 ${imgClassName}`}
        style={{
          filter: `hue-rotate(${theme.hueDeg}deg) saturate(1.65) brightness(1.06)`,
        }}
      />

      {/* Glowing Colored Blinking Eyes Overlay */}
      {eyes.map((eye, i) => (
        <React.Fragment key={i}>
          {/* Radiant Colored Eye Core that pulses & shuts off on blink */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 rounded-full animate-robot-eye-glow"
            style={{
              left: `${eye.x}%`,
              top: `${eye.y}%`,
              width: `${eye.w}%`,
              height: `${eye.h}%`,
              background: `radial-gradient(circle, #ffffff 10%, ${theme.hex} 52%, transparent 82%)`,
              boxShadow: `0 0 8px 2px rgba(${theme.rgb}, 0.95)`,
              animationDuration: `${blinkDuration}s`,
              animationDelay: `${blinkDelay}s`,
            }}
          />
          {/* Dark Eyelid Shutter that visibly blinks shut and opens */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#030712] animate-robot-eyelid"
            style={{
              left: `${eye.x}%`,
              top: `${eye.y}%`,
              width: `${eye.w * 1.15}%`,
              height: `${eye.h * 1.25}%`,
              animationDuration: `${blinkDuration}s`,
              animationDelay: `${blinkDelay}s`,
            }}
          />
        </React.Fragment>
      ))}
    </div>
  );
};
