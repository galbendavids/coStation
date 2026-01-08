import { BrowserRouter as Router, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { GoogleOAuthProvider } from '@react-oauth/google';
import Login from './pages/Login';
import Home from './pages/Home';
import CreateStation from './pages/CreateStation';
import StationDetail from './pages/StationDetail';
import Recommendations from './pages/Recommendations';
import { Home as HomeIcon, Music, User } from 'lucide-react';
import { Link } from 'react-router-dom';

const PrivateRoute = () => {
  const { isAuthenticated } = useAuth();
  return isAuthenticated ? <Outlet /> : <Navigate to="/login" />;
};

const Layout = () => {
  return (
    <div className="min-h-screen bg-ios-bg font-sans text-gray-900">
        <Outlet />
        <nav className="fixed bottom-0 left-0 right-0 bg-white/80 backdrop-blur border-t border-gray-200 pb-safe">
            <div className="flex justify-around items-center p-3 max-w-lg mx-auto">
                <Link to="/" className="text-gray-500 hover:text-ios-blue flex flex-col items-center gap-1">
                    <HomeIcon size={24} />
                    <span className="text-[10px] font-medium">Stations</span>
                </Link>
                <Link to="/recommendations" className="text-gray-500 hover:text-ios-blue flex flex-col items-center gap-1">
                    <Music size={24} />
                    <span className="text-[10px] font-medium">Vibes</span>
                </Link>
                 <button onClick={() => { localStorage.removeItem('token'); window.location.href='/login' }} className="text-gray-500 hover:text-ios-blue flex flex-col items-center gap-1">
                    <User size={24} />
                    <span className="text-[10px] font-medium">Logout</span>
                </button>
            </div>
        </nav>
    </div>
  )
}

function App() {
  return (
    <GoogleOAuthProvider clientId={import.meta.env.VITE_GOOGLE_CLIENT_ID || "PLACEHOLDER_CLIENT_ID"}>
      <AuthProvider>
        <Router>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route element={<Layout />}>
                <Route element={<PrivateRoute />}>
                <Route path="/" element={<Home />} />
                <Route path="/create" element={<CreateStation />} />
                <Route path="/station/:id" element={<StationDetail />} />
                <Route path="/recommendations" element={<Recommendations />} />
                </Route>
            </Route>
          </Routes>
        </Router>
      </AuthProvider>
    </GoogleOAuthProvider>
  );
}

export default App;
