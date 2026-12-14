import React from 'react';
import { CollectionSlug } from '../data/products';

/**
 * Aggressive chrome/crimson kinetic wide wordmark logo matching the exact
 * visual silhouette of the H-STAR SPORTS header mark on hellstar.com/collections/sports.
 */
export const KromaSportsWordmark: React.FC<{
  variant?: CollectionSlug;
  className?: string;
}> = ({ variant = 'sports', className = '' }) => {
  const sublabel =
    variant === 'sports'
      ? 'S  P  O  R  T  S'
      : variant === 'capsule'
        ? 'C  A  P  S  U  L  E'
        : 'S  T  U  D  I  O  S';

  return (
    <svg
      viewBox="0 0 340 62"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label={`KROMA ${variant.toUpperCase()}`}
    >
      <defs>
        <linearGradient id="kromaCrimson" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#ff2a3c" />
          <stop offset="48%" stopColor="#d01a28" />
          <stop offset="100%" stopColor="#ff4655" />
        </linearGradient>
        <linearGradient id="kromaChrome" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="48%" stopColor="#c9d0da" />
          <stop offset="55%" stopColor="#6f7682" />
          <stop offset="100%" stopColor="#eef2f7" />
        </linearGradient>
      </defs>

      {/* Aggressive sweeping kinetic blade / star slash on left (mirroring H-STAR swoosh) */}
      <path
        d="M8 52C36 33 78 21 132 18C94 26 60 36 34 54L8 52Z"
        fill="url(#kromaCrimson)"
      />
      <path
        d="M18 24L138 11C106 18 76 23 30 33L18 24Z"
        fill="url(#kromaChrome)"
      />
      <path
        d="M52 8L68 20L96 9L76 26L92 44L64 31L36 46L56 26L52 8Z"
        fill="url(#kromaCrimson)"
      />
      <path
        d="M58 14L68 22L84 15L72 25L80 35L65 28L49 36L60 25L58 14Z"
        fill="url(#kromaChrome)"
      />

      {/* Wide italic aggressive wordmark: KROMA */}
      <text
        x="118"
        y="34"
        fill="url(#kromaCrimson)"
        fontFamily="'Instrument Sans', Helvetica, Arial, sans-serif"
        fontWeight="700"
        fontStyle="italic"
        fontSize="30"
        letterSpacing="6"
        transform="skewX(-12)"
      >
        KROMA
      </text>
      <text
        x="117"
        y="33"
        fill="none"
        stroke="url(#kromaChrome)"
        strokeWidth="0.9"
        fontFamily="'Instrument Sans', Helvetica, Arial, sans-serif"
        fontWeight="700"
        fontStyle="italic"
        fontSize="30"
        letterSpacing="6"
        transform="skewX(-12)"
      >
        KROMA
      </text>

      {/* Registered mark */}
      <text
        x="292"
        y="17"
        fill="#d02e2e"
        fontFamily="Helvetica, Arial, sans-serif"
        fontSize="8"
        fontWeight="700"
      >
        ®
      </text>

      {/* Spaced sub-label: S P O R T S */}
      <text
        x="126"
        y="50"
        fill="#e6e6e6"
        fontFamily="'Quantico', Helvetica, Arial, sans-serif"
        fontWeight="700"
        fontSize="10.5"
        letterSpacing="4.5"
      >
        {sublabel}
      </text>
    </svg>
  );
};

/**
 * Circular bold street-emblem mark (used in black on the white PDP header,
 * white on the black footer, and faint watermark in the Size Guide drawer).
 */
export const KromaCircleEmblem: React.FC<{
  color?: string;
  size?: number;
  className?: string;
}> = ({ color = '#ffffff', size = 70, className = '' }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 120 120"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-label="KROMA Emblem"
  >
    {/* Thick outer ring */}
    <circle cx="60" cy="60" r="54" stroke={color} strokeWidth="6.5" />

    {/* Four-point cyber star top-left */}
    <path
      d="M32 23L35.2 31.8L44 35L35.2 38.2L32 47L28.8 38.2L20 35L28.8 31.8L32 23Z"
      fill={color}
    />

    {/* Kinetic flame-blade K prism silhouette */}
    <path
      d="M44 26H56V54L78 27C85 26 92 24 98 28C90 32 84 37 78 44L68 56L99 88C91 91 83 92 75 88L58 67L56 70V94H44V26Z"
      fill={color}
    />

    {/* Trailing speed-flame wisps right side */}
    <path
      d="M78 49C88 47 96 44 103 48C96 52 89 55 81 56L78 49Z"
      fill={color}
    />
    <path
      d="M84 62C93 60 100 59 105 63C98 66 91 68 83 68L84 62Z"
      fill={color}
    />
    <path
      d="M27 72C31 66 36 63 40 62V86C34 84 29 79 27 72Z"
      fill={color}
    />
  </svg>
);
