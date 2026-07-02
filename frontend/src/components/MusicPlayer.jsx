import React, { useState } from 'react';
import { Play, Pause, Volume2, VolumeX, Music } from 'lucide-react';

const MusicPlayer = () => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [volume, setVolume] = useState(50);

  const togglePlay = () => setIsPlaying(!isPlaying);
  const toggleMute = () => setIsMuted(!isMuted);

  return (
    <div className="flex items-center gap-3 bg-[hsl(var(--dark-brown))/0.5] rounded-full border border-[hsl(var(--gold))/0.3] px-3 py-1.5 shadow-inner">
      <div className="w-6 h-6 rounded-full bg-[hsl(var(--gold))/0.2] flex items-center justify-center text-[hsl(var(--gold))]">
        <Music className="w-3 h-3" />
      </div>
      
      <button 
        onClick={togglePlay}
        className="text-[hsl(var(--cream))] hover:text-[hsl(var(--gold))] transition-colors focus:outline-none"
      >
        {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 ml-0.5" />}
      </button>

      <div className="hidden lg:flex items-center gap-2 group">
        <button onClick={toggleMute} className="text-[hsl(var(--cream))] hover:text-[hsl(var(--gold))] transition-colors">
          {isMuted || volume === 0 ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
        </button>
        <input 
          type="range" 
          min="0" max="100" 
          value={isMuted ? 0 : volume}
          onChange={(e) => {
            setVolume(parseInt(e.target.value));
            if (e.target.value > 0) setIsMuted(false);
          }}
          className="w-16 h-1 bg-[hsl(var(--gold))/0.3] rounded-lg appearance-none cursor-pointer accent-[hsl(var(--gold))] opacity-70 group-hover:opacity-100 transition-opacity"
        />
      </div>
    </div>
  );
};

export default MusicPlayer;