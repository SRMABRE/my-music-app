import React, { useState } from 'react';
import { Search, Play } from 'lucide-react';

export default function SearchView({ onSearch, songs, loading, onSongSelect }) {
  const [query, setQuery] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (query.trim()) onSearch(query);
  };

  return (
    <div className="space-y-6">
      <form onSubmit={handleSubmit} className="relative">
        <input
          type="text"
          placeholder="Search songs, artists, albums..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="w-full md:w-1/2 bg-slate-900 border border-slate-800 rounded-2xl px-5 py-4 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-rose-500 transition shadow-inner"
        />
        <button
          type="submit"
          className="absolute right-2 top-2 px-5 py-2.5 bg-gradient-to-r from-rose-500 to-purple-600 rounded-xl text-xs font-semibold shadow-md hover:scale-105 transition"
        >
          Search
        </button>
      </form>

      <h2 className="text-xl font-bold text-slate-200">Search Results</h2>

      {loading ? (
        <div className="flex justify-center items-center py-20">
          <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-rose-500"></div>
        </div>
      ) : (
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
      )}
    </div>
  );
}
