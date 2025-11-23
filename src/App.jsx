import React, { useState, useEffect } from 'react';
import { Music, Play, Pause, SkipForward, Plus, Trash2, Lock, Unlock, User, Settings, Clock, Filter, TrendingUp, Shuffle, History, BarChart3, Edit2, Save } from 'lucide-react';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

// Song Database (simulated library)
const SONG_DATABASE = [
  { id: 1, title: "Bohemian Rhapsody", artist: "Queen", genre: "Rock", year: 1975, duration: 355, restricted: false, mood: "Epic", audioUrl: "/audio/bohem-rap.mp3" },
  { id: 2, title: "Stairway to Heaven", artist: "Led Zeppelin", genre: "Rock", year: 1971, duration: 485, restricted: false, mood: "Epic", audioUrl: "/audio/stairway-to-heaven.mp3" },
  { id: 3, title: "Imagine", artist: "John Lennon", genre: "Pop", year: 1971, duration: 204, restricted: false, mood: "Calm", audioUrl: "/audio/imagine.mp3" },
  { id: 4, title: "Hotel California", artist: "Eagles", genre: "Rock", year: 1976, duration: 391, restricted: false, mood: "Mellow", audioUrl: "/audio/hotel-california.mp3" },
  { id: 5, title: "Billie Jean", artist: "Michael Jackson", genre: "Pop", year: 1982, duration: 294, restricted: false, mood: "Energetic", audioUrl: "/audio/billie-jean.mp3" },
  { id: 6, title: "Sweet Child O' Mine", artist: "Guns N' Roses", genre: "Rock", year: 1987, duration: 355, restricted: false, mood: "Energetic", audioUrl: "/audio/sweet-child-o-mine.mp3" },
  { id: 7, title: "Smells Like Teen Spirit", artist: "Nirvana", genre: "Grunge", year: 1991, duration: 300, restricted: false, mood: "Energetic", audioUrl: "/audio/smells-like-teen-spirit.mp3" },
  { id: 8, title: "Wonderwall", artist: "Oasis", genre: "Rock", year: 1995, duration: 259, restricted: false, mood: "Mellow", audioUrl: "/audio/wonderwall.mp3" },
  { id: 9, title: "Hey Jude", artist: "The Beatles", genre: "Rock", year: 1968, duration: 426, restricted: false, mood: "Uplifting", audioUrl: "/audio/hey-jude.mp3" },
  { id: 10, title: "One", artist: "U2", genre: "Rock", year: 1991, duration: 276, restricted: false, mood: "Emotional", audioUrl: "/audio/one.mp3" },
  { id: 11, title: "Thriller", artist: "Michael Jackson", genre: "Pop", year: 1982, duration: 358, restricted: false, mood: "Energetic", audioUrl: "/audio/thriller.mp3" },
  { id: 12, title: "Like a Rolling Stone", artist: "Bob Dylan", genre: "Folk", year: 1965, duration: 368, restricted: false, mood: "Rebellious", audioUrl: "/audio/like-a-rolling-stone.mp3" },
  { id: 13, title: "Purple Haze", artist: "Jimi Hendrix", genre: "Rock", year: 1967, duration: 171, restricted: false, mood: "Psychedelic", audioUrl: "/audio/purple-haze.mp3" },
  { id: 14, title: "Born to Run", artist: "Bruce Springsteen", genre: "Rock", year: 1975, duration: 270, restricted: false, mood: "Uplifting", audioUrl: "/audio/born-to-run.mp3" },
  { id: 15, title: "What's Going On", artist: "Marvin Gaye", genre: "Soul", year: 1971, duration: 232, restricted: false, mood: "Thoughtful", audioUrl: "/audio/whats-going-on.mp3" },
  { id: 16, title: "Respect", artist: "Aretha Franklin", genre: "Soul", year: 1967, duration: 149, restricted: false, mood: "Empowering", audioUrl: "/audio/respect.mp3" },
  { id: 17, title: "Good Vibrations", artist: "The Beach Boys", genre: "Pop", year: 1966, duration: 255, restricted: false, mood: "Uplifting", audioUrl: "/audio/good-vibrations.mp3" },
  { id: 18, title: "Born in the U.S.A.", artist: "Bruce Springsteen", genre: "Rock", year: 1984, duration: 281, restricted: false, mood: "Anthemic", audioUrl: "/audio/born-in-the-usa.mp3" },
  { id: 19, title: "Lose Yourself", artist: "Eminem", genre: "Hip-Hop", year: 2002, duration: 321, restricted: false, mood: "Motivational", audioUrl: "/audio/lose-yourself.mp3" },
  { id: 20, title: "Superstition", artist: "Stevie Wonder", genre: "Funk", year: 1972, duration: 245, restricted: false, mood: "Groovy", audioUrl: "/audio/superstition.mp3" },
];

// LocalStorage keys
const STORAGE_KEYS = {
  PLAYLISTS: 'dj_playlists',
  HISTORY: 'dj_song_history',
  SONGS: 'dj_songs',
  USERS: 'dj_users'
};

// Linked List Node for Playlist
class PlaylistNode {
  constructor(song) {
    this.song = song;
    this.next = null;
  }
}

// Linked List for Playlist Management
class PlaylistLinkedList {
  constructor() {
    this.head = null;
    this.size = 0;
  }

  add(song) {
    const node = new PlaylistNode(song);
    if (!this.head) {
      this.head = node;
    } else {
      let current = this.head;
      while (current.next) {
        current = current.next;
      }
      current.next = node;
    }
    this.size++;
  }

  remove(songId) {
    if (!this.head) return false;
    
    if (this.head.song.id === songId) {
      this.head = this.head.next;
      this.size--;
      return true;
    }

    let current = this.head;
    while (current.next) {
      if (current.next.song.id === songId) {
        current.next = current.next.next;
        this.size--;
        return true;
      }
      current = current.next;
    }
    return false;
  }

