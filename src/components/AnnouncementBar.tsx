import React from 'react';
import { ANNOUNCEMENTS } from '../data/brand';

export interface AnnouncementConfig {
  enabled: boolean;
  speedSeconds: number;
  messages: string[];
}

export const DEFAULT_ANNOUNCEMENT_CONFIG: AnnouncementConfig = {
  enabled: true,
  speedSeconds: 26,
  messages: [...ANNOUNCEMENTS],
};

interface AnnouncementBarProps {
  config?: AnnouncementConfig;
}

export const AnnouncementBar: React.FC<AnnouncementBarProps> = ({
  config = DEFAULT_ANNOUNCEMENT_CONFIG,
}) => {
  const activeMessages = config.messages.map((m) => m.trim()).filter(Boolean);
  if (!config.enabled || activeMessages.length === 0) return null;

  // Ensure enough repetitions for a seamless infinite marquee regardless of message count
  const repeatCount = activeMessages.length === 1 ? 8 : activeMessages.length === 2 ? 6 : 4;
  const loopItems: string[] = [];
  for (let i = 0; i < repeatCount; i++) {
    loopItems.push(...activeMessages);
  }

  return (
    <div className="announcement-bar" role="region" aria-label="Store announcements">
      <div
        className="announcement-track"
        style={{ animationDuration: `${config.speedSeconds}s` }}
      >
        {loopItems.map((text, idx) => (
          <span key={idx} className="announcement-item">
            {text}
          </span>
        ))}
      </div>
    </div>
  );
};
