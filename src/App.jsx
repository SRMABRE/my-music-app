import React, { useState, useEffect } from 'react';
import { PlayerProvider, usePlayer } from './context/PlayerContext';
import PlayerBar from './components/PlayerBar';
import LyricsAndEqModal from './components/LyricsAndEqModal';
import AdminDashboard from './components/AdminDashboard';
import { supabase } from './supabaseClient';
import {
  Home,
  Search,
  Library,
  Play,
  Heart,
  Plus,
  User,
  Shield,
  Mic2,
  ArrowLeft,
  Sparkles,
} from 'lucide-react';

function MusicAppContent() {
  const [user, setUser] = useState(null);
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [showAuthModal, setShowAuthModal] = useState(false);

  const [activeTab, setActiveTab] = useState('home');
  const [searchQuery, setSearchQuery] = useState('');
  const [songs, setSongs] = useState([]);
  const [recommendedSongs, setRecommendedSongs] = useState([]);
  const [likedSongs, setLikedSongs] = useState([]);
  const [playlists, setPlaylists] = useState([]);
  const [newPlaylistName, setNewPlaylistName] = useState('');

  // Artist / Album dedicated view state
  const [selectedArtist, setSelectedArtist] = useState(null);
  const [artistTracks, setArtistTracks] = useState([]);

  // Lyrics & EQ Modal
  const [showLyricsModal, setShowLyricsModal] = useState(false);

  const { playSong, currentSong } = usePlayer();

  // Check active session
  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
    });

    const { data: authListener } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => authListener.subscription.unsubscribe();
  }, []);

  // Load user data when logged in
  useEffect(() => {
    if (user) {
      fetchUserLibrary();
    } else {
      setLikedSongs([]);
      setPlaylists([]);
    }
  }, [user]);

  // Initial Catalog + Discovery Load
  useEffect(() => {
    loadCatalogAndTrending();
  }, []);

  const loadCatalogAndTrending = async () => {
    // 1. Fetch Admin-published Licensed Tracks from Supabase
    const { data: licensedData } = await supabase
      .from('catalog_tracks')
      .select('*')
      .order('created_at', { ascending: false });

    const formattedLicensed = (licensedData || []).map((t) => ({
      id: t.id,
      title: t.title,
      artist: t.artist,
      album: t.album,
      coverUrl: t.cover_url,
      audioUrl: t.audio_url,
      isLicensed: true,
    }));

    // 2. Fetch Public Streaming API (iTunes) for broad catalog
    try {
      const res = await fetch(
        `https://itunes.apple.com/search?term=${encodeURIComponent('Top Hits 2026')}&media=music&limit=15`
      );
      const data = await res.json();
      const apiTracks = data.results.map((item) => ({
        id: String(item.trackId),
        title: item.trackName,
        artist: item.artistName,
        album: item.collectionName,
        coverUrl: item.artworkUrl100.replace('100x100', '500x500'),
        audioUrl: item.previewUrl,
      })).filter(song => song.audioUrl);
      setSongs([...formattedLicensed, ...apiTracks]);
    } catch {
      setSongs(formattedLicensed);
    }
  };

  const fetchUserLibrary = async () => {
    const { data: likes } = await supabase.from('liked_songs').select('*');
    if (likes) {
      const formattedLikes = likes.map((l) => ({
        id: l.track_id,
        title: l.title,
        artist: l.artist,
        album: l.album,
        coverUrl: l.cover_url,
        audioUrl: l.audio_url,
      }));
      setLikedSongs(formattedLikes);

      // Personalized Recommendations based on last liked artist
      if (formattedLikes.length > 0) {
        const seedArtist = formattedLikes[0].artist;
        const res = await fetch(
          `https://itunes.apple.com/search?term=${encodeURIComponent(seedArtist)}&media=music&limit=5`
        );
        const data = await res.json();
        setRecommendedSongs(
          data.results.map((item) => ({
            id: String(item.trackId),
            title: item.trackName,
            artist: item.artistName,
            album: item.collectionName,
            coverUrl: item.artworkUrl100.replace('100x100', '500x500'),
            audioUrl: item.previewUrl,
          })).filter(song => song.audioUrl)
        );
      }
    }

    const { data: userPlaylists } = await supabase.from('playlists').select('*');
    if (userPlaylists) setPlaylists(userPlaylists);
  };

  const handleAuth = async (e, type) => {
    e.preventDefault();
    const { error } =
      type === 'signup'
        ? await supabase.auth.signUp({ email: authEmail, password: authPassword })
        : await supabase.auth.signInWithPassword({ email: authEmail, password: authPassword });

    if (error) {
      alert(error.message);
    } else {
      setShowAuthModal(false);
      setAuthEmail('');
      setAuthPassword('');
    }
  };

  const toggleLikeSong = async (e, song) => {
    e.stopPropagation();
    if (!user) return setShowAuthModal(true);

    const isLiked = likedSongs.some((s) => s.id === song.id);
    if (isLiked) {
      await supabase.from('liked_songs').delete().match({ user_id: user.id, track_id: song.id });
      setLikedSongs(likedSongs.filter((s) => s.id !== song.id));
    } else {
      await supabase.from('liked_songs').insert([
        {
          user_id: user.id,
          track_id: song.id,
          title: song.title,
          artist: song.artist,
          album: song.album || 'Single',
          cover_url: song.coverUrl,
          audio_url: song.audioUrl,
        },
      ]);
      setLikedSongs([song, ...likedSongs]);
    }
  };

  const createPlaylist = async (e) => {
    e.preventDefault();
    if (!user) return setShowAuthModal(true);
    if (!newPlaylistName.trim()) return;

    const { data, error } = await supabase
      .from('playlists')
      .insert([{ user_id: user.id, name: newPlaylistName }])
      .select();

    if (!error && data) {
      setPlaylists([...playlists, data[0]]);
      setNewPlaylistName('');
    }
  };

  const openArtistPage = async (e, artistName) => {
    e.stopPropagation();
    setSelectedArtist(artistName);
    const res = await fetch(
      `https://itunes.apple.com/search?term=${encodeURIComponent(artistName)}&media=music&limit=12`
    );
    const data = await res.json();
    setArtistTracks(
      data.results.map((item) => ({
        id: String(item.trackId),
        title: item.trackName,
        artist: item.artistName,
        album: item.collectionName,
        coverUrl: item.artworkUrl100.replace('100x100', '500x500'),
        audioUrl: item.previewUrl,
      })).filter(song => song.audioUrl)
    );
  };

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    const res = await fetch(
      `https://itunes.apple.com/search?term=${encodeURIComponent(searchQuery)}&media=music&limit=20`
    );
    const data = await res.json();
    setSongs(
      data.results.map((item) => ({
        id: String(item.trackId),
        title: item.trackName,
        artist: item.artistName,
        album: item.collectionName,
        coverUrl: item.artworkUrl100.replace('100x100', '500x500'),
        audioUrl: item.previewUrl,
      })).filter(song => song.audioUrl)
    );
  };

  const SongCard = ({ song, list }) => {
    const isLiked = likedSongs.some((s) => s.id === song.id);
    return (
      <div
        onClick={() => playSong(song, list)}
        className="group bg-slate-900/50 hover:bg-slate-800/80 p-3.5 rounded-2xl border border-slate-800/80 hover:border-slate-700 transition cursor-pointer relative shadow-lg"
      >
        <div className="relative aspect-square mb-3 overflow-hidden rounded-xl bg-slate-800">
          <img
            src={song.coverUrl}
            alt={song.title}
            className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
          />
          {song.isLicensed && (
            <span className="absolute top-2 left-2 bg-rose-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full shadow-md">
              HQ
            </span>
          )}
          <button
            onClick={(e) => toggleLikeSong(e, song)}
            className="absolute top-2 right-2 p-2 rounded-full bg-black/60 backdrop-blur-md hover:scale-110 transition"
          >
            <Heart
              size={16}
              className={isLiked ? 'fill-rose-500 text-rose-500' : 'text-white'}
            />
          </button>
          <div className="absolute bottom-2 right-2 w-10 h-10 rounded-full bg-gradient-to-tr from-rose-500 to-purple-600 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 translate-y-2 group-hover:translate-y-0 transition shadow-lg">
            <Play className="ml-0.5" fill="white" size={18} />
          </div>
        </div>
        <h3
          className={`font-semibold text-sm truncate ${
            currentSong?.id === song.id ? 'text-rose-400 font-bold' : 'text-slate-100'
          }`}
        >
          {song.title}
        </h3>
        <button
          onClick={(e) => openArtistPage(e, song.artist)}
          className="text-xs text-slate-400 hover:text-white hover:underline truncate mt-1 block text-left w-full"
        >
          {song.artist}
        </button>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 pb-32 selection:bg-rose-500 selection:text-white">
      {/* Top Navbar */}
      <header className="sticky top-0 z-40 bg-slate-950/80 backdrop-blur-xl border-b border-slate-800/80 px-4 md:px-8 py-4 flex items-center justify-between shadow-lg">
        <div
          onClick={() => {
            setSelectedArtist(null);
            setActiveTab('home');
          }}
          className="text-xl font-extrabold bg-gradient-to-r from-rose-400 to-purple-400 bg-clip-text text-transparent cursor-pointer"
        >
          AuraMusic
        </div>

        <nav className="flex items-center gap-4 md:gap-6 text-xs md:text-sm font-medium">
          <button
            onClick={() => {
              setSelectedArtist(null);
              setActiveTab('home');
            }}
            className={`flex items-center gap-1.5 transition ${activeTab === 'home' ? 'text-rose-400 drop-shadow-[0_0_8px_rgba(244,63,94,0.5)]' : 'text-slate-400 hover:text-white'}`}
          >
            <Home size={17} /> <span className="hidden sm:inline">Home</span>
          </button>
          <button
            onClick={() => {
              setSelectedArtist(null);
              setActiveTab('search');
            }}
            className={`flex items-center gap-1.5 transition ${activeTab === 'search' ? 'text-rose-400 drop-shadow-[0_0_8px_rgba(244,63,94,0.5)]' : 'text-slate-400 hover:text-white'}`}
          >
            <Search size={17} /> <span className="hidden sm:inline">Search</span>
          </button>
          <button
            onClick={() => {
              setSelectedArtist(null);
              setActiveTab('library');
            }}
            className={`flex items-center gap-1.5 transition ${activeTab === 'library' ? 'text-rose-400 drop-shadow-[0_0_8px_rgba(244,63,94,0.5)]' : 'text-slate-400 hover:text-white'}`}
          >
            <Library size={17} /> <span className="hidden sm:inline">Library</span>
          </button>
          <button
            onClick={() => {
              setSelectedArtist(null);
              setActiveTab('admin');
            }}
            className={`flex items-center gap-1.5 transition ${activeTab === 'admin' ? 'text-rose-400 drop-shadow-[0_0_8px_rgba(244,63,94,0.5)]' : 'text-slate-400 hover:text-white'}`}
          >
            <Shield size={17} /> <span className="hidden sm:inline">Admin</span>
          </button>
        </nav>

        <div className="flex items-center gap-3">
          {currentSong && (
            <button
              onClick={() => setShowLyricsModal(true)}
              className="p-2 rounded-full bg-slate-900 border border-slate-800 hover:bg-rose-500/20 hover:text-rose-400 text-rose-400 transition"
              title="Lyrics & Equalizer"
            >
              <Mic2 size={18} />
            </button>
          )}

          {user ? (
            <button
              onClick={() => supabase.auth.signOut()}
              className="text-xs bg-slate-900 hover:bg-slate-800 border border-slate-800 px-3.5 py-1.5 rounded-full transition"
            >
              Sign Out
            </button>
          ) : (
            <button
              onClick={() => setShowAuthModal(true)}
              className="flex items-center gap-1.5 text-xs bg-gradient-to-r from-rose-500 to-purple-600 text-white font-semibold px-4 py-2 rounded-full shadow-lg shadow-rose-500/20 hover:scale-105 transition"
            >
              <User size={14} /> Login
            </button>
          )}
        </div>
      </header>

      {/* Main Content Area */}
      <main className="max-w-7xl mx-auto px-4 md:px-8 pt-6">
        {/* Dedicated Artist Page View */}
        {selectedArtist ? (
          <div>
            <button
              onClick={() => setSelectedArtist(null)}
              className="flex items-center gap-2 text-sm text-slate-400 hover:text-white mb-6 transition"
            >
              <ArrowLeft size={16} /> Back
            </button>

            <div className="bg-gradient-to-r from-rose-950/40 via-purple-950/30 to-slate-900 border border-slate-800 rounded-3xl p-6 md:p-10 mb-8 shadow-xl">
              <span className="text-xs uppercase tracking-widest text-rose-400 font-bold">Verified Artist</span>
              <h1 className="text-3xl md:text-5xl font-extrabold mt-2 text-slate-100">{selectedArtist}</h1>
              <p className="text-sm text-slate-400 mt-2">Top tracks & live releases</p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
              {artistTracks.map((song) => (
                <SongCard key={song.id} song={song} list={artistTracks} />
              ))}
            </div>
          </div>
        ) : activeTab === 'admin' ? (
          <AdminDashboard onTrackAdded={loadCatalogAndTrending} />
        ) : activeTab === 'library' ? (
          <div className="space-y-8">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <h2 className="text-2xl font-bold">Your Synced Library</h2>
              <form onSubmit={createPlaylist} className="flex gap-2">
                <input
                  type="text"
                  placeholder="New playlist name..."
                  value={newPlaylistName}
                  onChange={(e) => setNewPlaylistName(e.target.value)}
                  className="bg-slate-900 border border-slate-800 rounded-full px-4 py-2 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-rose-500 transition"
                />
                <button
                  type="submit"
                  className="bg-gradient-to-r from-rose-500 to-purple-600 text-white font-semibold px-5 py-2 rounded-full text-sm flex items-center gap-1 shadow-md hover:scale-105 transition"
                >
                  <Plus size={16} /> Create
                </button>
              </form>
            </div>

            {playlists.length > 0 && (
              <div>
                <h3 className="text-lg font-semibold mb-3 text-slate-300">Your Playlists</h3>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  {playlists.map((pl) => (
                    <div key={pl.id} className="bg-slate-900/60 border border-slate-800 p-4 rounded-2xl shadow-md">
                      <div className="font-bold text-slate-200">{pl.name}</div>
                      <div className="text-xs text-rose-400 mt-1">Synced Playlist</div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div>
              <h3 className="text-lg font-semibold mb-3 text-slate-300">
                Liked Songs ({likedSongs.length})
              </h3>
              {likedSongs.length === 0 ? (
                <p className="text-sm text-slate-500">
                  {user ? 'Tap the heart icon on any song to save it here.' : 'Login to sync your liked songs across devices.'}
                </p>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                  {likedSongs.map((song) => (
                    <SongCard key={song.id} song={song} list={likedSongs} />
                  ))}
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="space-y-10">
            {activeTab === 'search' && (
              <form onSubmit={handleSearch}>
                <input
                  type="text"
                  placeholder="Search songs, artists, albums..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full md:w-1/2 bg-slate-900 border border-slate-800 rounded-2xl px-5 py-3.5 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-rose-500 transition shadow-inner"
                />
              </form>
            )}

            {/* Personalized Recommendations Section */}
            {activeTab === 'home' && recommendedSongs.length > 0 && (
              <section>
                <div className="flex items-center gap-2 mb-4">
                  <Sparkles className="text-rose-400" size={20} />
                  <h2 className="text-xl font-bold text-slate-200">Made For You</h2>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
                  {recommendedSongs.map((song) => (
                    <SongCard key={song.id} song={song} list={recommendedSongs} />
                  ))}
                </div>
              </section>
            )}

            {/* Main Catalog / Search Results */}
            <section>
              <h2 className="text-2xl font-bold mb-5 text-slate-200">
                {activeTab === 'search' ? 'Search Results' : 'Trending & Licensed Releases'}
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                {songs.map((song) => (
                  <SongCard key={song.id} song={song} list={songs} />
                ))}
              </div>
            </section>
          </div>
        )}
      </main>

      {/* Auth Modal */}
      {showAuthModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 max-w-sm w-full space-y-4 shadow-2xl">
            <h3 className="text-xl font-bold text-slate-100">Sync Your Music</h3>
            <p className="text-xs text-slate-400">Login or create an account to save playlists and liked songs.</p>
            <input
              type="email"
              placeholder="Email"
              value={authEmail}
              onChange={(e) => setAuthEmail(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-slate-100 placeholder-slate-600 focus:outline-none focus:border-rose-500 transition"
            />
            <input
              type="password"
              placeholder="Password (min 6 chars)"
              value={authPassword}
              onChange={(e) => setAuthPassword(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-slate-100 placeholder-slate-600 focus:outline-none focus:border-rose-500 transition"
            />
            <div className="flex gap-2 pt-2">
              <button
                onClick={(e) => handleAuth(e, 'login')}
                className="flex-1 bg-gradient-to-r from-rose-500 to-purple-600 text-white font-semibold py-3 rounded-xl text-sm shadow-lg shadow-rose-500/20 hover:scale-105 transition"
              >
                Login
              </button>
              <button
                onClick={(e) => handleAuth(e, 'signup')}
                className="flex-1 bg-slate-950 hover:bg-slate-800 border border-slate-800 text-slate-200 font-semibold py-3 rounded-xl text-sm transition"
              >
                Sign Up
              </button>
            </div>
            <button
              onClick={() => setShowAuthModal(false)}
              className="w-full text-xs text-slate-500 hover:text-slate-300 pt-2 transition"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      <LyricsAndEqModal isOpen={showLyricsModal} onClose={() => setShowLyricsModal(false)} />
      <PlayerBar />
    </div>
  );
}

export default function App() {
  return (
    <PlayerProvider>
      <MusicAppContent />
    </PlayerProvider>
  );
}
