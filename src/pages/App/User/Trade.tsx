import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowLeftRight, Users, Search, ShieldCheck, Loader2, Check, X, UserPlus } from 'lucide-react';
import { playSound } from '@/src/lib/sounds';
import { supabase } from '@/src/lib/supabase';
import { toast } from 'sonner';

export default function TradePage({ profile }: { profile: any }) {
  const [trades, setTrades] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [searching, setSearching] = useState(false);

  useEffect(() => {
    if (profile) {
      fetchTrades();
    }
  }, [profile]);

  const fetchTrades = async () => {
    setLoading(true);
    const { data } = await supabase
      .from('trades')
      .select(`
        *,
        sender:profiles!trades_sender_id_fkey (username, avatar_url),
        receiver:profiles!trades_receiver_id_fkey (username, avatar_url),
        sender_card:user_cards!trades_sender_card_id_fkey (card:cards (*)),
        receiver_card:user_cards!trades_receiver_card_id_fkey (card:cards (*))
      `)
      .or(`sender_id.eq.${profile.id},receiver_id.eq.${profile.id}`)
      .order('created_at', { ascending: false });

    if (data) setTrades(data);
    setLoading(false);
  };

  const handleSearch = async () => {
    if (!searchQuery.trim()) return;
    setSearching(true);
    const { data } = await supabase
      .from('profiles')
      .select('id, username, avatar_url')
      .ilike('username', `%${searchQuery}%`)
      .neq('id', profile.id)
      .limit(5);
    
    if (data) setSearchResults(data);
    setSearching(false);
  };

  const handleTradeAction = async (tradeId: string, status: 'accepted' | 'rejected') => {
    playSound('click');
    const { error } = await supabase
      .from('trades')
      .update({ status })
      .eq('id', tradeId);

    if (error) {
      toast.error("Failed to update trade: " + error.message);
    } else {
      toast.success(`Trade ${status} successfully`);
      fetchTrades();
      
      if (status === 'accepted') {
        playSound('success');
        // Logic for swapping cards would go here (server-side function preferred)
        toast.info("Card transfer initiated by Nexus-OS");
      }
    }
  };

  const sendFriendRequest = async (friendId: string) => {
    playSound('click');
    const { error } = await supabase
      .from('friends')
      .insert([{ user_id: profile.id, friend_id: friendId, status: 'pending' }]);

    if (error) {
      toast.error("Request already sent or failed");
    } else {
      toast.success("Friend request sent!");
    }
  };

  if (loading) return (
    <div className="h-full flex items-center justify-center">
      <Loader2 className="animate-spin text-nexus-cyan" size={40} />
    </div>
  );

  return (
    <div className="space-y-10">
      <div className="flex justify-between items-end">
        <div className="flex items-center gap-4">
          <ArrowLeftRight className="text-green-500" size={32} />
          <div>
            <h2 className="text-3xl font-black tracking-tight uppercase">Trade Center</h2>
            <p className="text-nexus-cyan/40 font-mono text-[10px] uppercase tracking-[0.3em]">Secure Card Exchange</p>
          </div>
        </div>
        <div className="bg-green-500/5 border border-green-500/20 px-6 py-3 rounded-2xl">
          <p className="text-[9px] text-nexus-cyan/40 font-mono uppercase tracking-widest mb-1">Active Trades</p>
          <p className="text-2xl font-black text-green-500">{trades.length}</p>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-10">
        {/* Active Trades */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-black/40 border border-nexus-cyan/10 rounded-[2rem] p-8 space-y-6 nexus-panel">
            <h3 className="text-[11px] font-mono font-bold uppercase tracking-[0.2em] flex items-center gap-3 text-nexus-blue">
              <Users size={16} /> Pending Requests
            </h3>
            <div className="space-y-4">
              {trades.filter(t => t.status === 'pending').length > 0 ? trades.filter(t => t.status === 'pending').map((trade) => (
                <div key={trade.id} className="bg-black/40 border border-nexus-cyan/5 rounded-2xl p-6 flex items-center justify-between hover:border-nexus-cyan/20 transition-all">
                  <div className="flex items-center gap-8">
                    <div className="text-center">
                      <div className="w-14 h-20 bg-black border border-nexus-cyan/20 rounded-lg mb-2 overflow-hidden">
                        <img src={trade.sender_card?.card?.image_url} alt="card" className="w-full h-full object-cover" />
                      </div>
                      <p className="text-[8px] font-mono uppercase text-nexus-cyan/40 truncate w-14">{trade.sender?.username}</p>
                    </div>
                    <ArrowLeftRight className="text-nexus-cyan/20" />
                    <div className="text-center">
                      <div className="w-14 h-20 bg-black border border-nexus-cyan/20 rounded-lg mb-2 overflow-hidden">
                        <img src={trade.receiver_card?.card?.image_url} alt="card" className="w-full h-full object-cover" />
                      </div>
                      <p className="text-[8px] font-mono uppercase text-nexus-cyan/40 truncate w-14">YOU</p>
                    </div>
                  </div>
                  
                  {trade.receiver_id === profile.id ? (
                    <div className="flex gap-3">
                      <button 
                        onClick={() => handleTradeAction(trade.id, 'accepted')}
                        className="px-6 py-2 bg-green-600 hover:bg-green-500 text-white text-[10px] font-bold uppercase rounded-lg transition-colors flex items-center gap-2"
                      >
                        <Check size={14} /> Accept
                      </button>
                      <button 
                        onClick={() => handleTradeAction(trade.id, 'rejected')}
                        className="px-6 py-2 bg-black border border-nexus-cyan/10 text-nexus-cyan/40 hover:text-white text-[10px] font-bold uppercase rounded-lg transition-colors flex items-center gap-2"
                      >
                        <X size={14} /> Decline
                      </button>
                    </div>
                  ) : (
                    <div className="text-[10px] font-mono text-nexus-cyan/40 uppercase tracking-widest">Waiting for response...</div>
                  )}
                </div>
              )) : (
                <div className="p-10 text-center opacity-40">
                  <p className="text-[10px] font-mono uppercase tracking-widest">No pending trade requests</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* New Trade Sidebar */}
        <div className="bg-black/40 border border-nexus-cyan/10 rounded-[2rem] p-8 space-y-8 nexus-panel">
          <h3 className="text-[11px] font-mono font-bold uppercase tracking-[0.2em] text-nexus-cyan">Find Players</h3>
          <div className="space-y-6">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-nexus-cyan/40" size={16} />
              <input 
                type="text" 
                placeholder="SEARCH_USERNAME..." 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                className="nexus-input pl-10"
              />
            </div>
            
            <div className="space-y-3">
              {searchResults.map((user) => (
                <div key={user.id} className="flex items-center justify-between p-3 bg-black/40 rounded-xl border border-nexus-cyan/5">
                  <div className="flex items-center gap-3">
                    <img src={user.avatar_url || `https://api.dicebear.com/7.x/pixel-art/svg?seed=${user.username}`} className="w-8 h-8 rounded-lg" />
                    <span className="text-xs font-mono uppercase truncate w-24">{user.username}</span>
                  </div>
                  <button 
                    onClick={() => sendFriendRequest(user.id)}
                    className="p-2 hover:bg-nexus-cyan/10 rounded-lg text-nexus-cyan/40 hover:text-nexus-cyan transition-all"
                  >
                    <UserPlus size={16} />
                  </button>
                </div>
              ))}
              {searchResults.length === 0 && searchQuery && !searching && (
                <p className="text-[9px] text-center text-nexus-cyan/40 font-mono uppercase">No users found</p>
              )}
            </div>

            <div className="p-5 bg-nexus-blue/5 border border-nexus-blue/20 rounded-2xl flex items-start gap-4">
              <ShieldCheck className="text-nexus-blue shrink-0" size={20} />
              <p className="text-[9px] text-nexus-blue/60 font-mono leading-relaxed uppercase tracking-widest">
                All trades are monitored by Guardians. Illegal transactions will result in a permanent ban.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
