/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';

interface LemonLogoProps {
  className?: string;
  variant?: 'full' | 'mark' | 'horizontal';
  inverted?: boolean;
  size?: 'sm' | 'md' | 'lg' | 'xl';
}

export const LemonMark: React.FC<{ className?: string; color?: string; size?: number }> = ({
  className = '',
  color = '#D4F631',
  size = 32,
}) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`shrink-0 ${className}`}
      aria-label="Lemon Mark"
    >
      {/* Organic Lemon Drop shape with inner dark cutout */}
      <path
        d="M50 94C31.5 94 16 78.5 16 60C16 41 33 22 53 14C51 24 49 32 49 38C66 38 84 53 84 71C84 83.5 73.5 94 60 94H50Z"
        fill={color}
      />
      <circle cx="50" cy="62" r="14" fill="#0A0A0A" />
      {/* Tilted top-right leaf */}
      <path
        d="M58 17C64 7 76 3 86 6C88 16 82 27 71 31C63 32 58 24 58 17Z"
        fill={color}
      />
    </svg>
  );
};

export const LemonLogo: React.FC<LemonLogoProps> = ({
  className = '',
  variant = 'full',
  inverted = false,
  size = 'md',
}) => {
  const accentColor = '#D4F631';
  const textColor = inverted ? '#0A0A0A' : '#FFFFFF';

  if (variant === 'mark') {
    const markSize = size === 'sm' ? 24 : size === 'md' ? 32 : size === 'lg' ? 44 : 56;
    return <LemonMark size={markSize} className={className} />;
  }

  const textSize =
    size === 'sm'
      ? 'text-xl'
      : size === 'md'
      ? 'text-2xl md:text-[28px]'
      : size === 'lg'
      ? 'text-3xl md:text-4xl'
      : 'text-4xl md:text-5xl';

  const subTextSize =
    size === 'sm'
      ? 'text-[8px] tracking-[0.34em]'
      : size === 'md'
      ? 'text-[9px] md:text-[10px] tracking-[0.38em]'
      : size === 'lg'
      ? 'text-[11px] tracking-[0.4em]'
      : 'text-xs tracking-[0.42em]';

  return (
    <div className={`inline-flex flex-col select-none leading-none ${className}`}>
      {/* Brand Name: Lemon */}
      <div className={`flex items-baseline font-bold tracking-tight ${textSize}`}>
        <span style={{ color: textColor }} className="font-extrabold">
          Lem
        </span>
        {/* The 'o' glyph with the vibrant yellow-green leaf */}
        <span className="relative inline-flex items-center justify-center mx-[1.5px] self-center">
          <svg
            className="w-[0.92em] h-[0.92em]"
            viewBox="0 0 100 100"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            {/* Outer citrus circle/droplet */}
            <circle cx="50" cy="58" r="34" fill={accentColor} />
            {/* Center void */}
            <circle cx="50" cy="58" r="14" fill={inverted ? '#FFFFFF' : '#0A0A0A'} />
            {/* Curving leaf emerging from top-right */}
            <path
              d="M52 28C56 12 70 6 82 8C84 20 78 32 66 36C56 36 52 30 52 28Z"
              fill={accentColor}
            />
          </svg>
        </span>
        <span style={{ color: textColor }} className="font-extrabold">
          n
        </span>
        <span
          className="text-[8px] md:text-[9px] font-bold self-start ml-0.5 tracking-normal opacity-50"
          style={{ color: textColor }}
        >
          TM
        </span>
      </div>

      {/* Subtitle: MARKETING with generous letter-spacing */}
      <span
        className={`font-semibold uppercase text-neutral-400 mt-1 ${subTextSize}`}
        style={{ color: inverted ? '#4B5563' : '#9CA3AF' }}
      >
        MARKETING
      </span>
    </div>
  );
};