  toArray() {
    const arr = [];
    let current = this.head;
    while (current) {
      arr.push(current.song);
      current = current.next;
    }
    return arr;
  }

  getTotalDuration() {
    let total = 0;
    let current = this.head;
    while (current) {
      total += current.song.duration;
      current = current.next;
    }
    return total;
  }

  clear() {
    this.head = null;
    this.size = 0;
  }

  loadFromArray(songs) {
    this.clear();
    songs.forEach(song => this.add(song));
  }
}

// Queue for Active Playlist
class PlaylistQueue {
  constructor() {
    this.items = [];
  }

  enqueue(song) {
    this.items.push(song);
  }

  dequeue() {
    return this.items.shift();
  }

  peek() {
    return this.items[0];
  }

  isEmpty() {
    return this.items.length === 0;
  }

  toArray() {
    return [...this.items];
  }

  getTotalDuration() {
    return this.items.reduce((sum, song) => sum + song.duration, 0);
  }

  removeAt(index) {
    this.items.splice(index, 1);
  }
}

// Hash Table for Playlist Storage
class PlaylistHashTable {
  constructor(size = 50) {
    this.table = new Array(size);
    this.size = size;
  }

  hash(key) {
    let hash = 0;
    for (let i = 0; i < key.length; i++) {
      hash = (hash + key.charCodeAt(i) * i) % this.size;
    }
    return hash;
  }

  set(username, playlistName, playlist) {
    const key = `${username}:${playlistName}`;
    const index = this.hash(key);
    
    if (!this.table[index]) {
      this.table[index] = [];
    }
    
    const existing = this.table[index].findIndex(item => item.key === key);
    if (existing !== -1) {
      this.table[index][existing] = { key, playlist };
    } else {
      this.table[index].push({ key, playlist });
    }
  }

  get(username, playlistName) {
    const key = `${username}:${playlistName}`;
    const index = this.hash(key);
    
    if (!this.table[index]) return null;
    
    const item = this.table[index].find(item => item.key === key);
    return item ? item.playlist : null;
  }

  getAllForUser(username) {
    const playlists = [];
    for (let bucket of this.table) {
      if (bucket) {
        for (let item of bucket) {
          if (item.key.startsWith(`${username}:`)) {
            playlists.push(item.playlist);
          }
        }
      }
    }
    return playlists;
  }

  getAll() {
    const playlists = [];
    for (let bucket of this.table) {
      if (bucket) {
        for (let item of bucket) {
          playlists.push(item.playlist);
        }
      }
    }
    return playlists;
  }

  delete(username, playlistName) {
    const key = `${username}:${playlistName}`;
    const index = this.hash(key);
    
    if (!this.table[index]) return false;
    
    const itemIndex = this.table[index].findIndex(item => item.key === key);
    if (itemIndex !== -1) {
      this.table[index].splice(itemIndex, 1);
      return true;
    }
    return false;
  }

  toJSON() {
    return JSON.stringify(this.table);
  }

  fromJSON(json) {
    this.table = JSON.parse(json);
  }
}

