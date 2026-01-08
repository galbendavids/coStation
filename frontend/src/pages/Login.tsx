import React from 'react';
import { GoogleLogin } from '@react-oauth/google';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const Login: React.FC = () => {
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSuccess = async (credentialResponse: any) => {
    try {
      const res = await fetch('/api/auth/google', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ token: credentialResponse.credential }),
      });
      const data = await res.json();
      if (res.ok) {
        login(data.access_token);
        navigate('/');
      } else {
        console.error('Login failed:', data);
      }
    } catch (error) {
      console.error('Login error:', error);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-ios-bg p-4">
      <div className="bg-white p-8 rounded-ios shadow-xl w-full max-w-md text-center">
        <h1 className="text-3xl font-bold mb-2">Music Station</h1>
        <p className="text-gray-500 mb-8">Join the vibe. Control the music.</p>

        <div className="flex justify-center">
            <GoogleLogin
                onSuccess={handleSuccess}
                onError={() => console.log('Login Failed')}
            />
        </div>
        <div className="mt-8 text-xs text-gray-400">
            Powered by Apple Music & Spotify
        </div>
      </div>
    </div>
  );
};

export default Login;
