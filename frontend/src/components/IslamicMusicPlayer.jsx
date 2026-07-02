
import React, { useState, useRef, useEffect } from 'react';
import { Play, Pause, SkipBack, SkipForward, Volume2, VolumeX, Music } from 'lucide-react';

const tracks = [
  { title: "Surah Al-Fatiha (Recitation)", src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3" },
  { title: "Adzan Makkah", src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3" },
  { title: "Nasheed - Tala'al Badru", src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3" },
  { title: "Surah Ar-Rahman", src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3" },
  { title: "Dzikir & Doa", src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3" }
];

const IslamicMusicPlayer = () => {
  const [currentTrack, setCurrentTrack] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(0.5);
  const [isMuted, setIsMuted] = useState(false);
  
  const audioRef = useRef(null);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = isMuted ? 0 : volume;
    }
  }, [volume, isMuted]);

  useEffect(() => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.play().catch(e => console.log("Audio play blocked", e));
      } else {
        audioRef.current.pause();
      }
    }
  }, [isPlaying, currentTrack]);

  const togglePlay = () => setIsPlaying(!isPlaying);

  const handleNext = () => {
    setCurrentTrack((prev) => (prev + 1) % tracks.length);
  };

  const handlePrev = () => {
    setCurrentTrack((prev) => (prev - 1 + tracks.length) % tracks.length);
  };

  const toggleMute = () => setIsMuted(!isMuted);

  const handleVolumeChange = (e) => {
    setVolume(parseFloat(e.target.value));
    if (isMuted) setIsMuted(false);
  };

  const handleEnded = () => {
    handleNext();
  };

  return (
    <div className="flex items-center gap-4 bg-white/5 border border-white/10 rounded-2xl p-3 backdrop-blur-sm w-full max-w-md">
      <audio 
        ref={audioRef} 
        src={tracks[currentTrack].src} 
        onEnded={handleEnded}
      />
      
      <div className="w-10 h-10 bg-[hsl(var(--primary))]/20 rounded-xl flex items-center justify-center shrink-0">
        <Music className="w-5 h-5 text-[hsl(var(--primary))]" />
      </div>
      
      <div className="flex-1 min-w-0">
        <p className="text-white text-xs font-semibold truncate leading-tight mb-1">
          {tracks[currentTrack].title}
        </p>
        <div className="flex items-center gap-3">
          <button onClick={handlePrev} className="text-white/60 hover:text-white transition-colors" aria-label="Previous">
            <SkipBack className="w-3.5 h-3.5" />
          </button>
          <button onClick={togglePlay} className="text-[hsl(var(--primary))] hover:brightness-110 transition-colors" aria-label={isPlaying ? "Pause" : "Play"}>
            {isPlaying ? <Pause className="w-4 h-4 fill-current" /> : <Play className="w-4 h-4 fill-current" />}
          </button>
          <button onClick={handleNext} className="text-white/60 hover:text-white transition-colors" aria-label="Next">
            <SkipForward className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      <div className="flex items-center gap-2 border-l border-white/10 pl-4 shrink-0">
        <button onClick={toggleMute} className="text-white/60 hover:text-white transition-colors" aria-label="Mute/Unmute">
          {isMuted || volume === 0 ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
        </button>
        <input 
          type="range" 
          min="0" 
          max="1" 
          step="0.01" 
          value={isMuted ? 0 : volume} 
          onChange={handleVolumeChange}
          className="w-16 h-1 bg-white/20 rounded-lg appearance-none cursor-pointer accent-[hsl(var(--primary))]"
          aria-label="Volume"
        />
      </div>
    </div>
  );
};

export default IslamicMusicPlayer;
