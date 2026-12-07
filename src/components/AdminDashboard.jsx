import React, { useState } from 'react';
import { supabase } from '../supabaseClient';
import { UploadCloud, CheckCircle, Music2 } from 'lucide-react';

export default function AdminDashboard({ onTrackAdded }) {
  const [form, setForm] = useState({
    title: '',
    artist: '',
    album: '',
    genre: 'Pop',
    cover_url: '',
    audio_url: '',
    is_trending: true,
  });
  const [status, setStatus] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setStatus('Publishing track...');

    const { error } = await supabase.from('catalog_tracks').insert([form]);

    if (error) {
      setStatus(`Error: ${error.message}`);
    } else {
      setStatus('Track published to live catalog successfully!');
      setForm({ title: '', artist: '', album: '', genre: 'Pop', cover_url: '', audio_url: '', is_trending: true });
      if (onTrackAdded) onTrackAdded();
    }
    setLoading(false);
  };

  return (
    <div className="max-w-2xl mx-auto bg-slate-900/90 backdrop-blur-xl border border-slate-800 rounded-3xl p-6 sm:p-8 text-slate-100 shadow-2xl shadow-rose-500/10">
      
      {/* Header */}
      <div className="flex items-center gap-4 mb-6 pb-4 border-b border-slate-800">
        <div className="p-3 bg-gradient-to-tr from-rose-500 to-purple-600 rounded-2xl shadow-lg shadow-rose-500/30">
          <UploadCloud className="text-white" size={24} />
        </div>
        <div>
          <h2 className="text-xl font-extrabold bg-gradient-to-r from-rose-400 to-purple-400 bg-clip-text text-transparent">
            Admin & Licensed Catalog Manager
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">Add full-length licensed tracks or partner streams to the database</p>
        </div>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1.5">Track Title</label>
            <input
              required
              placeholder="e.g. Midnight Vibe"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-slate-100 placeholder-slate-600 focus:outline-none focus:border-rose-500 transition"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1.5">Artist Name</label>
            <input
              required
              placeholder="e.g. Lofi Dreamer"
              value={form.artist}
              onChange={(e) => setForm({ ...form, artist: e.target.value })}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-slate-100 placeholder-slate-600 focus:outline-none focus:border-rose-500 transition"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1.5">Album Name</label>
            <input
              required
              placeholder="e.g. Night Sessions"
              value={form.album}
              onChange={(e) => setForm({ ...form, album: e.target.value })}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-slate-100 placeholder-slate-600 focus:outline-none focus:border-rose-500 transition"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1.5">Genre</label>
            <select
              value={form.genre}
              onChange={(e) => setForm({ ...form, genre: e.target.value })}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-slate-100 focus:outline-none focus:border-rose-500 transition cursor-pointer"
            >
              <option value="Pop">Pop</option>
              <option value="Hip-Hop">Hip-Hop</option>
              <option value="Indie">Indie</option>
              <option value="Electronic">Electronic</option>
              <option value="Lo-Fi">Lo-Fi</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-400 mb-1.5">Cover Image URL (HTTPS)</label>
          <input
            required
            type="url"
            placeholder="https://images.unsplash.com/..."
            value={form.cover_url}
            onChange={(e) => setForm({ ...form, cover_url: e.target.value })}
            className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-slate-100 placeholder-slate-600 focus:outline-none focus:border-rose-500 transition"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-400 mb-1.5">Licensed Audio Stream URL (.mp3)</label>
          <input
            required
            type="url"
            placeholder="https://example.com/audio.mp3"
            value={form.audio_url}
            onChange={(e) => setForm({ ...form, audio_url: e.target.value })}
            className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-slate-100 placeholder-slate-600 focus:outline-none focus:border-rose-500 transition"
          />
        </div>

        <label className="flex items-center gap-3 text-sm text-slate-300 py-1 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={form.is_trending}
            onChange={(e) => setForm({ ...form, is_trending: e.target.checked })}
            className="w-4 h-4 rounded accent-rose-500 cursor-pointer"
          />
          Feature on Home Screen Trending
        </label>

        <button
          type="submit"
          disabled={loading}
          className="w-full mt-2 py-3.5 bg-gradient-to-r from-rose-500 to-purple-600 text-white font-bold rounded-xl shadow-lg shadow-rose-500/30 hover:scale-[1.01] active:scale-95 transition flex items-center justify-center gap-2"
        >
          {loading ? (
            <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
          ) : (
            <>
              <Music2 size={18} /> Publish Track to Catalog
            </>
          )}
        </button>

        {status && (
          <div className={`mt-4 p-3 rounded-xl text-sm flex items-center gap-2 border ${
            status.includes('Error') 
              ? 'bg-rose-500/10 border-rose-500/20 text-rose-400' 
              : 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400'
          }`}>
            <CheckCircle size={18} /> {status}
          </div>
        )}
      </form>
    </div>
  );
}
