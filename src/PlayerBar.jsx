import React from 'react';
import { usePlayer } from '../context/PlayerContext';
import { Play, Pause, SkipBack, SkipForward, Shuffle, Repeat, Volume2, Moon } from 'lucide-react';

const formatTime = (sec) => {
  if (!sec || isNaN(sec)) return '0:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s < 10 ? '0' : ''}${s}`;
};

export default function PlayerBar() {
  const {
    currentSong,
    isPlaying,
    setIsPlaying,
    progress,
    duration,
    volume,
    changeVolume,
    seekTo,
    playNext,
    playPrev,
    isShuffle,
    setIsShuffle,
    repeatMode,
    setRepeatMode,
    sleepTimer,
    setSleepTimer,
  } = usePlayer();

  if (!currentSong) return null;

  const toggleRepeat = () => {
    const modes = ['none', 'all', 'one'];
    const next = modes[(modes.indexOf(repeatMode) + 1) % modes.length];
    setRepeatMode(next);
  };

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-slate-950/90 backdrop-blur-2xl border-t border-slate-800/80 px-4 py-3 z-50 text-white shadow-2xl shadow-rose-500/10">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-3">
        
        {/* Song Info */}
        <div className="flex items-center gap-3 w-full md:w-1/3">
          <div className="relative group">
            <img
              src={currentSong.coverUrl || 'https://images.unsplash.com/photo-1614613535308-eb5fbd3d2c17?w=100&auto=format&fit=crop&q=60'}
              alt={currentSong.title}
              className="w-12 h-12 rounded-xl object-cover shadow-md border border-slate-800"
            />
          </div>
          <div className="truncate">
            <h4 className="font-semibold text-sm truncate text-slate-100">{currentSong.title}</h4>
            <p className="text-xs text-rose-400 truncate">{currentSong.artist}</p>
          </div>
        </div>

        {/* Playback Controls */}
        <div className="flex flex-col items-center w-full md:w-1/3">
          <div className="flex items-center gap-6">
            <button
              onClick={() => setIsShuffle(!isShuffle)}
              className={`transition transform active:scale-95 ${isShuffle ? 'text-rose-500 drop-shadow-[0_0_8px_rgba(244,63,94,0.6)]' : 'text-slate-400 hover:text-white'}`}
            >
              <Shuffle size={18} />
            </button>

            <button 
              onClick={playPrev} 
              className="text-slate-300 hover:text-white transition transform active:scale-95"
            >
              <SkipBack size={22} />
            </button>

            <button
              onClick={() => setIsPlaying(!isPlaying)}
              className="w-11 h-11 rounded-full bg-gradient-to-tr from-rose-500 to-purple-600 text-white flex items-center justify-center hover:scale-105 active:scale-95 transition shadow-lg shadow-rose-500/30"
            >
              {isPlaying ? <Pause fill="white" size={20} /> : <Play className="ml-0.5" fill="white" size={20} />}
            </button>

            <button 
              onClick={playNext} 
              className="text-slate-300 hover:text-white transition transform active:scale-95"
            >
              <SkipForward size={22} />
            </button>

            <button
              onClick={toggleRepeat}
              className={`relative transition transform active:scale-95 ${repeatMode !== 'none' ? 'text-rose-500 drop-shadow-[0_0_8px_rgba(244,63,94,0.6)]' : 'text-slate-400 hover:text-white'}`}
            >
              <Repeat size={18} />
              {repeatMode === 'one' && (
                <span className="absolute -top-1 -right-1 text-[9px] font-bold bg-rose-500 text-white px-1 rounded-full">1</span>
              )}
              {repeatMode === 'all' && (
                <span className="absolute -top-1 -right-1 text-[9px] font-bold bg-rose-500 text-white px-1 rounded-full">All</span>
              )}
            </button>
          </div>

          {/* Seek Bar */}
          <div className="flex items-center gap-2 w-full mt-2">
            <span className="text-[11px] text-slate-400 w-9 text-right">{formatTime(progress)}</span>
            <input
              type="range"
              min={0}
              max={duration || 100}
              value={progress}
              onChange={(e) => seekTo(Number(e.target.value))}
              className="w-full h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-rose-500 transition hover:bg-slate-700"
            />
            <span className="text-[11px] text-slate-400 w-9">{formatTime(duration)}</span>
          </div>
        </div>

        {/* Volume & Sleep Timer */}
        <div className="hidden md:flex items-center justify-end gap-4 w-1/3">
          <button
            onClick={() => setSleepTimer(sleepTimer ? null : 30)}
            title="30 Min Sleep Timer"
            className={`flex items-center gap-1 text-xs px-3 py-1.5 rounded-full border transition ${
              sleepTimer ? 'border-rose-500 text-rose-400 bg-rose-500/10' : 'border-slate-800 text-slate-400 hover:border-slate-700'
            }`}
          >
            <Moon size={14} />
            {sleepTimer ? `${sleepTimer}m` : 'Timer'}
          </button>

          <div className="flex items-center gap-2">
            <Volume2 className="text-slate-400" size={18} />
            <input
              type="range"
              min={0}
              max={1}
              step={0.01}
              value={volume}
              onChange={(e) => changeVolume(Number(e.target.value))}
              className="w-24 h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-rose-500"
            />
          </div>
        </div>

      </div>
    </div>
  );
}
import React from 'react';
import { usePlayer } from '../context/PlayerContext';
import { Play, Pause, SkipBack, SkipForward, Shuffle, Repeat, Volume2, Moon } from 'lucide-react';

