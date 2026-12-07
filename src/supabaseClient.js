import { createClient } from '@supabase/supabase-js';

// Aapki Supabase Project Credentials
const projectId = 'rmskmbdsafuabxouxbmg';
const supabaseUrl = `https://${projectId}.supabase.co`;
const supabaseAnonKey = 'sb_publishable_WXYmVFdh_Ot82MTEzqhbOQ_5uBw22u9';

// Main Supabase Client
export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// ==========================================
// 🎵 MUSIC APP DATABASE HELPER FUNCTIONS
// ==========================================

// 1. Liked Songs Functions
export const toggleLikeSong = async (userId, song) => {
  // Check karein ki song pehle se liked hai ya nahi
  const { data: existing } = await supabase
    .from('liked_songs')
    .select('id')
    .eq('user_id', userId)
    .eq('track_id', String(song.id))
    .single();

  if (existing) {
    // Agar pehle se liked hai toh Unlike (delete) karein
    const { error } = await supabase
      .from('liked_songs')
      .delete()
      .eq('id', existing.id);
    return { liked: false, error };
  } else {
    // Agar liked nahi hai toh Like (insert) karein
    const { error } = await supabase.from('liked_songs').insert([
      {
        user_id: userId,
        track_id: String(song.id),
        title: song.title,
        artist: song.artist,
        album: song.album || 'Single',
        cover_url: song.coverUrl,
        audio_url: song.audioUrl,
      },
    ]);
    return { liked: true, error };
  }
};

export const getLikedSongs = async (userId) => {
  const { data, error } = await supabase
    .from('liked_songs')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });
  return { data: data || [], error };
};

// 2. Playlists Functions
export const createPlaylist = async (userId, name) => {
  const { data, error } = await supabase
    .from('playlists')
    .insert([{ user_id: userId, name }])
    .select()
    .single();
  return { data, error };
};

export const getUserPlaylists = async (userId) => {
  const { data, error } = await supabase
    .from('playlists')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });
  return { data: data || [], error };
};

export const addTrackToPlaylist = async (playlistId, song) => {
  const { data, error } = await supabase.from('playlist_tracks').insert([
    {
      playlist_id: playlistId,
      track_id: String(song.id),
      title: song.title,
      artist: song.artist,
      cover_url: song.coverUrl,
      audio_url: song.audioUrl,
    },
  ]);
  return { data, error };
};
import { createClient } from '@supabase/supabase-js';

const projectId = 'rmskmbdsafuabxouxbmg';
const supabaseUrl = `https://${projectId}.supabase.co`;
const supabaseAnonKey = 'sb_publishable_WXYmVFdh_Ot82MTEzqhbOQ_5uBw22u9';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export const toggleLikeSong = async (userId, song) => {
  const { data: existing } = await supabase
    .from('liked_songs')
    .select('id')
    .eq('user_id', userId)
    .eq('track_id', String(song.id))
    .single();

  if (existing) {
    const { error } = await supabase.from('liked_songs').delete().eq('id', existing.id);
    return { liked: false, error };
  } else {
    const { error } = await supabase.from('liked_songs').insert([
      {
        user_id: userId,
        track_id: String(song.id),
        title: song.title,
        artist: song.artist,
        album: song.album || 'Single',
        cover_url: song.coverUrl,
        audio_url: song.audioUrl,
      },
    ]);
    return { liked: true, error };
  }
};

export const getLikedSongs = async (userId) => {
  const { data, error } = await supabase
    .from('liked_songs')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });
  return { data: data || [], error };
};

export const createPlaylist = async (userId, name) => {
  const { data, error } = await supabase
    .from('playlists')
    .insert([{ user_id: userId, name }])
    .select()
    .single();
  return { data, error };
};

export const getUserPlaylists = async (userId) => {
  const { data, error } = await supabase
    .from('playlists')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });
  return { data: data || [], error };
};

export const addTrackToPlaylist = async (playlistId, song) => {
  const { data, error } = await supabase.from('playlist_tracks').insert([
    {
      playlist_id: playlistId,
      track_id: String(song.id),
      title: song.title,
      artist: song.artist,
      cover_url: song.coverUrl,
      audio_url: song.audioUrl,
    },
  ]);
  return { data, error };
};
