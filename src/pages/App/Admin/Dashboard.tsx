import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Shield, 
  Users, 
  Activity, 
  BarChart3, 
  AlertTriangle,
  MessageSquare,
  Ban,
  UserPlus,
  LayoutGrid,
  Package,
  Loader2,
  ChevronRight,
  TrendingUp
} from 'lucide-react';
import { playSound } from '@/src/lib/sounds';
import { supabase } from '@/src/lib/supabase';

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [stats, setStats] = useState<any[]>([]);
  const [logs, setLogs] = useState<any[]>([]);
  const [tickets, setTickets] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAdminData();
    
    // Subscribe to realtime logs
    const channel = supabase
      .channel('admin_logs')
      .on('postgres_changes' as any, { event: 'INSERT', schema: 'public', table: 'activity_logs' }, (payload: any) => {
        setLogs(prev => [payload.new, ...prev].slice(0, 20));
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const fetchAdminData = async () => {
    setLoading(true);
    
    // 1. Fetch Stats
    const { count: userCount } = await supabase.from('profiles').select('*', { count: 'exact', head: true });
    const { count: guardianCount } = await supabase.from('profiles').select('*', { count: 'exact', head: true }).eq('role', 'guardian');
    const { data: txData } = await supabase.from('transactions').select('amount');
    const totalRevenue = txData?.reduce((acc, curr) => acc + Number(curr.amount), 0) || 0;

    setStats([
      { label: "Total Players", value: userCount?.toLocaleString() || "0", icon: <Users className="text-nexus-blue" />, change: "+12%" },
      { label: "Guardians", value: guardianCount?.toLocaleString() || "0", icon: <Shield className="text-nexus-purple" />, change: "0" },
      { label: "Revenue", value: `Rp ${(totalRevenue / 1000000).toFixed(1)}M`, icon: <BarChart3 className="text-orange-500" />, change: "+18%" },
      { label: "Active Battles", value: "42", icon: <Activity className="text-nexus-cyan" />, change: "+5%" },
    ]);

    // 2. Fetch Logs
    const { data: logsData } = await supabase
      .from('activity_logs')
      .select(`
        *,
        user:profiles (username)
      `)
      .order('created_at', { ascending: false })
      .limit(20);
    
    if (logsData) setLogs(logsData);

    // 3. Fetch Support Tickets
    const { data: ticketData } = await supabase
      .from('messages')
      .select(`
        *,
        sender:profiles (username)
      `)
      .eq('is_support', true)
      .order('created_at', { ascending: false })
      .limit(5);

    if (ticketData) setTickets(ticketData);
    
    setLoading(false);
  };

  const handleNav = (path: string) => {
    playSound('click');
    navigate(path);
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
          <h2 className="text-3xl font-black tracking-tight uppercase">Admin Command Center</h2>
          <p className="text-nexus-cyan/40 font-mono text-[10px] uppercase tracking-[0.3em]">Global Nexus Oversight</p>
        </div>
        <div className="flex gap-3">
           <button 
             onClick={() => handleNav('/app/admin/users')}
             className="nexus-button !w-auto px-6 !h-12 !text-[10px] flex items-center gap-3"
           >
             <Users size={16} /> User Management
           </button>
           <button 
             onClick={() => handleNav('/app/admin/cards')}
             className="nexus-button !w-auto px-6 !h-12 !text-[10px] flex items-center gap-3 !border-nexus-purple !text-nexus-purple hover:!bg-nexus-purple hover:!text-white"
           >
             <LayoutGrid size={16} /> Card Forge
           </button>
           <button 
             onClick={() => handleNav('/app/admin/packs')}
             className="nexus-button !w-auto px-6 !h-12 !text-[10px] flex items-center gap-3 !border-nexus-blue !text-nexus-blue hover:!bg-nexus-blue hover:!text-white"
           >
             <Package size={16} /> Pack Factory
           </button>
           <button 
             onClick={() => handleNav('/app/admin/balancing')}
             className="nexus-button !w-auto px-6 !h-12 !text-[10px] flex items-center gap-3 !border-nexus-cyan !text-nexus-cyan hover:!bg-nexus-cyan hover:!text-black"
           >
             <TrendingUp size={16} /> Card Balancing
           </button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, i) => (
          <div key={i} className="bg-black/40 border border-nexus-cyan/10 p-8 rounded-[2rem] space-y-4 nexus-panel">
            <div className="flex justify-between items-start">
              <div className="p-3 bg-black border border-nexus-cyan/20 rounded-xl">
                {stat.icon}
              </div>
              <span className="text-[9px] font-mono text-green-500 tracking-widest">{stat.change}</span>
            </div>
            <div>
              <p className="text-[9px] text-nexus-cyan/40 font-mono uppercase tracking-[0.2em] mb-1">{stat.label}</p>
              <p className="text-3xl font-black tracking-tight">{stat.value}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-10">
        {/* Realtime Logs */}
        <div className="lg:col-span-2 bg-black/40 border border-nexus-cyan/10 rounded-[2.5rem] p-10 space-y-8 nexus-panel">
          <h3 className="text-[11px] font-mono font-bold uppercase tracking-[0.2em] flex items-center gap-3 text-nexus-blue">
            <Activity size={16} /> Realtime Activity Log
          </h3>
          <div className="space-y-3 max-h-[450px] overflow-y-auto pr-4 custom-scrollbar">
            {logs.map((log) => (
              <div key={log.id} className="p-4 bg-black/40 rounded-2xl border border-nexus-cyan/5 flex items-center justify-between group hover:border-nexus-cyan/20 transition-all">
                <div className="flex items-center gap-6">
                  <span className="text-[9px] text-nexus-cyan/20 font-mono">
                    {new Date(log.created_at).toLocaleTimeString()}
                  </span>
                  <p className="text-[11px] font-mono uppercase tracking-wider">
                    <span className="text-nexus-blue">{log.user?.username || 'SYSTEM'}</span> {log.action} <span className="text-nexus-purple opacity-60">{JSON.stringify(log.details)}</span>
                  </p>
                </div>
                <button 
                  onClick={() => navigate('/app/admin/users')}
                  className="opacity-0 group-hover:opacity-100 p-2 hover:bg-red-500/10 rounded-xl transition-all"
                >
                  <Ban size={16} className="text-red-500" />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Support Tickets */}
        <div className="bg-black/40 border border-nexus-cyan/10 rounded-[2.5rem] p-10 space-y-8 nexus-panel">
          <h3 className="text-[11px] font-mono font-bold uppercase tracking-[0.2em] flex items-center gap-3 text-nexus-purple">
            <MessageSquare size={16} /> Support Tickets
          </h3>
          <div className="space-y-4">
            {tickets.length > 0 ? tickets.map((ticket) => (
              <div key={ticket.id} className="p-6 bg-black/40 rounded-2xl border border-nexus-cyan/5 space-y-4 hover:border-nexus-cyan/20 transition-all">
                <div className="flex justify-between items-start">
                  <p className="text-[10px] font-bold font-mono text-nexus-cyan uppercase">{ticket.sender?.username}</p>
                  <span className="px-3 py-1 bg-orange-500/10 text-orange-500 text-[8px] font-mono font-bold rounded-full border border-orange-500/30 tracking-widest uppercase">New</span>
                </div>
                <p className="text-[10px] text-nexus-cyan/40 font-mono leading-relaxed uppercase tracking-wider line-clamp-2">"{ticket.content}"</p>
                <button className="nexus-button !h-10 !text-[9px] flex items-center justify-center gap-2">
                  Reply <ChevronRight size={12} />
                </button>
              </div>
            )) : (
              <div className="p-10 text-center opacity-40">
                <p className="text-[10px] font-mono uppercase tracking-widest">No pending tickets</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
