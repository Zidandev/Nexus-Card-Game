import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { Shield, Activity, Ban, MessageSquare, AlertTriangle, Loader2, Send, Eye, ShieldAlert, Flag, Search } from 'lucide-react';
import { supabase } from '@/src/lib/supabase';
import { toast } from 'sonner';
import { playSound } from '@/src/lib/sounds';

export default function GuardianDashboard({ profile }: { profile: any }) {
  const [logs, setLogs] = useState<any[]>([]);
  const [chatMessages, setChatMessages] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [newMessage, setNewMessage] = useState('');
  const [suspiciousUsers, setSuspiciousUsers] = useState<any[]>([]);

  useEffect(() => {
    fetchGuardianData();
    
    // Realtime subscriptions
    const logsChannel = supabase
      .channel('guardian_logs')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'activity_logs' }, (payload) => {
        setLogs(prev => [payload.new, ...prev].slice(0, 50));
      })
      .subscribe();

    const chatChannel = supabase
      .channel('guardian_chat')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'chat_messages' }, (payload) => {
        fetchChat(); // Refresh chat to get user info
      })
      .subscribe();

    return () => {
      supabase.removeChannel(logsChannel);
      supabase.removeChannel(chatChannel);
    };
  }, []);

  const fetchGuardianData = async () => {
    setLoading(true);
    
    // 1. Fetch Logs
    const { data: logsData } = await supabase
      .from('activity_logs')
      .select(`
        *,
        profiles (username, is_banned)
      `)
      .order('created_at', { ascending: false })
      .limit(50);
    
    if (logsData) setLogs(logsData);

    // 2. Fetch Chat
    await fetchChat();

    // 3. Fetch Suspicious Users
    const { data: susData } = await supabase
      .from('profiles')
      .select('*')
      .eq('is_banned', false)
      .limit(5);
    if (susData) setSuspiciousUsers(susData);
    
    setLoading(false);
  };

  const fetchChat = async () => {
    const { data } = await supabase
      .from('chat_messages')
      .select(`
        *,
        user:profiles (username)
      `)
      .order('created_at', { ascending: false })
      .limit(30);
    
    if (data) setChatMessages(data.reverse());
  };

  const handleBan = async (userId: string) => {
    if (!confirm("Are you sure you want to ban this user?")) return;
    
    playSound('click');
    const { error } = await supabase
      .from('profiles')
      .update({ is_banned: true })
      .eq('id', userId);

    if (error) {
      toast.error("Failed to ban user: " + error.message);
    } else {
      toast.success("User banned from Nexus-OS");
      fetchGuardianData();
    }
  };

  const sendMessage = async () => {
    if (!newMessage.trim()) return;
    
    const { error } = await supabase
      .from('chat_messages')
      .insert([{
        user_id: profile.id,
        message: newMessage,
        type: 'global'
      }]);

    if (!error) {
      setNewMessage('');
      playSound('click');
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
        <div>
          <h2 className="text-3xl font-black tracking-tight uppercase">Guardian Watchtower</h2>
          <p className="text-nexus-cyan/40 font-mono text-[10px] uppercase tracking-[0.3em]">Maintaining Order in Nexus</p>
        </div>
        <div className="flex gap-4 bg-nexus-blue/5 border border-nexus-blue/20 px-6 py-3 rounded-2xl">
          <Shield className="text-nexus-blue" size={20} />
          <span className="text-[10px] font-mono text-nexus-blue uppercase tracking-widest">Guardian Mode Active</span>
        </div>
      </div>

      <div className="grid lg:grid-cols-4 gap-6">
        <div className="bg-nexus-blue/5 border border-nexus-blue/20 p-8 rounded-[2rem] flex items-center gap-6 nexus-panel">
          <Eye className="text-nexus-blue" size={32} />
          <div>
            <p className="text-[9px] text-nexus-cyan/40 font-mono uppercase tracking-widest mb-1">Active Watch</p>
            <p className="text-2xl font-black tracking-tight">452 USERS</p>
          </div>
        </div>
        <div className="bg-orange-500/5 border border-orange-500/20 p-8 rounded-[2rem] flex items-center gap-6 nexus-panel">
          <Flag className="text-orange-500" size={32} />
          <div>
            <p className="text-[9px] text-nexus-cyan/40 font-mono uppercase tracking-widest mb-1">Reports Pending</p>
            <p className="text-2xl font-black tracking-tight">12 CASES</p>
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-10">
        {/* Activity Monitor */}
        <div className="lg:col-span-2 bg-black/40 border border-nexus-cyan/10 rounded-[2.5rem] p-10 space-y-8 nexus-panel">
          <h3 className="text-[11px] font-mono font-bold uppercase tracking-[0.2em] flex items-center gap-3 text-nexus-cyan">
            <Activity size={16} /> Live Activity Monitor
          </h3>
          <div className="space-y-3 max-h-[500px] overflow-y-auto pr-4 custom-scrollbar">
            {logs.map((log) => (
              <div key={log.id} className={`p-4 bg-black/40 rounded-2xl border flex items-center justify-between group transition-all ${log.profiles?.is_banned ? 'border-red-500/20 opacity-50' : 'border-nexus-cyan/5 hover:border-nexus-cyan/20'}`}>
                <div className="flex items-center gap-6">
                  <span className="text-[9px] text-nexus-cyan/20 font-mono">{new Date(log.created_at).toLocaleTimeString()}</span>
                  <p className="text-[11px] font-mono uppercase tracking-wider">
                    <span className="text-nexus-blue">{log.profiles?.username}</span> {log.action} <span className="text-nexus-cyan/40">{JSON.stringify(log.details)}</span>
                  </p>
                </div>
                {!log.profiles?.is_banned && (
                  <button 
                    onClick={() => handleBan(log.user_id)}
                    className="opacity-0 group-hover:opacity-100 p-2 hover:bg-red-500/10 rounded-xl transition-all"
                  >
                    <Ban size={16} className="text-red-500" />
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-10">
          {/* Suspicious Activity */}
          <div className="bg-black/40 border border-nexus-cyan/10 rounded-[2.5rem] p-10 space-y-8 nexus-panel border-l-4 border-l-red-500">
            <h3 className="text-[11px] font-mono font-bold uppercase tracking-[0.2em] flex items-center gap-3 text-red-500">
              <ShieldAlert size={16} /> Suspicious Entities
            </h3>
            <div className="space-y-4">
              {suspiciousUsers.map((user) => (
                <div key={user.id} className="p-5 bg-black/40 rounded-2xl border border-nexus-cyan/5 space-y-4">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-xl overflow-hidden border border-red-500/20">
                      <img src={user.avatar_url || `https://api.dicebear.com/7.x/pixel-art/svg?seed=${user.username}`} alt="avatar" />
                    </div>
                    <div>
                      <p className="text-xs font-black uppercase">{user.username}</p>
                      <p className="text-[8px] font-mono text-red-500/60 uppercase">High Win Rate (92%)</p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button className="flex-1 py-2 bg-nexus-blue/10 text-nexus-blue text-[9px] font-mono uppercase rounded-lg border border-nexus-blue/20">Inspect</button>
                    <button 
                      onClick={() => handleBan(user.id)}
                      className="flex-1 py-2 bg-red-600/10 text-red-600 text-[9px] font-mono uppercase rounded-lg border border-red-600/20"
                    >
                      Ban
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Chat Monitor */}
          <div className="bg-black/40 border border-nexus-cyan/10 rounded-[2.5rem] p-10 space-y-8 nexus-panel flex flex-col">
            <h3 className="text-[11px] font-mono font-bold uppercase tracking-[0.2em] flex items-center gap-3 text-nexus-purple">
              <MessageSquare size={16} /> Global Chat Monitor
            </h3>
            <div className="flex-1 space-y-4 max-h-[300px] overflow-y-auto pr-4 custom-scrollbar mb-6">
              {chatMessages.map((msg) => (
                <div key={msg.id} className="space-y-1">
                  <p className="text-[9px] font-mono text-nexus-cyan/40 uppercase tracking-widest">
                    {msg.user?.username} • {new Date(msg.created_at).toLocaleTimeString()}
                  </p>
                  <p className="text-xs font-mono text-white/80 bg-black/40 p-3 rounded-xl border border-nexus-cyan/5">
                    {msg.message}
                  </p>
                </div>
              ))}
            </div>
            <div className="relative">
              <input 
                type="text" 
                placeholder="BROADCAST_MESSAGE..." 
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
                className="nexus-input pr-14"
              />
              <button 
                onClick={sendMessage}
                className="absolute right-2 top-1/2 -translate-y-1/2 p-3 text-nexus-cyan hover:text-white transition-colors"
              >
                <Send size={18} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
