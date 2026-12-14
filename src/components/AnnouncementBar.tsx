import React from 'react';
import { ANNOUNCEMENTS } from '../data/brand';

export const AnnouncementBar: React.FC = () => {
  // Duplicate items so the marquee scrolls seamlessly with zero gap
  const loopItems = [...ANNOUNCEMENTS, ...ANNOUNCEMENTS, ...ANNOUNCEMENTS, ...ANNOUNCEMENTS];

  return (
    <div className="announcement-bar" role="region" aria-label="Store announcements">
      <div className="announcement-track">
        {loopItems.map((text, idx) => (
          <span key={idx} className="announcement-item">
            {text}
          </span>
        ))}
      </div>
    </div>
  );
};
