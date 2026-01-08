import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';
import { Plus, Music } from 'lucide-react';

interface Station {
  id: number;
  name: string;
  apple_music_playlist_url: string;
}

const Home: React.FC = () => {
  const { token } = useAuth();
  const [stations, setStations] = useState<Station[]>([]);

  useEffect(() => {
    fetch('/api/stations', {
      headers: { Authorization: `Bearer ${token}` }
    })
    .then(res => res.json())
    .then(data => setStations(data))
    .catch(err => console.error(err));
  }, [token]);

  return (
    <div className="p-4 pt-16 max-w-lg mx-auto pb-24">
      <header className="mb-8 flex justify-between items-center">
        <h1 className="text-4xl font-bold tracking-tight">Stations</h1>
        <Link to="/create" className="bg-ios-blue text-white p-2 rounded-full hover:bg-blue-600 transition">
            <Plus size={24} />
        </Link>
      </header>

      <div className="grid gap-4">
        {stations.map(station => (
          <Link key={station.id} to={`/station/${station.id}`} className="bg-white p-4 rounded-ios shadow-sm flex items-center space-x-4 active:scale-95 transition-transform duration-200">
            <div className="w-12 h-12 bg-gradient-to-br from-pink-400 to-red-500 rounded-lg flex items-center justify-center text-white">
                <Music size={24} />
            </div>
            <div>
                <h3 className="font-semibold text-lg">{station.name}</h3>
                <p className="text-gray-400 text-sm truncate">{station.apple_music_playlist_url}</p>
            </div>
          </Link>
        ))}
      </div>

      <div className="mt-8">
        <h2 className="text-xl font-bold mb-4 text-gray-800">Vibes</h2>
        <div className="grid grid-cols-2 gap-4">
            <Link to="/recommendations" className="bg-white/80 p-4 rounded-ios backdrop-blur text-center py-8 font-semibold text-ios-blue shadow-sm">
                Explore Recommendations
            </Link>
        </div>
      </div>
    </div>
  );
};

export default Home;
