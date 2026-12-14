import React from 'react';
import { CollectionSlug } from '../data/products';

/**
 * Official KROMA STUDIO brand logo.
 * Automatically uses the white+indigo version on dark surfaces and the
 * black+indigo version on light surfaces.
 */
export const KromaLogo: React.FC<{
  surface?: 'dark' | 'light';
  className?: string;
  width?: number;
}> = ({ surface = 'dark', className = '', width }) => (
  <img
    src={surface === 'light' ? '/kroma-logo-light.png' : '/kroma-logo-dark.png'}
    alt="KROMA STUDIO"
    draggable={false}
    className={className}
    style={width ? { width, height: 'auto', objectFit: 'contain' } : { height: 'auto', objectFit: 'contain' }}
  />
);

/** Backwards-compatible exports mapped to the official KROMA STUDIO logo */
export const KromaSportsWordmark: React.FC<{
  variant?: CollectionSlug;
  label?: string;
  className?: string;
}> = ({ className = '' }) => <KromaLogo surface="dark" className={className} />;

export const KromaCircleEmblem: React.FC<{
  color?: string;
  size?: number;
  className?: string;
}> = ({ color = '#ffffff', size = 140, className = '' }) => {
  const isLightSurface =
    color.toLowerCase() === '#000000' || color.toLowerCase() === '#000';
  return (
    <KromaLogo
      surface={isLightSurface ? 'light' : 'dark'}
      width={size}
      className={className}
    />
  );
};
