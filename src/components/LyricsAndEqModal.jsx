import React, { useState, useEffect } from 'react';
import { X, Mic2, Sliders, Sparkles, Music2 } from 'lucide-react';
import { usePlayer } from '../context/PlayerContext';

export default function LyricsAndEqModal({ isOpen, onClose }) {
  const { currentSong } = usePlayer();
  const [activeTab, setActiveTab] = useState('lyrics');
  const [lyrics, setLyrics] = useState('');
  const [loadingLyrics, setLoadingLyrics] = useState(false);
  const [eqPreset, setEqPreset] = useState('Flat');

  useEffect(() => {
    if (!isOpen || !currentSong) return;

    const fetchLyrics = async () => {
      setLoadingLyrics(true);
      setLyrics('');
      try {
        const cleanArtist = currentSong.artist.split(',')[0].split('&')[0].trim();
        const cleanTitle = currentSong.title.split('(')[0].split('-')[0].trim();
        const res = await fetch(
          `https://api.lyrics.ovh/v1/${encodeURIComponent(cleanArtist)}/${encodeURIComponent(cleanTitle)}`
        );
        const data = await res.json();
        setLyrics(data.lyrics || 'Lyrics not available for this track right now.');
      } catch {
        setLyrics('Could not load lyrics. Please check your connection.');
      } finally {
        setLoadingLyrics(false);
      }
    };

    fetchLyrics();
  }, [currentSong, isOpen]);

  if (!isOpen || !currentSong) return null;

  const presets = [
    { name: 'Flat', desc: 'Original Studio Sound', bars: [50, 50, 50, 50, 50] },
    { name: 'Bass Boost', desc: '+6dB Deep Low End', bars: [90, 75, 45, 40, 50] },
    { name: 'Vocal Clear', desc: '+4dB Crisp Midrange', bars: [35, 45, 85, 80, 55] },
    { name: 'Electronic', desc: 'Punchy Bass & Highs', bars: [85, 50, 40, 70, 90] },
    { name: 'Acoustic', desc: 'Warm Natural Tone', bars: [60, 70, 65, 75, 60] },
    { name: 'Night Mode', desc: 'Soft & Balanced', bars: [40, 55, 60, 45, 35] },
  ];

  const currentBars = presets.find((p) => p.name === eqPreset)?.bars || [50, 50, 50, 50, 50];

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/95 backdrop-blur-2xl flex flex-col p-4 sm:p-6 text-slate-100 animate-fadeIn">
      
      {/* Top Header & Tabs */}
      <div className="max-w-3xl w-full mx-auto flex items-center justify-between border-b border-slate-800/80 pb-4">
        <div className="flex gap-2 sm:gap-3">
          <button
            onClick={() => setActiveTab('lyrics')}
            className={`flex items-center gap-2 px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition-all ${
              activeTab === 'lyrics'
                ? 'bg-gradient-to-r from-rose-500 to-purple-600 text-white shadow-lg shadow-rose-500/30'
                : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
            }`}
          >
            <Mic2 size={16} /> Lyrics
          </button>
          <button
            onClick={() => setActiveTab('eq')}
            className={`flex items-center gap-2 px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition-all ${
              activeTab === 'eq'
                ? 'bg-gradient-to-r from-rose-500 to-purple-600 text-white shadow-lg shadow-rose-500/30'
                : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
            }`}
          >
            <Sliders size={16} /> Equalizer
          </button>
        </div>

        <button
          onClick={onClose}
          className="p-2.5 rounded-full bg-slate-900 hover:bg-rose-500/20 hover:text-rose-400 border border-slate-800 transition"
        >
          <X size={20} />
        </button>
      </div>

      {/* Main Body */}
      <div className="max-w-3xl w-full mx-auto flex-1 overflow-y-auto py-6 sm:py-8 px-2">
        {activeTab === 'lyrics' ? (
          <div className="text-center space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs font-medium mb-2">
              <Music2 size={14} /> Now Playing
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold bg-gradient-to-r from-rose-400 to-purple-400 bg-clip-text text-transparent">
              {currentSong.title}
            </h2>
            <p className="text-sm text-slate-400 pb-4 border-b border-slate-800/60 max-w-md mx-auto">
              {currentSong.artist}
            </p>

            {loadingLyrics ? (
              <div className="py-16 flex flex-col items-center space-y-3">
                <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-rose-500"></div>
                <p className="text-sm text-slate-400 animate-pulse">Syncing lyrics...</p>
              </div>
            ) : (
              <pre className="whitespace-pre-wrap font-sans text-base sm:text-xl leading-loose text-slate-200 pt-2">
                {lyrics}
              </pre>
            )}
          </div>
        ) : (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-xl font-bold flex items-center gap-2">
                  Sound & Equalizer <Sparkles size={18} className="text-rose-400" />
                </h3>
                <p className="text-xs sm:text-sm text-slate-400 mt-1">
                  Tailor the audio frequencies to match your vibe.
                </p>
              </div>
            </div>

            {/* Visual Frequency Bars */}
            <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 flex items-end justify-center gap-4 sm:gap-8 h-40">
              {['60Hz', '230Hz', '910Hz', '4kHz', '14kHz'].map((freq, idx) => (
                <div key={freq} className="flex flex-col items-center gap-2 h-full justify-end">
                  <div className="w-3 sm:w-4 bg-slate-800 rounded-full h-24 flex items-end overflow-hidden">
                    <div
                      style={{ height: `${currentBars[idx]}%` }}
                      className="w-full bg-gradient-to-t from-rose-500 to-purple-500 rounded-full transition-all duration-500"
                    />
                  </div>
                  <span className="text-[10px] text-slate-500 font-mono">{freq}</span>
                </div>
              ))}
            </div>

            {/* Presets Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {presets.map((preset) => (
                <button
                  key={preset.name}
                  onClick={() => setEqPreset(preset.name)}
                  className={`p-4 rounded-2xl border text-left transition-all ${
                    eqPreset === preset.name
                      ? 'border-rose-500 bg-rose-500/10 text-white shadow-lg shadow-rose-500/10'
                      : 'border-slate-800 bg-slate-900/60 text-slate-300 hover:border-slate-700'
                  }`}
                >
                  <div className={`font-bold text-sm ${eqPreset === preset.name ? 'text-rose-400' : ''}`}>
                    {preset.name}
                  </div>
                  <div className="text-xs text-slate-400 mt-1">{preset.desc}</div>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
