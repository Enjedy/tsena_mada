import { lazy, Suspense, useState, useEffect } from 'react';
import { Routes, Route, Navigate, useNavigate, useLocation } from 'react-router-dom';
import { WifiOff, Lock } from 'lucide-react';
import BottomNav from './components/BottomNav';
import HomeFeed from './pages/HomeFeed';
import SearchPage from './pages/SearchPage';
import CreateListingPage from './pages/CreateListingPage';
import NotificationsPage from './pages/NotificationsPage';
import ProfilePage from './pages/ProfilePage';
import ListingDetailPage from './pages/ListingDetailPage';
import SellerProfilePage from './pages/SellerProfilePage';
import VerifyPhoneScreen from './pages/VerifyPhoneScreen';
import { CONFIG } from './config';
import { dataService } from './services/dataService';

// L'administration n'est téléchargée que pour les admins.
const AdminPage = lazy(() => import('./pages/AdminPage'));

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [online, setOnline] = useState(navigator.onLine !== false);
  const navigate = useNavigate();
  const { pathname } = useLocation();

  useEffect(() => {
    setUser(dataService.getCurrentUser());
    setLoading(false);
  }, []);

  useEffect(() => {
    const onOnline = () => setOnline(true);
    const onOffline = () => setOnline(false);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  // Défile en haut à chaque changement de page.
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  const handleLogin = (userData) => {
    const saved = dataService.saveUser(userData) || userData;
    setUser(saved);
    navigate(saved.role === 'admin' ? '/admin' : '/');
  };

  const handleUserUpdate = (patch) => {
    const updated = { ...user, ...patch };
    setUser(dataService.saveUser(updated) || updated);
  };

  const handleLogout = () => {
    setUser(null);
    dataService.clearCurrentUser();
    navigate('/');
  };

  if (loading) {
    return (
      <div className="splash-screen">
        <img src="/logo_officiel.png" alt={CONFIG.appName} />
        <div className="splash-title">{CONFIG.appName}</div>
      </div>
    );
  }

  const needAccount = (element, reason) =>
    user ? element : <VerifyPhoneScreen onLogin={handleLogin} onGuest={() => navigate('/')} reason={reason} />;

  const denied = (
    <div className="access-denied">
      <Lock size={34} />
      <h2>Fidirana voarara</h2>
      <p>Iringan'ny mpitantana ihany ity pejy ity.</p>
      <button type="button" className="primary-btn" onClick={() => navigate('/')}>Miverina</button>
    </div>
  );

  return (
    <div className="app-container">
      {!online && (
        <div className="offline-banner" role="status">
          <WifiOff size={16} />
          <span>Tsy misy fifandraisana Internet. Haseho ny annonce voatahiry eto amin'ny finday.</span>
        </div>
      )}
      <Routes>
        <Route path="/" element={<HomeFeed user={user} />} />
        <Route path="/search" element={<SearchPage />} />
        <Route path="/listing/:id" element={<ListingDetailPage user={user} />} />
        <Route path="/seller/:sellerId" element={<SellerProfilePage user={user} />} />
        <Route
          path="/login"
          element={user ? <Navigate to="/" replace /> : <VerifyPhoneScreen onLogin={handleLogin} onGuest={() => navigate('/')} />}
        />
        <Route path="/create" element={needAccount(<CreateListingPage user={user} />, 'Mila compte vao mametraka annonce.')} />
        <Route path="/notifications" element={needAccount(<NotificationsPage user={user} />, 'Mila compte vao mahita fampahafantarana.')} />
        <Route
          path="/profile"
          element={needAccount(
            <ProfilePage user={user} onLogout={handleLogout} onUserUpdate={handleUserUpdate} />,
            'Mila compte vao mahita ny profil.'
          )}
        />
        <Route
          path="/admin"
          element={
            !user ? <Navigate to="/login" replace />
              : user.role === 'admin'
                ? <Suspense fallback={<div className="empty-state"><p>Mandalo...</p></div>}><AdminPage user={user} /></Suspense>
                : denied
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      {pathname !== '/login' && <BottomNav user={user} />}
    </div>
  );
}

export default App;
