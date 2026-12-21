import { lazy, Suspense, useState, useEffect } from 'react';
import { Routes, Route, Navigate, useNavigate, useLocation } from 'react-router-dom';
import { WifiOff, Lock } from 'lucide-react';
import TopBar from './components/TopBar';
import HomeFeed from './pages/HomeFeed';
import SearchPage from './pages/SearchPage';
import CreateListingPage from './pages/CreateListingPage';
import NotificationsPage from './pages/NotificationsPage';
import ProfilePage from './pages/ProfilePage';
import ListingDetailPage from './pages/ListingDetailPage';
import SellerProfilePage from './pages/SellerProfilePage';
import VerifyPhoneScreen from './pages/VerifyPhoneScreen';
import { CONFIG } from './config';
import { authService } from './services/authService';
import { supabaseConfigured } from './lib/supabase';

const AdminPage = lazy(() => import('./pages/AdminPage'));

function mapUser(authUser, profile) {
  if (!authUser && !profile) return null;
  const name = profile?.name || authUser?.user_metadata?.name || 'Mpampiasa';
  return {
    id: profile?.id || authUser?.id,
    name,
    phone: profile?.phone || authUser?.user_metadata?.phone || '',
    email: profile?.email || authUser?.email || '',
    location: profile?.city || authUser?.user_metadata?.city || 'Antananarivo',
    city: profile?.city || authUser?.user_metadata?.city || 'Antananarivo',
    avatar: profile?.avatar || authUser?.user_metadata?.avatar || authService.buildAvatar(name),
    role: profile?.role || 'user',
    verified: true
  };
}

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [online, setOnline] = useState(navigator.onLine !== false);
  const navigate = useNavigate();
  const { pathname } = useLocation();

  useEffect(() => {
    let mounted = true;

    async function load() {
      try {
        if (!supabaseConfigured) {
          if (mounted) setUser(null);
          return;
        }
        const session = await authService.getSession();
        const authUser = session?.user || null;
        if (authUser) {
          const profile = await authService.getProfile(authUser.id).catch(() => null);
          if (mounted) setUser(mapUser(authUser, profile));
        } else if (mounted) {
          setUser(null);
        }
      } catch (err) {
        console.warn('Session load failed', err);
        if (mounted) setUser(null);
      } finally {
        if (mounted) setLoading(false);
      }
    }

    load();

    const { data: sub } = authService.onAuthChange(async (_event, session) => {
      const authUser = session?.user || null;
      if (!authUser) {
        setUser(null);
        return;
      }
      const profile = await authService.getProfile(authUser.id).catch(() => null);
      setUser(mapUser(authUser, profile));
    });

    return () => {
      mounted = false;
      sub?.subscription?.unsubscribe?.();
    };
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

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  const handleAuth = async (authUser) => {
    try {
      const profile = await authService.getProfile(authUser.id).catch(() => null);
      const mapped = mapUser(authUser, profile);
      setUser(mapped);
      navigate('/');
    } catch (err) {
      console.warn(err);
      navigate('/');
    }
  };

  const handleUserUpdate = (nextUser) => {
    setUser((prev) => ({ ...(prev || {}), ...(nextUser || {}) }));
  };

  const handleLogout = async () => {
    try {
      await authService.signOut();
    } catch (err) {
      console.warn(err);
    }
    setUser(null);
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
    user ? element : <VerifyPhoneScreen onAuth={handleAuth} onGuest={() => navigate('/')} reason={reason} />;

  const denied = (
    <div className="access-denied">
      <Lock size={34} />
      <h2>Fidirana voarara</h2>
      <p>Ity pejy ity dia tsy misy.</p>
      <button type="button" className="primary-btn" onClick={() => navigate('/')}>Hiverina</button>
    </div>
  );

  return (
    <div className="app-container">
      {pathname !== '/login' && <TopBar user={user} />}
      {!supabaseConfigured && (
        <div className="offline-banner" role="status">
          <WifiOff size={16} />
          <span>Supabase tsy voa-configure. Fenoy ny <code>.env.local</code> (REACT_APP_SUPABASE_URL, REACT_APP_SUPABASE_ANON_KEY) dia avereno alefa ny app.</span>
        </div>
      )}
      {supabaseConfigured && !online && (
        <div className="offline-banner" role="status">
          <WifiOff size={16} />
          <span>Tsy misy fifandraisana Internet.</span>
        </div>
      )}
      <Routes>
        <Route path="/" element={<HomeFeed user={user} />} />
        <Route path="/search" element={<SearchPage />} />
        <Route path="/listing/:id" element={<ListingDetailPage user={user} />} />
        <Route path="/seller/:sellerId" element={<SellerProfilePage user={user} />} />
        <Route
          path="/login"
          element={user ? <Navigate to="/" replace /> : <VerifyPhoneScreen onAuth={handleAuth} onGuest={() => navigate('/')} />}
        />
        <Route path="/create" element={needAccount(<CreateListingPage user={user} />, 'Mila compte vao mametraka annonce.')} />
        <Route path="/edit/:id" element={needAccount(<CreateListingPage user={user} editMode />, 'Mila compte vao manova annonce.')} />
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
    </div>
  );
}

export default App;
