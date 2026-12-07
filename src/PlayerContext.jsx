import React, { createContext, useState, useRef, useEffect, useContext } from 'react';

const PlayerContext = createContext();

export const usePlayer = () => useContext(PlayerContext);

export const PlayerProvider = ({ children }) => {
  const [queue, setQueue] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.8);
  const [isShuffle, setIsShuffle] = useState(false);
  const [repeatMode, setRepeatMode] = useState('none'); // 'none', 'one', 'all'
  const [sleepTimer, setSleepTimer] = useState(null);

  const audioRef = useRef(new Audio());
  const currentSong = queue[currentIndex] || null;

  // Song load aur play logic
  useEffect(() => {
    const audio = audioRef.current;
    if (!currentSong) return;

    audio.src = currentSong.audioUrl;
    audio.volume = volume;

    if (isPlaying) {
      audio.play().catch((err) => console.error("Playback error:", err));
    }
  }, [currentIndex, queue]);

  // Play / Pause toggle
  useEffect(() => {
    const audio = audioRef.current;
    if (!currentSong) return;

    if (isPlaying) {
      audio.play().catch(() => setIsPlaying(false));
    } else {
      audio.pause();
    }
  }, [isPlaying]);

  // Progress bar aur song end events
  useEffect(() => {
    const audio = audioRef.current;

    const updateProgress = () => {
      setProgress(audio.currentTime);
      setDuration(audio.duration || 0);
    };

    const handleEnded = () => {
      if (repeatMode === 'one') {
        audio.currentTime = 0;
        audio.play();
      } else {
        playNext();
      }
    };

    audio.addEventListener('timeupdate', updateProgress);
    audio.addEventListener('ended', handleEnded);

    return () => {
      audio.removeEventListener('timeupdate', updateProgress);
      audio.removeEventListener('ended', handleEnded);
    };
  }, [currentIndex, queue, repeatMode, isShuffle]);

  // Sleep Timer logic
  useEffect(() => {
    if (!sleepTimer) return;
    const timer = setTimeout(() => {
      setIsPlaying(false);
      setSleepTimer(null);
    }, sleepTimer * 60 * 1000);

    return () => clearTimeout(timer);
  }, [sleepTimer]);

  const playSong = (song, songList = [song]) => {
    const index = songList.findIndex((s) => s.id === song.id);
    setQueue(songList);
    setCurrentIndex(index !== -1 ? index : 0);
    setIsPlaying(true);
  };

  const playNext = () => {
    if (queue.length === 0) return;
    if (isShuffle) {
      const randomIndex = Math.floor(Math.random() * queue.length);
      setCurrentIndex(randomIndex);
    } else if (currentIndex + 1 < queue.length) {
      setCurrentIndex(currentIndex + 1);
    } else if (repeatMode === 'all') {
      setCurrentIndex(0);
    } else {
      setIsPlaying(false);
    }
  };

  const playPrev = () => {
    if (audioRef.current.currentTime > 3) {
      audioRef.current.currentTime = 0;
    } else if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
    }
  };

  const seekTo = (time) => {
    audioRef.current.currentTime = time;
    setProgress(time);
  };

  const changeVolume = (val) => {
    audioRef.current.volume = val;
    setVolume(val);
  };

  // Time formatter (e.g. 150 seconds ko "2:30" banane ke liye)
  const formatTime = (secs) => {
    if (isNaN(secs)) return "0:00";
    const minutes = Math.floor(secs / 60);
    const seconds = Math.floor(secs % 60);
    return `${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;
  };

  const value = {
    currentSong,
    queue,
    currentIndex,
    isPlaying,
    progress,
    duration,
    volume,
    isShuffle,
    repeatMode,
    sleepTimer,
    setIsPlaying,
    setIsShuffle,
    setRepeatMode,
    setSleepTimer,
    playSong,
    playNext,
    playPrev,
    seekTo,
    changeVolume,
    formatTime,
  };

  return (
    <PlayerContext.Provider value={value}>
      {children}
    </PlayerContext.Provider>
  );
};
import React, { createContext, useState, useRef, useEffect, useContext } from 'react';

const PlayerContext = createContext();

export const usePlayer = () => useContext(PlayerContext);

export const PlayerProvider = ({ children }) => {
  const [queue, setQueue] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.8);
  const [isShuffle, setIsShuffle] = useState(false);
  const [repeatMode, setRepeatMode] = useState('none');
  const [sleepTimer, setSleepTimer] = useState(null);

  const audioRef = useRef(new Audio());
  const currentSong = queue[currentIndex] || null;

  useEffect(() => {
    const audio = audioRef.current;
    if (!currentSong) return;
    audio.src = currentSong.audioUrl;
    audio.volume = volume;
    if (isPlaying) {
      audio.play().catch((err) => console.error("Playback error:", err));
    }
  }, [currentIndex, queue]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!currentSong) return;
    if (isPlaying) {
      audio.play().catch(() => setIsPlaying(false));
    } else {
      audio.pause();
    }
  }, [isPlaying]);

  useEffect(() => {
    const audio = audioRef.current;
    const updateProgress = () => {
      setProgress(audio.currentTime);
      setDuration(audio.duration || 0);
    };
    const handleEnded = () => {
      if (repeatMode === 'one') {
        audio.currentTime = 0;
        audio.play();
      } else {
        playNext();
      }
    };
    audio.addEventListener('timeupdate', updateProgress);
    audio.addEventListener('ended', handleEnded);
    return () => {
      audio.removeEventListener('timeupdate', updateProgress);
      audio.removeEventListener('ended', handleEnded);
    };
  }, [currentIndex, queue, repeatMode, isShuffle]);

  useEffect(() => {
    if (!sleepTimer) return;
    const timer = setTimeout(() => {
      setIsPlaying(false);
      setSleepTimer(null);
    }, sleepTimer * 60 * 1000);
    return () => clearTimeout(timer);
  }, [sleepTimer]);

  const playSong = (song, songList = [song]) => {
    const index = songList.findIndex((s) => s.id === song.id);
    setQueue(songList);
    setCurrentIndex(index !== -1 ? index : 0);
    setIsPlaying(true);
  };

  const playNext = () => {
    if (queue.length === 0) return;
    if (isShuffle) {
      const randomIndex = Math.floor(Math.random() * queue.length);
      setCurrentIndex(randomIndex);
    } else if (currentIndex + 1 < queue.length) {
      setCurrentIndex(currentIndex + 1);
    } else if (repeatMode === 'all') {
      setCurrentIndex(0);
    } else {
      setIsPlaying(false);
    }
  };

  const playPrev = () => {
    if (audioRef.current.currentTime > 3) {
      audioRef.current.currentTime = 0;
    } else if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
    }
  };

  const seekTo = (time) => {
    audioRef.current.currentTime = time;
    setProgress(time);
  };

  const changeVolume = (val) => {
    audioRef.current.volume = val;
    setVolume(val);
  };

  const formatTime = (secs) => {
    if (isNaN(secs)) return "0:00";
    const minutes = Math.floor(secs / 60);
    const seconds = Math.floor(secs % 60);
    return `${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;
  };

  const value = {
    currentSong,
    queue,
    currentIndex,
    isPlaying,
    progress,
    duration,
    volume,
    isShuffle,
    repeatMode,
    sleepTimer,
    setIsPlaying,
    setIsShuffle,
    setRepeatMode,
    setSleepTimer,
    playSong,
    playNext,
    playPrev,
    seekTo,
    changeVolume,
    formatTime,
  };

  return (
    <PlayerContext.Provider value={value}>
      {children}
    </PlayerContext.Provider>
  );
};