const DJPlaylistSystem = () => {
  const [songs, setSongs] = useState(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.SONGS);
    return saved ? JSON.parse(saved) : [...SONG_DATABASE];
  });
  
  const [currentPlaylist] = useState(new PlaylistLinkedList());
  const [playlistSongs, setPlaylistSongs] = useState([]);
  const [activeQueue] = useState(new PlaylistQueue());
  const [queueSongs, setQueueSongs] = useState([]);
  const [currentUser, setCurrentUser] = useState({ name: 'DJ_User', isAdmin: false });
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentSongIndex, setCurrentSongIndex] = useState(0);
  const [filterType, setFilterType] = useState('all');
  const [filterValue, setFilterValue] = useState('');
  const [selectedSong, setSelectedSong] = useState(null);
  const [showStats, setShowStats] = useState(false);
  const [view, setView] = useState('library');
  const [playlistHashTable] = useState(() => {
    const ht = new PlaylistHashTable();
    const saved = localStorage.getItem(STORAGE_KEYS.PLAYLISTS);
    if (saved) {
      ht.fromJSON(saved);
    }
    return ht;
  });
  const [playlistName, setPlaylistName] = useState('');
  const [users, setUsers] = useState(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.USERS);
    return saved ? JSON.parse(saved) : [
      { id: 1, name: 'DJ_User', isAdmin: false },
      { id: 2, name: 'MainAdmin', isAdmin: true }
    ];
  });
  
  const [songHistory, setSongHistory] = useState(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.HISTORY);
    return saved ? JSON.parse(saved).map(h => ({...h, timestamp: new Date(h.timestamp)})) : [];
  });
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [randomConfig, setRandomConfig] = useState({
    genre: '',
    mood: '',
    artist: ''
  });
  const [showRandomConfig, setShowRandomConfig] = useState(false);
  const [editingPlaylist, setEditingPlaylist] = useState(null);
  const [audioPlayer] = useState(new Audio());
  const [isAudioPlaying, setIsAudioPlaying] = useState(false);

  // Save to localStorage whenever data changes
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.SONGS, JSON.stringify(songs));
  }, [songs]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(songHistory));
  }, [songHistory]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.PLAYLISTS, playlistHashTable.toJSON());
  }, [playlistHashTable.table]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
  }, [users]);

  // Audio player controls
  useEffect(() => {
    audioPlayer.addEventListener('ended', () => {
      setIsAudioPlaying(false);
      skipSong();
    });

    return () => {
      audioPlayer.removeEventListener('ended', () => {});
    };
  }, [currentSongIndex, queueSongs]);

  const playAudio = (song) => {
  if (song.audioUrl) {
    audioPlayer.src = song.audioUrl;
    audioPlayer.play()
      .then(() => {
        setIsAudioPlaying(true);
      })
      .catch(error => {
        console.error('Playback error:', error);
        alert('Could not play audio. Make sure the MP3 file exists in public/audio/');
      });
  } else {
    alert('No audio file specified for this song.');
  }
};

  const pauseAudio = () => {
    audioPlayer.pause();
    setIsAudioPlaying(false);
  };

  // Track song plays
  const trackSongPlay = (song) => {
    const playRecord = {
      song: song,
      user: currentUser.name,
      timestamp: new Date(),
      date: new Date().toLocaleDateString()
    };
    setSongHistory(prev => [...prev, playRecord]);
  };

  // Smart song suggestions with feedback
  const generateSmartSuggestions = () => {
    if (playlistSongs.length === 0) {
      alert('Add some songs to your playlist first to get smart suggestions!');
      setSuggestions([]);
      setShowSuggestions(false);
      return;
    }

    const traits = {
      genres: {},
      artists: {},
      moods: {},
      years: {}
    };

    playlistSongs.forEach(song => {
      traits.genres[song.genre] = (traits.genres[song.genre] || 0) + 1;
      traits.artists[song.artist] = (traits.artists[song.artist] || 0) + 1;
      traits.moods[song.mood] = (traits.moods[song.mood] || 0) + 1;
      const decade = Math.floor(song.year / 10) * 10;
      traits.years[decade] = (traits.years[decade] || 0) + 1;
    });

    const topGenre = Object.keys(traits.genres).reduce((a, b) => 
      traits.genres[a] > traits.genres[b] ? a : b, Object.keys(traits.genres)[0]);
    const topMood = Object.keys(traits.moods).reduce((a, b) => 
      traits.moods[a] > traits.moods[b] ? a : b, Object.keys(traits.moods)[0]);

    const playlistIds = new Set(playlistSongs.map(s => s.id));
    const similarSongs = songs
      .filter(song => !playlistIds.has(song.id) && !song.restricted)
      .map(song => {
        let score = 0;
        if (song.genre === topGenre) score += 3;
        if (song.mood === topMood) score += 2;
        if (traits.artists[song.artist]) score += 2;
        return { song, score };
      })
      .filter(item => item.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 5)
      .map(item => item.song);

    if (similarSongs.length === 0) {
      alert('No similar songs found! Try adding more diverse songs to your playlist.');
      setSuggestions([]);
      setShowSuggestions(false);
    } else {
      setSuggestions(similarSongs);
      setShowSuggestions(true);
    }
  };

  // Improved random playlist generation
  const generateRandomPlaylist = () => {
    let availableSongs = songs.filter(s => !s.restricted);

    if (randomConfig.genre) {
      availableSongs = availableSongs.filter(s => s.genre === randomConfig.genre);
    }
    if (randomConfig.mood) {
      availableSongs = availableSongs.filter(s => s.mood === randomConfig.mood);
    }
    if (randomConfig.artist) {
      availableSongs = availableSongs.filter(s => s.artist === randomConfig.artist);
    }

    if (availableSongs.length === 0) {
      alert('No songs match the selected criteria!');
      return;
    }

    const totalAvailableDuration = availableSongs.reduce((sum, s) => sum + s.duration, 0);
    const minDuration = 3600;
    const maxDuration = 10800;

    if (totalAvailableDuration < minDuration) {
      alert(`Not enough songs! Available songs total only ${formatTotalDuration(totalAvailableDuration)}. Need at least 1 hour.`);
      return;
    }

    // Keep existing songs if any
    let totalDuration = currentPlaylist.getTotalDuration();
    const existingSongIds = new Set(playlistSongs.map(s => s.id));
    
    // Filter out songs already in playlist
    availableSongs = availableSongs.filter(s => !existingSongIds.has(s.id));
    
    // Shuffle available songs
    const shuffled = [...availableSongs].sort(() => Math.random() - 0.5);

    // Add songs until we reach valid duration
    for (const song of shuffled) {
      if (totalDuration >= minDuration && totalDuration + song.duration > maxDuration) {
        break;
      }
      
      if (totalDuration + song.duration <= maxDuration) {
        currentPlaylist.add(song);
        totalDuration += song.duration;
      }
      
      if (totalDuration >= minDuration && totalDuration <= maxDuration) {
        // Check if we can fit one more song
        const remainingSpace = maxDuration - totalDuration;
        const canFitMore = shuffled.some(s => 
          !playlistSongs.some(ps => ps.id === s.id) && 
          !currentPlaylist.toArray().some(ps => ps.id === s.id) &&
          s.duration <= remainingSpace
        );
        if (!canFitMore) break;
      }
    }

    totalDuration = currentPlaylist.getTotalDuration();

    if (totalDuration < minDuration) {
      alert(`Could not generate a valid playlist. Only reached ${formatTotalDuration(totalDuration)}. Try different filters or "Any" options.`);
      // Don't clear - keep what was added
    } else {
      setPlaylistSongs(currentPlaylist.toArray());
      setShowRandomConfig(false);
      alert(`Random playlist ${existingSongIds.size > 0 ? 'filled' : 'generated'}! Duration: ${formatTotalDuration(totalDuration)}`);
    }
  };

  // Get user statistics
  const getUserStats = (username) => {
    const userHistory = songHistory.filter(h => h.user === username);
    
    const stats = {
      totalPlays: userHistory.length,
      genreCounts: {},
      artistCounts: {},
      moodCounts: {},
      recentPlays: userHistory.slice(-10).reverse()
    };

    userHistory.forEach(record => {
      const song = record.song;
      stats.genreCounts[song.genre] = (stats.genreCounts[song.genre] || 0) + 1;
      stats.artistCounts[song.artist] = (stats.artistCounts[song.artist] || 0) + 1;
      stats.moodCounts[song.mood] = (stats.moodCounts[song.mood] || 0) + 1;
    });

    return stats;
  };

  // Get song frequency data
  const getSongFrequencyData = (songId, days = 30) => {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - days);

    const relevantPlays = songHistory.filter(h => 
      h.song.id === songId && new Date(h.timestamp) >= cutoffDate
    );

    const dateGroups = {};
    relevantPlays.forEach(play => {
      const date = play.date;
      dateGroups[date] = (dateGroups[date] || 0) + 1;
    });

    const data = [];
    for (let i = days - 1; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const dateStr = date.toLocaleDateString();
      data.push({
        date: dateStr.substring(0, 5),
        plays: dateGroups[dateStr] || 0
      });
    }

    return data;
  };

  const formatDuration = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const formatTotalDuration = (seconds) => {
    const hours = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    return `${hours}h ${mins}m`;
  };

  const addToPlaylist = (song) => {
    if (song.restricted && !currentUser.isAdmin) {
      alert('This song is restricted!');
      return;
    }
    currentPlaylist.add(song);
    setPlaylistSongs(currentPlaylist.toArray());
  };

  const removeFromPlaylist = (songId) => {
    currentPlaylist.remove(songId);
    setPlaylistSongs(currentPlaylist.toArray());
  };

  const isValidPlaylistDuration = () => {
    const total = currentPlaylist.getTotalDuration();
    return total >= 3600 && total <= 10800;
  };

  const loadPlaylistToQueue = () => {
    if (!isValidPlaylistDuration()) {
      alert('Playlist must be between 1 and 3 hours!');
      return;
    }
    
    const songs = currentPlaylist.toArray();
    activeQueue.items = [...songs];
    setQueueSongs(activeQueue.toArray());
    setIsPlaying(false);
    setCurrentSongIndex(0);
    alert('Playlist loaded to queue!');
  };

  const togglePlay = () => {
    if (activeQueue.isEmpty()) {
      alert('Queue is empty!');
      return;
    }
    
    const currentSong = queueSongs[currentSongIndex];
    
    if (!isPlaying) {
      trackSongPlay(currentSong);
      playAudio(currentSong);
    } else {
      pauseAudio();
    }
    
    setIsPlaying(!isPlaying);
  };

  const skipSong = () => {
    if (currentSongIndex < queueSongs.length - 1) {
      const nextIndex = currentSongIndex + 1;
      setCurrentSongIndex(nextIndex);
      if (isPlaying) {
        trackSongPlay(queueSongs[nextIndex]);
        playAudio(queueSongs[nextIndex]);
      }
    } else {
      pauseAudio();
      setIsPlaying(false);
      setCurrentSongIndex(0);
    }
  };

  const addToActiveQueue = (song) => {
    if (song.restricted && !currentUser.isAdmin) {
      alert('This song is restricted!');
      return;
    }
    activeQueue.enqueue(song);
    setQueueSongs(activeQueue.toArray());
    alert(`"${song.title}" added to queue!`);
  };

  const removeFromQueue = (index) => {
    activeQueue.removeAt(index);
    setQueueSongs(activeQueue.toArray());
    if (currentSongIndex >= queueSongs.length - 1) {
      setCurrentSongIndex(Math.max(0, queueSongs.length - 2));
    }
  };

  const toggleRestriction = (songId) => {
    if (!currentUser.isAdmin) {
      alert('Only admins can restrict songs!');
      return;
    }
    setSongs(songs.map(song => 
      song.id === songId ? { ...song, restricted: !song.restricted } : song
    ));
  };

  const getFilteredSongs = () => {
    let filtered = [...songs];
    
    if (filterType === 'artist' && filterValue) {
      filtered = filtered.filter(s => s.artist === filterValue);
    } else if (filterType === 'genre' && filterValue) {
      filtered = filtered.filter(s => s.genre === filterValue);
    } else if (filterType === 'year' && filterValue) {
      filtered = filtered.filter(s => s.year.toString() === filterValue);
    }
    
    return filtered;
  };

  const getUniqueValues = (key) => {
    return [...new Set(songs.map(s => s[key]))].sort();
  };

  const savePlaylist = () => {
    if (!playlistName.trim()) {
      alert('Please enter a playlist name!');
      return;
    }
    if (!isValidPlaylistDuration()) {
      alert('Playlist must be between 1 and 3 hours to save!');
      return;
    }
    
    const newPlaylist = {
      id: editingPlaylist ? editingPlaylist.id : Date.now(),
      name: playlistName,
      songs: currentPlaylist.toArray(),
      createdBy: currentUser.name,
      duration: currentPlaylist.getTotalDuration(),
      createdAt: editingPlaylist ? editingPlaylist.createdAt : new Date()
    };
    
    // Delete old playlist if editing
    if (editingPlaylist) {
      playlistHashTable.delete(currentUser.name, editingPlaylist.name);
    }
    
    playlistHashTable.set(currentUser.name, playlistName, newPlaylist);
    setPlaylistName('');
    setEditingPlaylist(null);
    alert(editingPlaylist ? 'Playlist updated!' : 'Playlist saved!');
  };

  const loadSavedPlaylist = (playlist) => {
    currentPlaylist.clear();
    playlist.songs.forEach(song => currentPlaylist.add(song));
    setPlaylistSongs(currentPlaylist.toArray());
    setView('playlist');
  };

  const editPlaylist = (playlist) => {
    setEditingPlaylist(playlist);
    setPlaylistName(playlist.name);
    currentPlaylist.loadFromArray(playlist.songs);
    setPlaylistSongs(currentPlaylist.toArray());
    setView('playlist');
  };

  const deletePlaylist = (playlist) => {
    if (confirm(`Delete playlist "${playlist.name}"?`)) {
      playlistHashTable.delete(playlist.createdBy, playlist.name);
      alert('Playlist deleted!');
      // Force re-render
      setView('saved');
    }
  };

  const toggleAdminStatus = (userId) => {
    if (!currentUser.isAdmin) {
      alert('Only admins can change admin status!');
      return;
    }
    setUsers(users.map(u => 
      u.id === userId ? { ...u, isAdmin: !u.isAdmin } : u
    ));
  };

  const switchUser = (user) => {
    setCurrentUser(user);
  };

  const filteredSongs = getFilteredSongs();
  const playlistDuration = currentPlaylist.getTotalDuration();
  const queueDuration = activeQueue.getTotalDuration();
  const currentUserStats = getUserStats(currentUser.name);
  const allSavedPlaylists = playlistHashTable.getAll();

  const genreChartData = Object.entries(currentUserStats.genreCounts).map(([genre, count]) => ({
    name: genre,
    value: count
  }));

  const artistChartData = Object.entries(currentUserStats.artistCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([artist, count]) => ({
      artist,
      plays: count
    }));

  const COLORS = ['#8b5cf6', '#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#ec4899'];

  return (
    <div className="w-full min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 text-white p-4">
      <div className="max-w-7xl mx-auto flex flex-col">
        <div className="bg-black/30 backdrop-blur-sm rounded-lg p-4 mb-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Music className="w-8 h-8" />
              <h1 className="text-3xl font-bold">DJ Playlist System</h1>
            </div>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2 bg-white/10 px-4 py-2 rounded-lg">
                <User className="w-5 h-5" />
                <span className="font-semibold">{currentUser.name}</span>
                {currentUser.isAdmin && (
                  <span className="bg-yellow-500 text-black px-2 py-0.5 rounded text-xs">ADMIN</span>
                )}
              </div>
            </div>
          </div>
          
          <div className="flex gap-2 mt-4 flex-wrap">
            <button onClick={() => setView('library')} className={`px-4 py-2 rounded ${view === 'library' ? 'bg-purple-600' : 'bg-white/10'}`}>
              Song Library
            </button>
            <button onClick={() => setView('playlist')} className={`px-4 py-2 rounded ${view === 'playlist' ? 'bg-purple-600' : 'bg-white/10'}`}>
              Current Playlist {editingPlaylist && <Edit2 className="w-3 h-3 inline ml-1" />}
            </button>
            <button onClick={() => setView('queue')} className={`px-4 py-2 rounded ${view === 'queue' ? 'bg-purple-600' : 'bg-white/10'}`}>
              Active Queue
            </button>
            <button onClick={() => setView('saved')} className={`px-4 py-2 rounded ${view === 'saved' ? 'bg-purple-600' : 'bg-white/10'}`}>
              Saved Playlists
            </button>
            <button onClick={() => setView('history')} className={`px-4 py-2 rounded flex items-center gap-2 ${view === 'history' ? 'bg-purple-600' : 'bg-white/10'}`}>
              <History className="w-4 h-4" /> History
            </button>
            <button onClick={() => setView('statistics')} className={`px-4 py-2 rounded flex items-center gap-2 ${view === 'statistics' ? 'bg-purple-600' : 'bg-white/10'}`}>
              <BarChart3 className="w-4 h-4" /> Statistics
            </button>
            <button onClick={() => setView('users')} className={`px-4 py-2 rounded ${view === 'users' ? 'bg-purple-600' : 'bg-white/10'}`}>
              User Management
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-auto">
          {view === 'library' && (
  <div className="bg-black/30 backdrop-blur-sm rounded-lg p-6">
    <h2 className="text-2xl font-bold mb-4">Song Library</h2>
    
    {/* Filter Controls */}
    <div className="flex gap-4 mb-4 flex-wrap">
      <select value={filterType} onChange={(e) => { setFilterType(e.target.value); setFilterValue(''); }} className="bg-white/10 px-4 py-2 rounded">
        <option value="all">All Songs ({songs.length})</option>
        <option value="artist">By Artist</option>
        <option value="genre">By Genre</option>
        <option value="year">By Year</option>
      </select>
      
      {filterType !== 'all' && (
        <select value={filterValue} onChange={(e) => setFilterValue(e.target.value)} className="bg-white/10 px-4 py-2 rounded">
          <option value="">Select {filterType}</option>
          {getUniqueValues(filterType).map(val => (
            <option key={val} value={val}>{val}</option>
          ))}
        </select>
      )}
    </div>

    {/* Song List */}
    <div className="space-y-2 max-h-[600px] overflow-y-auto">
      {filteredSongs.map(song => (
        <div key={song.id} className="bg-white/10 p-3 rounded flex items-center justify-between hover:bg-white/20 transition">
          <div className="flex-1">
            <div className="font-semibold">{song.title}</div>
            <div className="text-sm opacity-75">{song.artist} • {song.genre} • {song.year} • {song.mood}</div>
            <div className="text-xs opacity-60">
              {formatDuration(song.duration)}
              {song.audioUrl && <span className="ml-2 text-green-400"></span>}
            </div>
          </div>
          <div className="flex gap-2">
            <button onClick={() => { setSelectedSong(song); setShowStats(true); }} className="bg-blue-600 hover:bg-blue-700 px-3 py-1 rounded text-sm">
              Stats
            </button>
            <button onClick={() => addToPlaylist(song)} className="bg-green-600 hover:bg-green-700 px-3 py-1 rounded flex items-center gap-1" title="Add to Current Playlist">
              <Plus className="w-4 h-4" />
            </button>
            <button onClick={() => addToActiveQueue(song)} className="bg-purple-600 hover:bg-purple-700 px-3 py-1 rounded flex items-center gap-1" title="Add to Queue">
              <Play className="w-4 h-4" />
            </button>
            {currentUser.isAdmin && (
              <button onClick={() => toggleRestriction(song.id)} className={`px-3 py-1 rounded ${song.restricted ? 'bg-red-600' : 'bg-yellow-600'}`}>
                {song.restricted ? <Lock className="w-4 h-4" /> : <Unlock className="w-4 h-4" />}
              </button>
            )}
          </div>
        </div>
      ))}
    </div>
  </div>
)}

          {view === 'playlist' && (
            <div className="bg-black/30 backdrop-blur-sm rounded-lg p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-2xl font-bold">
                  {editingPlaylist ? `Editing: ${editingPlaylist.name}` : 'Current Playlist'}
                </h2>
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-2">
                    <Clock className="w-5 h-5" />
                    <span className={`font-semibold ${isValidPlaylistDuration() ? 'text-green-400' : 'text-red-400'}`}>
                      {formatTotalDuration(playlistDuration)}
                    </span>
                    <span className="text-sm opacity-75">(1-3 hours required)</span>
                  </div>
                </div>
              </div>

              <div className="flex gap-2 mb-4 flex-wrap">
                <input
                  type="text"
                  value={playlistName}
                  onChange={(e) => setPlaylistName(e.target.value)}
                  placeholder="Playlist name..."
                  className="flex-1 min-w-[200px] bg-white/10 px-4 py-2 rounded"
                />
                <button onClick={savePlaylist} className="bg-blue-600 hover:bg-blue-700 px-6 py-2 rounded flex items-center gap-2">
                  <Save className="w-4 h-4" /> {editingPlaylist ? 'Update Playlist' : 'Save Playlist'}
                </button>
                {editingPlaylist && (
                  <button onClick={() => { setEditingPlaylist(null); setPlaylistName(''); }} className="bg-gray-600 hover:bg-gray-700 px-6 py-2 rounded">
                    Cancel Edit
                  </button>
                )}
                <button onClick={loadPlaylistToQueue} className="bg-purple-600 hover:bg-purple-700 px-6 py-2 rounded">
                  Load to Queue
                </button>
                <button onClick={generateSmartSuggestions} className="bg-green-600 hover:bg-green-700 px-6 py-2 rounded flex items-center gap-2">
                  <TrendingUp className="w-4 h-4" /> Smart Suggestions
                </button>
                <button onClick={() => setShowRandomConfig(true)} className="bg-orange-600 hover:bg-orange-700 px-6 py-2 rounded flex items-center gap-2">
                  <Shuffle className="w-4 h-4" /> Random Fill
                </button>
              </div>

              {showSuggestions && suggestions.length > 0 && (
                <div className="bg-green-900/30 border border-green-500/50 rounded-lg p-4 mb-4">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="font-bold flex items-center gap-2">
                      <TrendingUp className="w-5 h-5" /> Smart Suggestions (Based on your playlist)
                    </h3>
                    <button onClick={() => setShowSuggestions(false)} className="text-sm opacity-75 hover:opacity-100">
                      Hide
                    </button>
                  </div>
                  <div className="space-y-2">
                    {suggestions.map(song => (
                      <div key={song.id} className="bg-white/10 p-2 rounded flex items-center justify-between">
                        <div className="flex-1">
                          <div className="font-semibold text-sm">{song.title}</div>
                          <div className="text-xs opacity-75">{song.artist} • {song.genre} • {song.mood}</div>
                        </div>
                        <button onClick={() => addToPlaylist(song)} className="bg-green-600 hover:bg-green-700 px-3 py-1 rounded">
                          <Plus className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="space-y-2 max-h-[500px] overflow-y-auto">
                {playlistSongs.length === 0 ? (
                  <div className="text-center py-12 opacity-50">
                    No songs in playlist. Add songs from the library or use Random Fill.
                  </div>
                ) : (
                  playlistSongs.map((song, index) => (
                    <div key={`${song.id}-${index}`} className="bg-white/10 p-3 rounded flex items-center justify-between">
                      <div className="flex-1">
                        <div className="font-semibold">{song.title}</div>
                        <div className="text-sm opacity-75">{song.artist} • {formatDuration(song.duration)}</div>
                      </div>
                      <button onClick={() => removeFromPlaylist(song.id)} className="bg-red-600 hover:bg-red-700 px-3 py-1 rounded">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {view === 'queue' && (
            <div className="bg-black/30 backdrop-blur-sm rounded-lg p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-2xl font-bold">Active Queue</h2>
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-2">
                    <Clock className="w-5 h-5" />
                    <span className="font-semibold">{formatTotalDuration(queueDuration)}</span>
                  </div>
                  <button onClick={togglePlay} className={`px-6 py-2 rounded flex items-center gap-2 ${isPlaying ? 'bg-yellow-600' : 'bg-green-600'}`}>
                    {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}
                    {isPlaying ? 'Pause' : 'Play'}
                  </button>
                  <button onClick={skipSong} className="bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded">
                    <SkipForward className="w-5 h-5" />
                  </button>
                </div>
              </div>

              {queueSongs.length > 0 && (
                <div className="bg-gradient-to-r from-purple-600 to-blue-600 p-4 rounded-lg mb-4">
                  <div className="text-sm opacity-75 mb-1">
                    {isPlaying ? '🎵 Now Playing' : '⏸️ Paused'}
                  </div>
                  <div className="text-xl font-bold">{queueSongs[currentSongIndex]?.title}</div>
                  <div className="text-sm">{queueSongs[currentSongIndex]?.artist}</div>
                  {isAudioPlaying && <div className="text-xs mt-2 opacity-75">🔊 Audio playing...</div>}
                </div>
              )}

              <div className="space-y-2 max-h-[500px] overflow-y-auto">
                {queueSongs.length === 0 ? (
                  <div className="text-center py-12 opacity-50">
                    Queue is empty. Load a playlist or add songs directly from the library.
                  </div>
                ) : (
                  queueSongs.map((song, index) => (
                    <div key={`${song.id}-${index}`} className={`p-3 rounded flex items-center justify-between ${index === currentSongIndex ? 'bg-purple-600' : 'bg-white/10'}`}>
                      <div className="flex items-center gap-3 flex-1">
                        <span className="text-sm opacity-75">#{index + 1}</span>
                        <div>
                          <div className="font-semibold">{song.title}</div>
                          <div className="text-sm opacity-75">{song.artist} • {formatDuration(song.duration)}</div>
                        </div>
                      </div>
                      <button onClick={() => removeFromQueue(index)} className="bg-red-600 hover:bg-red-700 px-3 py-1 rounded">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {view === 'saved' && (
            <div className="bg-black/30 backdrop-blur-sm rounded-lg p-6">
              <h2 className="text-2xl font-bold mb-4">Saved Playlists (Hash Table Storage)</h2>
              <div className="space-y-3 max-h-[600px] overflow-y-auto">
                {allSavedPlaylists.length === 0 ? (
                  <div className="text-center py-12 opacity-50">
                    No saved playlists yet. Create and save a playlist to see it here!
                  </div>
                ) : (
                  allSavedPlaylists.map(playlist => (
                    <div key={playlist.id} className="bg-white/10 p-4 rounded">
                      <div className="flex items-center justify-between mb-2">
                        <div>
                          <div className="text-xl font-bold">{playlist.name}</div>
                          <div className="text-sm opacity-75">
                            Created by {playlist.createdBy} • {playlist.songs.length} songs • {formatTotalDuration(playlist.duration)}
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <button onClick={() => loadSavedPlaylist(playlist)} className="bg-purple-600 hover:bg-purple-700 px-4 py-2 rounded" title="Load to Current Playlist">
                            Load
                          </button>
                          <button onClick={() => editPlaylist(playlist)} className="bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded flex items-center gap-2" title="Edit Playlist">
                            <Edit2 className="w-4 h-4" /> Edit
                          </button>
                          <button onClick={() => deletePlaylist(playlist)} className="bg-red-600 hover:bg-red-700 px-4 py-2 rounded" title="Delete Playlist">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {view === 'history' && (
            <div className="bg-black/30 backdrop-blur-sm rounded-lg p-6">
              <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
                <History className="w-6 h-6" /> Song Play History (Persistent)
              </h2>
              
              <div className="mb-4 text-sm opacity-75">
                Total plays across all sessions: {songHistory.length}
              </div>

              <div className="space-y-2 max-h-[600px] overflow-y-auto">
                {songHistory.length === 0 ? (
                  <div className="text-center py-12 opacity-50">
                    No play history yet. Start playing songs to build your history!
                  </div>
                ) : (
                  [...songHistory].reverse().map((record, index) => (
                    <div key={index} className="bg-white/10 p-3 rounded">
                      <div className="flex items-center justify-between">
                        <div className="flex-1">
                          <div className="font-semibold">{record.song.title}</div>
                          <div className="text-sm opacity-75">{record.song.artist} • {record.song.genre}</div>
                        </div>
                        <div className="text-right text-sm opacity-75">
                          <div>{record.user}</div>
                          <div>{new Date(record.timestamp).toLocaleString()}</div>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {view === 'statistics' && (
            <div className="bg-black/30 backdrop-blur-sm rounded-lg p-6">
              <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
                <BarChart3 className="w-6 h-6" /> User Statistics - {currentUser.name}
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-white/10 p-4 rounded-lg">
                  <h3 className="font-bold mb-3">Summary</h3>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span>Total Plays:</span>
                      <span className="font-bold">{currentUserStats.totalPlays}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Unique Genres:</span>
                      <span className="font-bold">{Object.keys(currentUserStats.genreCounts).length}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Unique Artists:</span>
                      <span className="font-bold">{Object.keys(currentUserStats.artistCounts).length}</span>
                    </div>
                  </div>
                </div>

                <div className="bg-white/10 p-4 rounded-lg">
                  <h3 className="font-bold mb-3">Recent Plays</h3>
                  <div className="space-y-2 max-h-[200px] overflow-y-auto">
                    {currentUserStats.recentPlays.length === 0 ? (
                      <div className="text-sm opacity-50">No recent plays</div>
                    ) : (
                      currentUserStats.recentPlays.map((record, i) => (
                        <div key={i} className="text-sm">
                          <div className="font-semibold">{record.song.title}</div>
                          <div className="opacity-75 text-xs">{record.song.artist}</div>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                {genreChartData.length > 0 && (
                  <div className="bg-white/10 p-4 rounded-lg md:col-span-2">
                    <h3 className="font-bold mb-3">Genre Distribution</h3>
                    <ResponsiveContainer width="100%" height={300}>
                      <PieChart>
                        <Pie
                          data={genreChartData}
                          cx="50%"
                          cy="50%"
                          labelLine={false}
                          label={({name, percent}) => `${name} ${(percent * 100).toFixed(0)}%`}
                          outerRadius={80}
                          fill="#8884d8"
                          dataKey="value"
                        >
                          {genreChartData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                )}

                {artistChartData.length > 0 && (
                  <div className="bg-white/10 p-4 rounded-lg md:col-span-2">
                    <h3 className="font-bold mb-3">Top Artists</h3>
                    <ResponsiveContainer width="100%" height={300}>
                      <BarChart data={artistChartData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#ffffff20" />
                        <XAxis dataKey="artist" stroke="#fff" />
                        <YAxis stroke="#fff" />
                        <Tooltip contentStyle={{ backgroundColor: '#1f2937', border: 'none' }} />
                        <Bar dataKey="plays" fill="#8b5cf6" />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </div>
            </div>
          )}

          {view === 'users' && (
            <div className="bg-black/30 backdrop-blur-sm rounded-lg p-6">
              <h2 className="text-2xl font-bold mb-4">User Management</h2>
              <div className="space-y-3">
                {users.map(user => (
                  <div key={user.id} className="bg-white/10 p-4 rounded flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <User className="w-6 h-6" />
                      <div>
                        <div className="font-semibold">{user.name}</div>
                        <div className="text-sm opacity-75">
                          {user.isAdmin ? 'Administrator' : 'Regular User'}
                        </div>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <button onClick={() => switchUser(user)} className="bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded">
                        Switch to User
                      </button>
                      {currentUser.isAdmin && (
                        <button onClick={() => toggleAdminStatus(user.id)} className={`px-4 py-2 rounded ${user.isAdmin ? 'bg-yellow-600' : 'bg-gray-600'}`}>
                          {user.isAdmin ? 'Remove Admin' : 'Make Admin'}
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {showStats && selectedSong && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-gray-900 rounded-lg p-6 max-w-3xl w-full mx-4 max-h-[90vh] overflow-y-auto">
            <h3 className="text-2xl font-bold mb-4">Song Statistics</h3>
            <div className="space-y-4">
              <div>
                <div className="text-sm opacity-75">Title</div>
                <div className="text-lg font-semibold">{selectedSong.title}</div>
              </div>
              <div>
                <div className="text-sm opacity-75">Artist</div>
                <div className="text-lg">{selectedSong.artist}</div>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div>
                  <div className="text-sm opacity-75">Genre</div>
                  <div className="font-semibold">{selectedSong.genre}</div>
                </div>
                <div>
                  <div className="text-sm opacity-75">Year</div>
                  <div className="font-semibold">{selectedSong.year}</div>
                </div>
                <div>
                  <div className="text-sm opacity-75">Duration</div>
                  <div className="font-semibold">{formatDuration(selectedSong.duration)}</div>
                </div>
                <div>
                  <div className="text-sm opacity-75">Mood</div>
                  <div className="font-semibold">{selectedSong.mood}</div>
                </div>
              </div>
              <div>
                <div className="text-sm opacity-75">Status</div>
                <div className={`font-semibold ${selectedSong.restricted ? 'text-red-400' : 'text-green-400'}`}>
                  {selectedSong.restricted ? 'Restricted' : 'Available'}
                </div>
              </div>

              <div className="mt-6">
                <h4 className="font-bold mb-3">Play Frequency (Last 30 Days)</h4>
                <ResponsiveContainer width="100%" height={250}>
                  <LineChart data={getSongFrequencyData(selectedSong.id, 30)}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#ffffff20" />
                    <XAxis 
                      dataKey="date" 
                      stroke="#fff" 
                      tick={{fontSize: 10}}
                      interval={4}
                    />
                    <YAxis stroke="#fff" label={{ value: 'Plays', angle: -90, position: 'insideLeft', fill: '#fff' }} />
                    <Tooltip contentStyle={{ backgroundColor: '#1f2937', border: 'none' }} />
                    <Line type="monotone" dataKey="plays" stroke="#8b5cf6" strokeWidth={2} dot={{ fill: '#8b5cf6' }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
            <button onClick={() => setShowStats(false)} className="w-full bg-purple-600 hover:bg-purple-700 px-4 py-2 rounded mt-6">
              Close
            </button>
          </div>
        </div>
      )}

      {showRandomConfig && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-gray-900 rounded-lg p-6 max-w-lg w-full mx-4">
            <h3 className="text-2xl font-bold mb-4 flex items-center gap-2">
              <Shuffle className="w-6 h-6" /> Random Playlist Generator
            </h3>
            <div className="bg-blue-900/30 border border-blue-500/50 rounded p-3 mb-4 text-sm">
              <p>This will {playlistSongs.length > 0 ? 'add songs to your current playlist' : 'create a new playlist'} between 1-3 hours.</p>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-sm mb-2">Genre (optional)</label>
                <select
                  value={randomConfig.genre}
                  onChange={(e) => setRandomConfig({...randomConfig, genre: e.target.value})}
                  className="w-full bg-white/10 px-4 py-2 rounded"
                >
                  <option value="">Any Genre</option>
                  {getUniqueValues('genre').map(g => (
                    <option key={g} value={g}>{g}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm mb-2">Mood (optional)</label>
                <select
                  value={randomConfig.mood}
                  onChange={(e) => setRandomConfig({...randomConfig, mood: e.target.value})}
                  className="w-full bg-white/10 px-4 py-2 rounded"
                >
                  <option value="">Any Mood</option>
                  {getUniqueValues('mood').map(m => (
                    <option key={m} value={m}>{m}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm mb-2">Artist (optional)</label>
                <select
                  value={randomConfig.artist}
                  onChange={(e) => setRandomConfig({...randomConfig, artist: e.target.value})}
                  className="w-full bg-white/10 px-4 py-2 rounded"
                >
                  <option value="">Any Artist</option>
                  {getUniqueValues('artist').map(a => (
                    <option key={a} value={a}>{a}</option>
                  ))}
                </select>
              </div>
            </div>
            <div className="flex gap-2 mt-6">
              <button onClick={generateRandomPlaylist} className="flex-1 bg-orange-600 hover:bg-orange-700 px-4 py-2 rounded">
                Generate
              </button>
              <button onClick={() => setShowRandomConfig(false)} className="flex-1 bg-gray-600 hover:bg-gray-700 px-4 py-2 rounded">
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DJPlaylistSystem;