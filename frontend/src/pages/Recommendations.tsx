import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

interface Recommendation {
  id: string;
  name: string;
  vibe: string;
  playlist_url: string;
}

const Recommendations: React.FC = () => {
  const [recs, setRecs] = useState<Recommendation[]>([]);

  useEffect(() => {
    fetch('/api/recommendations')
      .then(res => res.json())
      .then(data => setRecs(data));
  }, []);

  return (
    <div className="p-4 pt-8 max-w-lg mx-auto pb-24">
      <div className="flex items-center gap-4 mb-6">
        <Link to="/" className="text-gray-500 hover:text-black">
            <ArrowLeft size={24} />
        </Link>
        <h1 className="text-2xl font-bold">Vibes</h1>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {recs.map(rec => (
          <div key={rec.id} className="bg-white p-6 rounded-ios shadow-sm relative overflow-hidden group">
            <div className={`absolute top-0 right-0 w-24 h-24 bg-gradient-to-bl opacity-20 rounded-bl-full transform translate-x-8 -translate-y-8
                ${rec.vibe === 'calm' ? 'from-blue-400 to-green-400' :
                  rec.vibe === 'stressed' ? 'from-red-400 to-orange-400' :
                  rec.vibe === 'buzzy' ? 'from-yellow-400 to-pink-400' : 'from-purple-400 to-indigo-400'}`}
            />
            <h3 className="text-xl font-bold mb-1">{rec.name}</h3>
            <p className="text-gray-400 text-sm mb-4 capitalize">{rec.vibe} Vibe</p>
            <a
                href={rec.playlist_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block bg-black text-white px-4 py-2 rounded-full text-sm font-semibold"
            >
                Listen on Apple Music
            </a>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Recommendations;