const formatTime = (sec) => {
  if (!sec || isNaN(sec)) return '0:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s < 10 ? '0' : ''}${s}`;
};

export default function PlayerBar() {
  const {
    currentSong,
    isPlaying,
    setIsPlaying,
    progress,
    duration,
    volume,
    changeVolume,
    seekTo,
    playNext,
    playPrev,
    isShuffle,
    setIsShuffle,
    repeatMode,
    setRepeatMode,
    sleepTimer,
    setSleepTimer,
  } = usePlayer();

  if (!currentSong) return null;

  const toggleRepeat = () => {
    const modes = ['none', 'all', 'one'];
    const next = modes[(modes.indexOf(repeatMode) + 1) % modes.length];
    setRepeatMode(next);
  };

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-slate-950/90 backdrop-blur-2xl border-t border-slate-800/80 px-4 py-3 z-50 text-white shadow-2xl shadow-rose-500/10">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-3">
        
        <div className="flex items-center gap-3 w-full md:w-1/3">
          <img
            src={currentSong.coverUrl || 'https://images.unsplash.com/photo-1614613535308-eb5fbd3d2c17?w=100&auto=format&fit=crop&q=60'}
            alt={currentSong.title}
            className="w-12 h-12 rounded-xl object-cover shadow-md border border-slate-800"
          />
          <div className="truncate">
            <h4 className="font-semibold text-sm truncate text-slate-100">{currentSong.title}</h4>
            <p className="text-xs text-rose-400 truncate">{currentSong.artist}</p>
          </div>
        </div>

        <div className="flex flex-col items-center w-full md:w-1/3">
          <div className="flex items-center gap-6">
            <button
              onClick={() => setIsShuffle(!isShuffle)}
              className={`transition transform active:scale-95 ${isShuffle ? 'text-rose-500 drop-shadow-[0_0_8px_rgba(244,63,94,0.6)]' : 'text-slate-400 hover:text-white'}`}
            >
              <Shuffle size={18} />
            </button>

            <button onClick={playPrev} className="text-slate-300 hover:text-white transition transform active:scale-95">
              <SkipBack size={22} />
            </button>

            <button
              onClick={() => setIsPlaying(!isPlaying)}
              className="w-11 h-11 rounded-full bg-gradient-to-tr from-rose-500 to-purple-600 text-white flex items-center justify-center hover:scale-105 active:scale-95 transition shadow-lg shadow-rose-500/30"
            >
              {isPlaying ? <Pause fill="white" size={20} /> : <Play className="ml-0.5" fill="white" size={20} />}
            </button>

            <button onClick={playNext} className="text-slate-300 hover:text-white transition transform active:scale-95">
              <SkipForward size={22} />
            </button>

            <button
              onClick={toggleRepeat}
              className={`relative transition transform active:scale-95 ${repeatMode !== 'none' ? 'text-rose-500 drop-shadow-[0_0_8px_rgba(244,63,94,0.6)]' : 'text-slate-400 hover:text-white'}`}
            >
              <Repeat size={18} />
              {repeatMode === 'one' && (
                <span className="absolute -top-1 -right-1 text-[9px] font-bold bg-rose-500 text-white px-1 rounded-full">1</span>
              )}
              {repeatMode === 'all' && (
                <span className="absolute -top-1 -right-1 text-[9px] font-bold bg-rose-500 text-white px-1 rounded-full">All</span>
              )}
            </button>
          </div>

          <div className="flex items-center gap-2 w-full mt-2">
            <span className="text-[11px] text-slate-400 w-9 text-right">{formatTime(progress)}</span>
            <input
              type="range"
              min={0}
              max={duration || 100}
              value={progress}
              onChange={(e) => seekTo(Number(e.target.value))}
              className="w-full h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-rose-500 transition hover:bg-slate-700"
            />
            <span className="text-[11px] text-slate-400 w-9">{formatTime(duration)}</span>
          </div>
        </div>

        <div className="hidden md:flex items-center justify-end gap-4 w-1/3">
          <button
            onClick={() => setSleepTimer(sleepTimer ? null : 30)}
            title="30 Min Sleep Timer"
            className={`flex items-center gap-1 text-xs px-3 py-1.5 rounded-full border transition ${
              sleepTimer ? 'border-rose-500 text-rose-400 bg-rose-500/10' : 'border-slate-800 text-slate-400 hover:border-slate-700'
            }`}
          >
            <Moon size={14} />
            {sleepTimer ? `${sleepTimer}m` : 'Timer'}
          </button>

          <div className="flex items-center gap-2">
            <Volume2 className="text-slate-400" size={18} />
            <input
              type="range"
              min={0}
              max={1}
              step={0.01}
              value={volume}
              onChange={(e) => changeVolume(Number(e.target.value))}
              className="w-24 h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-rose-500"
            />
          </div>
        </div>

      </div>
    </div>
  );
}
