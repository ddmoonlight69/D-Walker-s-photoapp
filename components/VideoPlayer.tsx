
import React, { forwardRef } from 'react';

interface VideoPlayerProps {
  src: string;
}

export const VideoPlayer = forwardRef<HTMLVideoElement, VideoPlayerProps>(({ src }, ref) => {
  return (
    <video
      ref={ref}
      src={src}
      controls
      autoPlay
      loop
      muted
      playsInline
      className="w-full h-full object-contain rounded-lg"
    >
      Your browser does not support the video tag.
    </video>
  );
});

VideoPlayer.displayName = 'VideoPlayer';
