import React from 'react';
import { Sparkles, TrendingUp, Radio } from 'lucide-react';

export default function HomeView({ songs, recommendedSongs, onSongSelect }) {
  return (
    <div className="space-y-10">
      {/* Hero Banner */}
      <div className="relative overflow-hidden bg-gradient-to-r from-rose-900/40 via-purple-900/30 to-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-10 shadow-2xl">
        <div className="relative z-10 max-w-xl">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs font-semibold mb-3">
            <Sparkles size={14} /> AuraMusic Experience
          </span>
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-slate-100">
            Feel the Beat, <br />Anytime, Anywhere.
          </h1>
          <p className="text-sm text-slate-400 mt-3 leading-relaxed">
            Stream millions of tracks instantly, build custom cloud playlists, and enjoy lossless audio vibes tailored just for you.
          </p>
        </div>
      </div>

      {/* Made For You / Recommendations */}
      {recommendedSongs && recommendedSongs.length > 0 && (
        <section>
          <div className="flex items-center gap-2 mb-5">
            <Sparkles className="text-rose-400" size={20} />
            <h2 className="text-xl font-bold text-slate-200">Made For You</h2>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
            {recommendedSongs.map((song) => (
              <div
                key={song.id}
                onClick={() => onSongSelect(song, recommendedSongs)}
                className="group bg-slate-900/50 hover:bg-slate-800/80 p-3 rounded-2xl border border-slate-800 transition cursor-pointer shadow-lg"
              >
                <div className="aspect-square mb-3 overflow-hidden rounded-xl bg-slate-800">
                  <img src={song.coverUrl} alt={song.title} className="w-full h-full object-cover group-hover:scale-105 transition duration-500" />
                </div>
                <h3 className="font-semibold text-sm truncate text-slate-200">{song.title}</h3>
                <p className="text-xs text-slate-400 truncate mt-1">{song.artist}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Trending Hits */}
      <section>
        <div className="flex items-center gap-2 mb-5">
          <TrendingUp className="text-rose-400" size={20} />
          <h2 className="text-xl font-bold text-slate-200">Trending & Licensed Releases</h2>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {songs.map((song) => (
            <div
              key={song.id}
              onClick={() => onSongSelect(song, songs)}
              className="group bg-slate-900/50 hover:bg-slate-800/80 p-3 rounded-2xl border border-slate-800 transition cursor-pointer shadow-lg"
            >
              <div className="aspect-square mb-3 overflow-hidden rounded-xl bg-slate-800">
                <img src={song.coverUrl} alt={song.title} className="w-full h-full object-cover group-hover:scale-105 transition duration-500" />
              </div>
              <h3 className="font-semibold text-sm truncate text-slate-200">{song.title}</h3>
              <p className="text-xs text-slate-400 truncate mt-1">{song.artist}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
