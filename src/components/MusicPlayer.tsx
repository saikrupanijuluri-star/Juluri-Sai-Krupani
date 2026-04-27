import React, { useState, useRef, useEffect } from 'react';
import { Play, Pause, SkipForward, SkipBack, Volume2, VolumeX, Music } from 'lucide-react';

const TRACKS = [
  {
    id: 1,
    title: "Cybernetic Horizon",
    artist: "AI Gen: Alpha",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3",
    duration: "6:12"
  },
  {
    id: 2,
    title: "Neon Pulse Drift",
    artist: "AI Gen: Beta",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-9.mp3",
    duration: "4:00"
  },
  {
    id: 3,
    title: "Synaptic Override",
    artist: "AI Gen: Gamma",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-13.mp3",
    duration: "3:40"
  }
];

export default function MusicPlayer() {
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(1);
  const [isMuted, setIsMuted] = useState(false);
  const [volume, setVolume] = useState(0.5);

  const audioRef = useRef<HTMLAudioElement>(null);
  
  const currentTrack = TRACKS[currentTrackIndex];

  useEffect(() => {
    if (audioRef.current) {
        audioRef.current.volume = volume;
    }
  }, [volume]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    if (isPlaying) {
      audio.play().catch(e => {
          console.log("Autoplay blocked or audio failed to load: ", e);
          setIsPlaying(false);
      });
    } else {
      audio.pause();
    }
  }, [isPlaying, currentTrackIndex]);

  const togglePlay = () => setIsPlaying(!isPlaying);

  const handleNext = () => {
    setCurrentTrackIndex((prev) => (prev + 1) % TRACKS.length);
  };

  const handlePrev = () => {
    setCurrentTrackIndex((prev) => (prev - 1 + TRACKS.length) % TRACKS.length);
  };

  const onTimeUpdate = () => {
    if (audioRef.current) {
      setCurrentTime(audioRef.current.currentTime);
      // Wait for loadedmetadata to set proper duration, but safety check here:
      if (audioRef.current.duration && !isNaN(audioRef.current.duration)) {
        setDuration(audioRef.current.duration);
      }
    }
  };

  const onEnded = () => {
    handleNext();
  };

  const formatTime = (time: number) => {
    if (isNaN(time)) return "0:00";
    const min = Math.floor(time / 60);
    const sec = Math.floor(time % 60);
    return `${min}:${sec.toString().padStart(2, '0')}`;
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = Number(e.target.value);
    if (audioRef.current) {
      audioRef.current.currentTime = val;
      setCurrentTime(val);
    }
  };

  const toggleMute = () => {
    if (audioRef.current) {
      audioRef.current.muted = !isMuted;
      setIsMuted(!isMuted);
    }
  };

  const handleVolume = (e: React.ChangeEvent<HTMLInputElement>) => {
     setVolume(Number(e.target.value));
     if (isMuted) toggleMute();
  };

  return (
    <div className="w-full flex-col font-sans">
      <audio
        ref={audioRef}
        src={currentTrack.url}
        onTimeUpdate={onTimeUpdate}
        onEnded={onEnded}
        onLoadedMetadata={onTimeUpdate}
      />
      
      {/* Header / Title */}
      <div className="flex flex-col mb-6">
        <div className="aspect-square w-full rounded-xl bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 relative overflow-hidden group mb-4">
          <div className="absolute inset-0 bg-black/20" />
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-24 h-24 border-2 border-white/30 rounded-full flex items-center justify-center">
              <div className="w-16 h-16 bg-white/10 backdrop-blur-sm rounded-full flex items-center justify-center">
                 <Music size={24} className="text-white/80" />
              </div>
            </div>
          </div>
        </div>
        
        <div className="text-center mb-2">
           <h2 className="font-bold text-lg leading-tight text-white">
             {currentTrack.title}
           </h2>
           <p className="text-cyan-400 text-sm">{currentTrack.artist}</p>
        </div>
      </div>

      {/* Visualizer stub */}
      <div className="flex justify-center gap-1 items-end h-8 mb-6">
          {[1, 2, 3, 4, 5, 6, 7].map((bar) => (
              <div 
                  key={bar} 
                  className="w-1.5 bg-fuchsia-500 rounded-t-sm"
                  style={{ 
                      height: isPlaying ? `${Math.max(20, Math.random() * 100)}%` : '20%',
                      transition: 'height 0.2s ease',
                      boxShadow: isPlaying ? '0 0 5px #d946ef' : 'none'
                  }}
              />
          ))}
      </div>

      {/* Progress Bar */}
      <div className="mb-6 flex flex-col gap-2">
         <input 
            type="range"
            min={0}
            max={duration || 100}
            value={currentTime}
            onChange={handleSeek}
            className="w-full h-1 bg-slate-800 rounded-full appearance-none cursor-pointer accent-white"
            style={{
               background: `linear-gradient(to right, #fff ${(currentTime / duration) * 100}%, #1e293b ${(currentTime / duration) * 100}%)`
            }}
         />
         <div className="flex justify-between text-[10px] font-mono text-slate-500">
             <span>{formatTime(currentTime)}</span>
             <span>{formatTime(duration)}</span>
         </div>
      </div>

      {/* Controls */}
      <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-4">
              <button 
                onClick={handlePrev} 
                className="text-slate-400 hover:text-white transition-colors"
                aria-label="Previous Track"
              >
                  <SkipBack size={20} />
              </button>
              
              <button 
                onClick={togglePlay}
                className="w-12 h-12 rounded-full bg-white text-black flex items-center justify-center hover:scale-105 transition-transform"
                aria-label={isPlaying ? "Pause" : "Play"}
              >
                  {isPlaying ? <Pause size={20} className="fill-current" /> : <Play size={20} className="fill-current ml-1" />}
              </button>

              <button 
                onClick={handleNext} 
                className="text-slate-400 hover:text-white transition-colors"
                aria-label="Next Track"
              >
                  <SkipForward size={20} />
              </button>
          </div>

          <div className="flex items-center gap-2 w-24">
              <button onClick={toggleMute} className="text-slate-500 hover:text-white transition-colors">
                  {isMuted || volume === 0 ? <VolumeX size={16} /> : <Volume2 size={16} />}
              </button>
              <input 
                 type="range" 
                 min={0}
                 max={1}
                 step={0.01}
                 value={isMuted ? 0 : volume}
                 onChange={handleVolume}
                 className="w-full h-1 bg-slate-800 rounded-full appearance-none cursor-pointer accent-white"
                 style={{
                    background: `linear-gradient(to right, #fff ${(isMuted ? 0 : volume) * 100}%, #1e293b ${(isMuted ? 0 : volume) * 100}%)`
                 }}
              />
          </div>
      </div>

      {/* Track List */}
      <div className="space-y-2">
        {TRACKS.map((track, i) => (
            <div 
               key={track.id} 
               onClick={() => {
                   setCurrentTrackIndex(i);
                   setIsPlaying(true);
               }}
               className={`flex items-center gap-3 p-2 rounded-lg cursor-pointer transition-colors border ${
                   currentTrackIndex === i 
                   ? 'bg-cyan-500/10 border-cyan-500/20 text-cyan-400' 
                   : 'opacity-60 hover:opacity-100 border-transparent text-slate-300'
               }`}
            >
                <div className={`w-2 h-2 rounded-full shrink-0 ${currentTrackIndex === i ? 'bg-cyan-400 animate-pulse' : 'bg-slate-400'}`}></div>
                <span className="text-xs font-mono truncate">{track.title}</span>
            </div>
        ))}
      </div>

    </div>
  );
}
