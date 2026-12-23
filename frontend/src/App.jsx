import { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { useTranslation } from 'react-i18next';
import { AuthProvider, useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import { Confetti, Empty } from './components/small';
import Home from './pages/Home';
import Auth from './pages/Auth';
import Dashboard from './pages/Dashboard';
import Workouts from './pages/Workouts';
import Nutrition from './pages/Nutrition';
import Achievements from './pages/Achievements';
import Exercises from './pages/Exercises';
import Profile from './pages/Profile';

function Pages() {
  const { status, party, retry } = useAuth();
  const { t } = useTranslation();
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);

  if (status === 'loading') return <p className="grid h-dvh place-items-center text-soft">{t('common.loading')}</p>;
  if (status === 'offline') return <main className="mx-auto grid h-dvh max-w-lg place-content-center p-4"><Empty title={t('error.offline')}><button type="button" className="btn-main" onClick={retry}>{t('common.retry')}</button></Empty></main>;
  if (status === 'out') {
    return (
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Auth key="login" />} />
        <Route path="/register" element={<Auth key="register" creating />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    );
  }
  return (
    <>
      <Navbar />
      {party > 0 && <Confetti key={party} />}
      <main className="mx-auto max-w-6xl px-4 pt-6 pb-28 sm:px-6 md:pt-8 md:pb-16">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/workouts" element={<Workouts />} />
          <Route path="/nutrition" element={<Nutrition />} />
          <Route path="/achievements" element={<Achievements />} />
          <Route path="/exercises" element={<Exercises />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Pages />
        <Toaster position="top-center" containerStyle={{ top: 76 }} toastOptions={{ style: { background: '#14213d', color: '#fff', borderRadius: 14 }, success: { iconTheme: { primary: '#4ade80', secondary: '#14213d' } } }} />
      </AuthProvider>
    </BrowserRouter>
  );
}
