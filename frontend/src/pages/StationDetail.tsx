import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useParams } from 'react-router-dom';
import { Send, Music2, Apple, Disc } from 'lucide-react';

interface Station {
  id: number;
  name: string;
  apple_music_playlist_url: string;
}

interface Song {
  id: number;
  title: string;
  artist: string;
  url: string;
}

const StationDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { token } = useAuth();
  const [station, setStation] = useState<Station | null>(null);
  const [songs, setSongs] = useState<Song[]>([]); // This would ideally be fetched, currently schema only has relation, need api to fetch songs of station
  const [newSongUrl, setNewSongUrl] = useState('');
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    // Fetch station details
    fetch(`/api/stations/${id}`, {
      headers: { Authorization: `Bearer ${token}` }
    })
    .then(res => res.json())
    .then(data => setStation(data))
    .catch(err => console.error(err));
  }, [id, token]);

  const handleAddSong = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSongUrl) return;
    setAdding(true);
    try {
      const res = await fetch(`/api/stations/${id}/songs`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ url: newSongUrl }),
      });
      const data = await res.json();
      if (res.ok) {
        setSongs([...songs, data]);
        setNewSongUrl('');
      } else {
        alert(data.detail || 'Failed to add song');
      }
    } catch (error) {
      console.error(error);
    } finally {
      setAdding(false);
    }
  };

  if (!station) return <div className="p-8 text-center">Loading...</div>;

  return (
    <div className="p-4 pt-8 max-w-lg mx-auto pb-24">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold mb-2">{station.name}</h1>
        <a href={station.apple_music_playlist_url} target="_blank" rel="noopener noreferrer" className="text-ios-blue text-sm hover:underline flex items-center justify-center gap-1">
            <Apple size={16} /> Open in Apple Music
        </a>
      </div>

      <div className="bg-white rounded-ios shadow-sm p-4 mb-6">
        <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <Disc size={20} /> Add to Queue
        </h2>
        <form onSubmit={handleAddSong} className="flex gap-2">
          <input
            type="text"
            className="flex-1 p-3 rounded-lg bg-gray-100 border-none text-sm focus:ring-2 focus:ring-ios-blue"
            placeholder="Paste Spotify or Apple Music link..."
            value={newSongUrl}
            onChange={e => setNewSongUrl(e.target.value)}
          />
          <button type="submit" disabled={adding} className="bg-ios-blue text-white p-3 rounded-lg flex items-center justify-center disabled:opacity-50">
             <Send size={20} />
          </button>
        </form>
      </div>

      <div className="space-y-3">
        <h3 className="font-semibold text-gray-500 text-sm uppercase tracking-wide">Recently Added</h3>
        {songs.length === 0 && <p className="text-gray-400 text-center py-4">No songs added in this session yet.</p>}
        {songs.map(song => (
          <div key={song.id} className="bg-white p-3 rounded-ios flex items-center justify-between shadow-sm">
            <div className="flex items-center gap-3 overflow-hidden">
                <div className="w-10 h-10 bg-gray-100 rounded flex items-center justify-center text-gray-400">
                    <Music2 size={20} />
                </div>
                <div className="truncate">
                    <p className="font-medium truncate">{song.title}</p>
                    <p className="text-xs text-gray-500 truncate">{song.artist}</p>
                </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default StationDetail;
