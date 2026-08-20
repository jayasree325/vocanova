import React, { useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { sound } from '../../lib/sound';

interface AudioButtonProps {
  word: string;
  audioUrl?: string;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

export const AudioButton: React.FC<AudioButtonProps> = ({
  word,
  audioUrl,
  className = '',
  size = 'md'
}) => {
  const [isPlaying, setIsPlaying] = useState(false);

  const handlePlay = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsPlaying(true);

    if (audioUrl) {
      const audio = new Audio(audioUrl);
      audio.play().catch(() => {
        // Fallback to speech synthesis
        sound.speakWord(word);
      }).finally(() => {
        setTimeout(() => setIsPlaying(false), 1200);
      });
    } else {
      sound.speakWord(word);
      setTimeout(() => setIsPlaying(false), 1200);
    }
  };

  const sizeClasses = {
    sm: 'p-1.5 text-xs',
    md: 'p-2 text-sm',
    lg: 'p-3 text-base'
  };

  const iconSizes = {
    sm: 14,
    md: 18,
    lg: 22
  };

  return (
    <button
      type="button"
      onClick={handlePlay}
      title={`Listen to pronunciation of ${word}`}
      className={`inline-flex items-center justify-center rounded-full bg-primary-500/10 hover:bg-primary-500/20 text-primary-400 hover:text-primary-300 transition-all border border-primary-500/20 active:scale-95 ${sizeClasses[size]} ${className}`}
    >
      {isPlaying ? (
        <Volume2 size={iconSizes[size]} className="animate-pulse text-secondary-400" />
      ) : (
        <Volume2 size={iconSizes[size]} />
      )}
    </button>
  );
};
