import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { useNavigate } from 'react-router-dom';
import { 
  Calendar, 
  Gavel, 
  Package, 
  ArrowLeftRight, 
  LayoutGrid, 
  Sword,
  TrendingUp,
  Users,
  MessageCircle,
  ChevronRight,
  Trophy,
  Activity,
  UserCheck
} from 'lucide-react';
import { playSound } from '@/src/lib/sounds';
import { supabase } from '@/src/lib/supabase';
import StarterPackModal from '@/src/components/StarterPackModal';

interface UserDashboardProps {
  profile: any;
}

export default function UserDashboard({ profile }: UserDashboardProps) {
  const navigate = useNavigate();
  const [friends, setFriends] = useState<any[]>([]);
  const [activities, setActivities] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (profile) {
      fetchDashboardData();
    }
  }, [profile]);

  const fetchDashboardData = async () => {
    setLoading(true);
    
    // 1. Fetch Friends (Accepted)
    const { data: friendsData } = await supabase
      .from('friends')
      .select(`
        friend_id,
        friend:profiles!friends_friend_id_fkey (id, username, avatar_url, last_online)
      `)
      .eq('user_id', profile.id)
      .eq('status', 'accepted')
      .limit(5);

    if (friendsData) setFriends(friendsData.map(f => f.friend));

    // 2. Fetch Recent Activity
    const { data: activityData } = await supabase
      .from('activity_logs')
      .select('*')
      .eq('user_id', profile.id)
      .order('created_at', { ascending: false })
      .limit(5);

    if (activityData) setActivities(activityData);
    
    setLoading(false);
  };

  const menuItems = [
    { icon: <Calendar size={32} />, label: "Event", color: "bg-nexus-purple", desc: "Special Limited Packs", path: "/app/events" },
    { icon: <Gavel size={32} />, label: "Lelang Card", color: "bg-orange-600", desc: "Live Auction House", path: "/app/auction" },
    { icon: <Package size={32} />, label: "Card Pack", color: "bg-nexus-blue", desc: "Gacha New Cards", path: "/app/packs" },
    { icon: <ArrowLeftRight size={32} />, label: "Trade Card", color: "bg-green-600", desc: "Swap with Friends", path: "/app/trade" },
    { icon: <LayoutGrid size={32} />, label: "You Card", color: "bg-pink-600", desc: "Manage Your Deck", path: "/app/collection" },
    { icon: <Sword size={32} />, label: "Battle", color: "bg-red-600", desc: "Ranked Matchmaking", path: "/app/battle" },
    { icon: <Trophy size={32} />, label: "Rankings", color: "bg-yellow-600", desc: "Global Leaderboard", path: "/app/leaderboard" },
  ];

  return (
    <div className="max-w-6xl mx-auto space-y-10">
      <StarterPackModal profile={profile} />
      {/* Welcome Section */}
      <section className="relative p-10 bg-black/40 border border-nexus-cyan/10 rounded-[2rem] overflow-hidden nexus-panel">
        <div className="relative z-10 flex flex-col md:flex-row justify-between items-center gap-8">
          <div className="space-y-3">
            <p className="text-[10px] font-mono text-nexus-cyan/60 tracking-[0.3em] uppercase">// AUTHENTICATED_SESSION</p>
            <h2 className="text-4xl font-black tracking-tight">WELCOME, {profile?.username?.toUpperCase()}</h2>
            <div className="flex items-center gap-4 text-nexus-cyan font-mono text-[10px] uppercase tracking-widest">
              <span className="flex items-center gap-1"><span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse" /> SYSTEM_ONLINE</span>
              <span className="opacity-40">|</span>
              <span>RANK: {profile?.rank}</span>
            </div>
          </div>
          <div className="flex gap-4">
            <div className="bg-black/60 p-5 rounded-2xl border border-nexus-cyan/10 text-center min-w-[140px]">
              <p className="text-[9px] text-nexus-cyan/40 font-mono uppercase tracking-widest mb-2">Rank Points</p>
              <p className="text-3xl font-black text-nexus-cyan">{profile?.rank_points}</p>
            </div>
            <div className="bg-black/60 p-5 rounded-2xl border border-nexus-cyan/10 text-center min-w-[140px]">
              <p className="text-[9px] text-nexus-cyan/40 font-mono uppercase tracking-widest mb-2">Win Rate</p>
              <p className="text-3xl font-black text-nexus-purple">
                {profile?.wins + profile?.losses > 0 
                  ? Math.round((profile.wins / (profile.wins + profile.losses)) * 100) 
                  : 0}%
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Main Menu Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
        {menuItems.map((item, index) => (
          <motion.button
            key={index}
            whileHover={{ scale: 1.02, y: -5 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => {
              playSound('click');
              navigate(item.path);
            }}
            className="group relative p-8 bg-black/40 border border-nexus-cyan/5 rounded-[2rem] flex flex-col items-start gap-6 hover:border-nexus-cyan/30 transition-all overflow-hidden nexus-panel"
          >
            <div className={`${item.color} p-5 rounded-2xl shadow-[0_0_20px_rgba(0,0,0,0.3)] group-hover:scale-110 transition-transform text-white`}>
              {item.icon}
            </div>
            <div className="text-left space-y-1">
              <h3 className="text-xl font-black tracking-tight uppercase">{item.label}</h3>
              <p className="text-[10px] text-nexus-cyan/40 font-mono uppercase tracking-widest">{item.desc}</p>
            </div>
          </motion.button>
        ))}
      </div>

      {/* Quick Actions & Friends */}
      <div className="grid md:grid-cols-2 gap-10">
        <div className="bg-black/20 border border-nexus-cyan/5 rounded-[2rem] p-8 space-y-6 nexus-panel">
          <div className="flex justify-between items-center">
            <h3 className="text-[11px] font-mono font-bold uppercase tracking-[0.2em] flex items-center gap-3 text-nexus-cyan">
              <Users size={16} /> Online Friends
            </h3>
            <button 
              onClick={() => navigate('/app/trade')}
              className="text-[9px] text-nexus-cyan/60 hover:text-nexus-cyan font-mono uppercase tracking-widest transition-colors flex items-center gap-1"
            >
              View All <ChevronRight size={10} />
            </button>
          </div>
          <div className="space-y-4">
            {friends.length > 0 ? friends.map((friend) => (
              <div key={friend.id} className="flex items-center justify-between p-4 bg-black/40 rounded-2xl border border-nexus-cyan/5 group hover:border-nexus-cyan/20 transition-all">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 bg-black border border-nexus-cyan/20 rounded-xl overflow-hidden">
                    <img src={friend.avatar_url || `https://api.dicebear.com/7.x/pixel-art/svg?seed=${friend.username}`} alt="friend" />
                  </div>
                  <div>
                    <p className="text-xs font-bold font-mono tracking-wider uppercase">{friend.username}</p>
                    <p className={`text-[9px] font-mono tracking-widest uppercase flex items-center gap-1 ${
                      new Date(friend.last_online).getTime() > Date.now() - 5 * 60 * 1000 
                        ? 'text-green-500' 
                        : 'text-white/20'
                    }`}>
                      <span className={`w-1 h-1 rounded-full ${
                        new Date(friend.last_online).getTime() > Date.now() - 5 * 60 * 1000 
                          ? 'bg-green-500' 
                          : 'bg-white/20'
                      }`} /> 
                      {new Date(friend.last_online).getTime() > Date.now() - 5 * 60 * 1000 ? 'Online' : 'Offline'}
                    </p>
                  </div>
                </div>
                <button className="p-2.5 hover:bg-nexus-cyan/10 rounded-xl text-nexus-cyan/40 hover:text-nexus-cyan transition-all">
                  <MessageCircle size={18} />
                </button>
              </div>
            )) : (
              <div className="p-10 text-center space-y-4 opacity-40">
                <UserCheck size={32} className="mx-auto" />
                <p className="text-[10px] font-mono uppercase tracking-widest">No friends online</p>
              </div>
            )}
          </div>
        </div>

        <div className="bg-black/20 border border-nexus-cyan/5 rounded-[2rem] p-8 space-y-6 nexus-panel">
          <h3 className="text-[11px] font-mono font-bold uppercase tracking-[0.2em] flex items-center gap-3 text-nexus-purple">
            <Activity size={16} /> Recent Activity
          </h3>
          <div className="space-y-4">
            {activities.length > 0 ? activities.map((log) => (
              <div key={log.id} className="p-4 bg-black/40 rounded-2xl border border-nexus-cyan/5 border-l-2 border-l-nexus-cyan">
                <p className="text-[9px] text-nexus-cyan/30 font-mono mb-2 uppercase tracking-widest">
                  {new Date(log.created_at).toLocaleTimeString()}
                </p>
                <p className="text-xs font-mono text-white/80 uppercase tracking-tight">
                  {log.action} <span className="text-nexus-cyan">{JSON.stringify(log.details)}</span>
                </p>
              </div>
            )) : (
              <div className="p-10 text-center space-y-4 opacity-40">
                <TrendingUp size={32} className="mx-auto" />
                <p className="text-[10px] font-mono uppercase tracking-widest">No recent activity</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
