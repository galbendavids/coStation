import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const CreateStation: React.FC = () => {
  const { token } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch('/api/stations', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ name, apple_music_playlist_url: url }),
      });
      if (res.ok) {
        navigate('/');
      } else {
        alert('Failed to create station');
      }
    } catch (error) {
      console.error(error);
    } finally {
        setLoading(false);
    }
  };

  return (
    <div className="p-4 pt-8 max-w-lg mx-auto">
      <h1 className="text-2xl font-bold mb-6">New Station</h1>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Station Name</label>
          <input
            type="text"
            className="w-full p-3 rounded-ios bg-white border-none shadow-sm focus:ring-2 focus:ring-ios-blue"
            value={name}
            onChange={e => setName(e.target.value)}
            placeholder="Office Chill"
            required
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Apple Music Playlist URL</label>
          <input
            type="url"
            className="w-full p-3 rounded-ios bg-white border-none shadow-sm focus:ring-2 focus:ring-ios-blue"
            value={url}
            onChange={e => setUrl(e.target.value)}
            placeholder="https://music.apple.com/..."
            required
          />
          <p className="text-xs text-gray-400 mt-2">
            Create a playlist in Apple Music, make it public/collaborative if needed, and paste the link here.
          </p>
        </div>
        <button
          type="submit"
          disabled={loading}
          className="w-full bg-ios-blue text-white p-3 rounded-ios font-semibold hover:bg-blue-600 transition disabled:opacity-50"
        >
          {loading ? 'Creating...' : 'Create Station'}
        </button>
      </form>
    </div>
  );
};

export default CreateStation;
