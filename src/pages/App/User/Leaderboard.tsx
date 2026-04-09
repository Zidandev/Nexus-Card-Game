import React, { useEffect, useState } from 'react';
import { supabase } from '@/src/lib/supabase';
import { motion } from 'motion/react';
import { Trophy, Medal, Star, Target, Users } from 'lucide-react';
import { playSound } from '@/src/lib/sounds';

export default function LeaderboardPage() {
  const [leaderboard, setLeaderboard] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchLeaderboard = async () => {
      const { data } = await supabase
        .from('leaderboards')
        .select(`
          *,
          profiles:user_id (username, avatar_url)
        `)
        .order('rank', { ascending: true })
        .limit(50);
      
      if (data) setLeaderboard(data);
      setLoading(false);
    };

    fetchLeaderboard();
  }, []);

  return (
    <div className="max-w-4xl mx-auto space-y-10">
      <div className="flex items-center gap-4">
        <Trophy className="text-yellow-500" size={32} />
        <div>
          <h2 className="text-3xl font-black tracking-tight uppercase">Hall of Fame</h2>
          <p className="text-nexus-cyan/40 font-mono text-[10px] uppercase tracking-[0.3em]">Global Player Rankings</p>
        </div>
      </div>

      {/* Top 3 Podium */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-end pb-10">
        {leaderboard.slice(0, 3).map((player, i) => {
          const order = [1, 0, 2]; // Silver, Gold, Bronze
          const p = leaderboard[order[i]];
          if (!p) return null;
          
          const isGold = order[i] === 0;
          const isSilver = order[i] === 1;
          
          return (
            <motion.div
              key={p.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className={`relative flex flex-col items-center space-y-4 ${isGold ? 'order-2 md:-translate-y-10' : isSilver ? 'order-1' : 'order-3'}`}
            >
              <div className="relative">
                <div className={`w-24 h-24 rounded-[2rem] overflow-hidden border-4 ${isGold ? 'border-yellow-500 shadow-[0_0_30px_rgba(234,179,8,0.3)]' : isSilver ? 'border-zinc-400 shadow-[0_0_30px_rgba(161,161,170,0.3)]' : 'border-orange-700 shadow-[0_0_30px_rgba(194,65,12,0.3)]'}`}>
                  <img src={p.profiles?.avatar_url || `https://api.dicebear.com/7.x/pixel-art/svg?seed=${p.profiles?.username}`} alt="avatar" className="w-full h-full object-cover" />
                </div>
                <div className={`absolute -top-4 -right-4 w-10 h-10 rounded-xl border-2 border-black flex items-center justify-center font-black text-lg ${isGold ? 'bg-yellow-500 text-black' : isSilver ? 'bg-zinc-400 text-black' : 'bg-orange-700 text-white'}`}>
                  {order[i] + 1}
                </div>
              </div>
              <div className="text-center">
                <p className="text-xl font-black tracking-tight uppercase">{p.profiles?.username}</p>
                <p className={`text-[10px] font-mono font-bold uppercase tracking-widest ${isGold ? 'text-yellow-500' : 'text-nexus-cyan/40'}`}>{p.points} PTS</p>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Rankings List */}
      <div className="bg-black/40 border border-nexus-cyan/10 rounded-[2.5rem] overflow-hidden nexus-panel">
        <div className="grid grid-cols-12 p-6 border-b border-nexus-cyan/10 bg-nexus-cyan/5 font-mono text-[9px] uppercase tracking-[0.2em] text-nexus-cyan/60">
          <div className="col-span-1 text-center">#</div>
          <div className="col-span-6">Player</div>
          <div className="col-span-3 text-center">Points</div>
          <div className="col-span-2 text-center">Win Rate</div>
        </div>
        <div className="divide-y divide-nexus-cyan/5 max-h-[600px] overflow-y-auto custom-scrollbar">
          {leaderboard.slice(3).map((player, i) => (
            <div key={player.id} className="grid grid-cols-12 p-6 items-center hover:bg-nexus-cyan/5 transition-colors group">
              <div className="col-span-1 text-center font-mono text-nexus-cyan/20 group-hover:text-nexus-cyan transition-colors">
                {player.rank}
              </div>
              <div className="col-span-6 flex items-center gap-4">
                <div className="w-10 h-10 rounded-xl overflow-hidden border border-nexus-cyan/10">
                  <img src={player.profiles?.avatar_url || `https://api.dicebear.com/7.x/pixel-art/svg?seed=${player.profiles?.username}`} alt="avatar" className="w-full h-full object-cover" />
                </div>
                <span className="font-black tracking-tight uppercase">{player.profiles?.username}</span>
              </div>
              <div className="col-span-3 text-center font-mono text-nexus-blue font-bold">
                {player.points}
              </div>
              <div className="col-span-2 text-center font-mono text-green-500">
                {player.win_rate}%
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
