
import React, { useRef, useEffect, useState, useCallback } from 'react';
import { SentenceSegment } from '../types';

interface VideoPlayerProps {
  url: string;
  currentSegment: SentenceSegment | null;
  onTimeUpdate?: (time: number) => void;
  onPauseAtEnd?: () => void;
  onLoadedMetadata?: (duration: number) => void;
}

const VideoPlayer: React.FC<VideoPlayerProps> = ({ 
  url, 
  currentSegment, 
  onTimeUpdate,
  onPauseAtEnd,
  onLoadedMetadata
}) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);

  // Jump to segment start when it changes
  useEffect(() => {
    if (videoRef.current && currentSegment) {
      videoRef.current.currentTime = currentSegment.startTime;
      videoRef.current.play();
      setIsPlaying(true);
    }
  }, [currentSegment]);

  const handleTimeUpdate = useCallback(() => {
    if (!videoRef.current) return;
    const currentTime = videoRef.current.currentTime;
    
    if (onTimeUpdate) {
      onTimeUpdate(currentTime);
    }

    if (currentSegment && currentTime >= currentSegment.endTime) {
      videoRef.current.pause();
      setIsPlaying(false);
      if (onPauseAtEnd) {
        onPauseAtEnd();
      }
    }
  }, [currentSegment, onTimeUpdate, onPauseAtEnd]);

  return (
    <div className="relative w-full aspect-video bg-black rounded-xl overflow-hidden shadow-2xl group">
      <video
        ref={videoRef}
        src={url}
        className="w-full h-full"
        onTimeUpdate={handleTimeUpdate}
        onLoadedMetadata={(e) => onLoadedMetadata?.((e.target as HTMLVideoElement).duration)}
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        controls
      />
      {!currentSegment && !isPlaying && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/40 backdrop-blur-sm pointer-events-none">
          <p className="text-white text-lg font-medium">Select a sentence to start shadowing</p>
        </div>
      )}
    </div>
  );
};

export default VideoPlayer;
