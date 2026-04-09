import React, { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { supabase } from './lib/supabase';
import { Toaster } from 'sonner';

// Pages
import LandingPage from './pages/Landing';
import LoginPage from './pages/Login';
import LoadingScreen from './pages/Loading';
import AppLayout from './pages/App/Layout';
import UserDashboard from './pages/App/User/Dashboard';
import AdminDashboard from './pages/App/Admin/Dashboard';
import UserManagement from './pages/App/Admin/UserManagement';
import CardManagement from './pages/App/Admin/CardManagement';
import PackManagement from './pages/App/Admin/PackManagement';
import CardBalancing from './pages/App/Admin/CardBalancing';
import GuardianDashboard from './pages/App/Guardian/Dashboard';

// User Sub-pages
import EventsPage from './pages/App/User/Events';
import AuctionPage from './pages/App/User/Auction';
import PacksPage from './pages/App/User/Packs';
import TradePage from './pages/App/User/Trade';
import CollectionPage from './pages/App/User/Collection';
import BattlePage from './pages/App/User/Battle';
import ProfilePage from './pages/App/User/Profile';
import SettingsPage from './pages/App/User/Settings';
import LeaderboardPage from './pages/App/User/Leaderboard';
import TopUpPage from './pages/App/User/TopUp';
import CardIndexPage from './pages/App/User/CardIndex';

export default function App() {
  const [session, setSession] = useState<any>(null);
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      if (session) fetchProfile(session.user.id);
      else setLoading(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      if (session) fetchProfile(session.user.id);
      else {
        setProfile(null);
        setLoading(false);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const fetchProfile = async (userId: string) => {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .single();
    
    if (data) setProfile(data);
    setLoading(false);
  };

  if (loading) return null;

  return (
    <BrowserRouter>
      <Toaster position="top-right" theme="dark" richColors />
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/loading" element={<LoadingScreen />} />
        
        <Route path="/app" element={session ? <AppLayout profile={profile} /> : <Navigate to="/login" />}>
          <Route index element={
            profile?.role === 'admin' ? <AdminDashboard /> :
            profile?.role === 'guardian' ? <GuardianDashboard profile={profile} /> :
            <UserDashboard profile={profile} />
          } />
          
          {/* Admin Routes */}
          <Route path="admin" element={<AdminDashboard />} />
          <Route path="admin/users" element={<UserManagement />} />
          <Route path="admin/cards" element={<CardManagement />} />
          <Route path="admin/packs" element={<PackManagement />} />
          <Route path="admin/balancing" element={<CardBalancing />} />

          <Route path="guardian" element={<GuardianDashboard profile={profile} />} />

          <Route path="events" element={<EventsPage />} />
          <Route path="auction" element={<AuctionPage />} />
          <Route path="packs" element={<PacksPage profile={profile} />} />
          <Route path="trade" element={<TradePage profile={profile} />} />
          <Route path="collection" element={<CollectionPage profile={profile} />} />
          <Route path="index" element={<CardIndexPage />} />
          <Route path="battle" element={<BattlePage profile={profile} />} />
          <Route path="leaderboard" element={<LeaderboardPage />} />
          <Route path="topup" element={<TopUpPage profile={profile} />} />
          <Route path="profile" element={<ProfilePage profile={profile} />} />
          <Route path="settings" element={<SettingsPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
