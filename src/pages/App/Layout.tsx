import React from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import { VHSOverlay } from '@/src/components/VisualEffects';
import { 
  LayoutDashboard, 
  Trophy, 
  ShoppingBag, 
  Package,
  Repeat, 
  Sword, 
  User, 
  Settings, 
  LogOut,
  Bell,
  Coins,
  MessageSquare,
  Shield,
  Layers
} from 'lucide-react';
import { playSound } from '@/src/lib/sounds';
import { supabase } from '@/src/lib/supabase';

interface AppLayoutProps {
  profile: any;
}

export default function AppLayout({ profile }: AppLayoutProps) {
  const navigate = useNavigate();

  const handleLogout = async () => {
    playSound('click');
    await supabase.auth.signOut();
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-nexus-bg text-white flex flex-col md:flex-row overflow-hidden">
      <VHSOverlay />
      
      {/* Sidebar / Bottom Nav */}
      <nav className="w-full md:w-20 lg:w-64 bg-black/40 border-r border-nexus-cyan/10 flex flex-col z-20 backdrop-blur-xl">
        <div className="p-8 hidden lg:block">
          <h1 className="text-2xl font-black tracking-[0.2em] text-white">NEXUS <span className="text-nexus-cyan">//</span></h1>
        </div>

        <div className="flex-1 flex md:flex-col justify-around md:justify-start p-2 md:p-4 gap-2 overflow-x-auto md:overflow-x-hidden">
          <NavItem icon={<LayoutDashboard size={20} />} label="Menu" onClick={() => navigate('/app')} />
          <NavItem icon={<Bell size={20} />} label="Events" onClick={() => navigate('/app/events')} />
          <NavItem icon={<ShoppingBag size={20} />} label="Market" onClick={() => navigate('/app/auction')} />
          <NavItem icon={<Package size={20} />} label="Packs" onClick={() => navigate('/app/packs')} />
          <NavItem icon={<Repeat size={20} />} label="Trade" onClick={() => navigate('/app/trade')} />
          <NavItem icon={<Sword size={20} />} label="Battle" onClick={() => navigate('/app/battle')} />
          <NavItem icon={<Trophy size={20} />} label="Rankings" onClick={() => navigate('/app/leaderboard')} />
          <NavItem icon={<Trophy size={20} />} label="Collection" onClick={() => navigate('/app/collection')} />
          <NavItem icon={<Layers size={20} />} label="Card Index" onClick={() => navigate('/app/index')} />
          
          {profile?.role === 'admin' && (
            <NavItem icon={<Shield size={20} />} label="Admin" onClick={() => navigate('/app/admin')} />
          )}
          {profile?.role === 'guardian' && (
            <NavItem icon={<Shield size={20} />} label="Guardian" onClick={() => navigate('/app/guardian')} />
          )}

          <div className="hidden md:block flex-1" />
          <NavItem icon={<User size={20} />} label="Profile" onClick={() => navigate('/app/profile')} />
          <NavItem icon={<Settings size={20} />} label="Settings" onClick={() => navigate('/app/settings')} />
          <NavItem icon={<LogOut size={20} />} label="Exit" onClick={handleLogout} />
        </div>
      </nav>

      {/* Main Content */}
      <main className="flex-1 flex flex-col relative overflow-hidden">
        {/* Top Header */}
        <header className="h-20 border-b border-nexus-cyan/10 flex items-center justify-between px-8 bg-black/20 backdrop-blur-md z-10">
          <div className="flex items-center gap-6">
            <button 
              onClick={() => navigate('/app/topup')}
              className="flex items-center gap-3 bg-nexus-cyan/5 px-4 py-2 border border-nexus-cyan/20 rounded-lg hover:bg-nexus-cyan/10 transition-all group"
            >
              <Coins size={16} className="text-nexus-cyan group-hover:scale-110 transition-transform" />
              <span className="font-mono font-bold text-sm text-nexus-cyan">{profile?.nexus_coins || 0}</span>
              <span className="text-[9px] font-mono text-nexus-cyan/40 uppercase ml-2 border-l border-nexus-cyan/20 pl-2">+ Top Up</span>
            </button>
          </div>

          <div className="flex items-center gap-6">
             <button className="relative p-2 hover:bg-nexus-cyan/10 rounded-lg transition-colors text-nexus-cyan/60 hover:text-nexus-cyan">
                <Bell size={20} />
                <span className="absolute top-2 right-2 w-1.5 h-1.5 bg-nexus-cyan rounded-full shadow-[0_0_10px_#00f2ff]" />
             </button>
             <button className="p-2 hover:bg-nexus-cyan/10 rounded-lg transition-colors text-nexus-cyan/60 hover:text-nexus-cyan">
                <MessageSquare size={20} />
             </button>
             <div className="flex items-center gap-4 pl-6 border-l border-nexus-cyan/10">
                <div className="text-right hidden sm:block">
                  <p className="text-xs font-bold font-mono text-white tracking-wider">{profile?.username}</p>
                  <p className="text-[9px] text-nexus-cyan font-mono uppercase tracking-widest opacity-60">{profile?.rank}</p>
                </div>
                <div className="w-10 h-10 bg-black border border-nexus-cyan/30 rounded-lg overflow-hidden relative group">
                  <img src={profile?.avatar_url || `https://api.dicebear.com/7.x/pixel-art/svg?seed=${profile?.username}`} alt="avatar" />
                  <div className="absolute inset-0 bg-nexus-cyan/20 opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
             </div>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-8">
          <Outlet />
        </div>
      </main>
    </div>
  );
}

function NavItem({ icon, label, active, onClick }: { icon: React.ReactNode; label: string; active?: boolean; onClick: () => void }) {
  return (
    <button 
      onClick={() => {
        playSound('hover');
        onClick();
      }}
      className={`
        flex items-center gap-4 p-3 rounded-xl transition-all group relative
        ${active ? 'bg-nexus-cyan text-black shadow-[0_0_20px_rgba(0,242,255,0.4)]' : 'text-nexus-cyan/40 hover:text-nexus-cyan hover:bg-nexus-cyan/5'}
      `}
    >
      <span className="shrink-0">{icon}</span>
      <span className="hidden lg:block font-mono text-[11px] font-bold uppercase tracking-[0.2em]">{label}</span>
      
      {/* Tooltip for md size */}
      <span className="absolute left-full ml-4 px-3 py-1.5 bg-black border border-nexus-cyan/30 text-nexus-cyan text-[9px] rounded opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity hidden md:block lg:hidden z-50 whitespace-nowrap uppercase font-mono tracking-widest">
        {label}
      </span>
    </button>
  );
}
