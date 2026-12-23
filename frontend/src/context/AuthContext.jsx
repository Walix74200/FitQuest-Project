import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import toast from 'react-hot-toast';
import { getMe } from '../api';
import { localDay } from '../days';

const AuthContext = createContext();
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const { t } = useTranslation();
  const [status, setStatus] = useState(() => (localStorage.getItem('token') ? 'loading' : 'out')); // loading, offline, out, in
  const [user, setUser] = useState(null);
  const [progress, setProgress] = useState(null);
  const [party, setParty] = useState(0);
  const loadedOn = useRef(null);

  const enter = useCallback(data => {
    if (data.token) localStorage.setItem('token', data.token);
    loadedOn.current = localDay();
    setUser(data.user);
    setProgress(data.progress);
    setStatus('in');
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('token');
    setStatus('out');
    setUser(null);
    setProgress(null);
  }, []);

  // Un serveur en panne ne déconnecte personne : seule une connexion refusée le fait.
  const load = useCallback(() => getMe().then(enter).catch(error => (error.code === 'session' ? logout() : setStatus(s => (s === 'loading' ? 'offline' : s)))), [enter, logout]);

  useEffect(() => { if (localStorage.getItem('token')) load(); }, [load]);
  useEffect(() => {
    const expired = () => { logout(); toast.error(t('error.session'), { id: 'session' }); };
    // Onglet rouvert le lendemain : la série d'hier n'a plus le même sens.
    const wake = () => { if (!document.hidden && loadedOn.current && loadedOn.current !== localDay() && localStorage.getItem('token')) load(); };
    window.addEventListener('fitquest:logout', expired);
    document.addEventListener('visibilitychange', wake);
    return () => { window.removeEventListener('fitquest:logout', expired); document.removeEventListener('visibilitychange', wake); };
  }, [load, logout, t]);

  // Reçoit la progression renvoyée après chaque ajout ou suppression, et fête ce qui est nouveau.
  const advance = next => {
    const had = id => progress.badges.find(b => b.id === id)?.earned;
    const badges = next.badges.filter(b => b.earned && !had(b.id));
    for (const badge of badges) toast.success(t('celebrate.badge', { name: t(`achievements.names.${badge.id}`) }), { duration: 5000 });
    if (next.level > progress.level) toast.success(t('celebrate.level', { level: next.level }), { duration: 5000 });
    if (badges.length || next.level > progress.level) setParty(n => n + 1);
    setProgress(next);
  };

  const retry = () => { setStatus('loading'); load(); };
  return <AuthContext.Provider value={{ status, user, progress, party, enter, logout, retry, setUser, advance }}>{children}</AuthContext.Provider>;
}
