import React, { useEffect, useState } from 'react';
import { supabase } from '@/src/lib/supabase';
import { motion } from 'motion/react';
import { 
  Users, 
  Search, 
  Shield, 
  Ban, 
  Trash2, 
  Edit3, 
  CheckCircle, 
  XCircle,
  MoreVertical,
  Filter
} from 'lucide-react';
import { toast } from 'sonner';
import { playSound } from '@/src/lib/sounds';

export default function UserManagement() {
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .order('created_at', { ascending: false });
    
    if (data) setUsers(data);
    setLoading(false);
  };

  const handleBan = async (userId: string, isBanned: boolean) => {
    playSound('click');
    const { error } = await supabase
      .from('profiles')
      .update({ is_banned: !isBanned })
      .eq('id', userId);

    if (error) {
      toast.error(error.message);
    } else {
      toast.success(isBanned ? 'User unbanned' : 'User banned');
      fetchUsers();
    }
  };

  const handleDelete = async (userId: string) => {
    if (!confirm('Are you sure you want to delete this user? This action is irreversible.')) return;
    
    playSound('click');
    // In a real app, you'd call a server-side function to delete from auth.users too
    const { error } = await supabase
      .from('profiles')
      .delete()
      .eq('id', userId);

    if (error) {
      toast.error(error.message);
    } else {
      toast.success('User deleted');
      fetchUsers();
    }
  };

  const filteredUsers = users.filter(u => 
    u.username?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    u.id.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-10">
      <div className="flex justify-between items-end">
        <div className="flex items-center gap-4">
          <Users className="text-nexus-blue" size={32} />
          <div>
            <h2 className="text-3xl font-black tracking-tight uppercase">User Management</h2>
            <p className="text-nexus-cyan/40 font-mono text-[10px] uppercase tracking-[0.3em]">Manage Nexus Citizens</p>
          </div>
        </div>
        <div className="flex gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-nexus-cyan/40" size={16} />
            <input 
              type="text" 
              placeholder="SEARCH_BY_NAME_OR_ID..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="nexus-input pl-10 w-64"
            />
          </div>
          <button className="nexus-button !w-auto px-6 !h-12 !text-[10px] flex items-center gap-3">
            <Filter size={16} /> Filter
          </button>
        </div>
      </div>

      <div className="bg-black/40 border border-nexus-cyan/10 rounded-[2.5rem] overflow-hidden nexus-panel">
        <div className="grid grid-cols-12 p-6 border-b border-nexus-cyan/10 bg-nexus-cyan/5 font-mono text-[9px] uppercase tracking-[0.2em] text-nexus-cyan/60">
          <div className="col-span-1 text-center">Status</div>
          <div className="col-span-4">User</div>
          <div className="col-span-2">Role</div>
          <div className="col-span-2 text-center">Coins</div>
          <div className="col-span-3 text-right">Actions</div>
        </div>
        
        <div className="divide-y divide-nexus-cyan/5">
          {loading ? (
            <div className="p-20 text-center">
              <p className="text-nexus-cyan/40 font-mono uppercase animate-pulse">Accessing Database...</p>
            </div>
          ) : filteredUsers.map((user) => (
            <div key={user.id} className="grid grid-cols-12 p-6 items-center hover:bg-nexus-cyan/5 transition-colors group">
              <div className="col-span-1 flex justify-center">
                {user.is_banned ? (
                  <XCircle className="text-red-500" size={18} />
                ) : (
                  <CheckCircle className="text-green-500" size={18} />
                )}
              </div>
              <div className="col-span-4 flex items-center gap-4">
                <div className="w-10 h-10 rounded-xl overflow-hidden border border-nexus-cyan/10">
                  <img src={user.avatar_url || `https://api.dicebear.com/7.x/pixel-art/svg?seed=${user.username}`} alt="avatar" />
                </div>
                <div>
                  <p className="font-black tracking-tight uppercase">{user.username}</p>
                  <p className="text-[8px] font-mono text-nexus-cyan/30 truncate max-w-[150px]">{user.id}</p>
                </div>
              </div>
              <div className="col-span-2">
                <span className={`px-3 py-1 rounded-full text-[8px] font-mono font-bold uppercase tracking-widest border ${
                  user.role === 'admin' ? 'bg-red-500/10 text-red-500 border-red-500/30' :
                  user.role === 'guardian' ? 'bg-nexus-purple/10 text-nexus-purple border-nexus-purple/30' :
                  'bg-nexus-blue/10 text-nexus-blue border-nexus-blue/30'
                }`}>
                  {user.role}
                </span>
              </div>
              <div className="col-span-2 text-center font-mono text-nexus-cyan font-bold">
                {user.nexus_coins.toLocaleString()}
              </div>
              <div className="col-span-3 flex justify-end gap-2">
                <button 
                  onClick={() => handleBan(user.id, user.is_banned)}
                  className={`p-3 rounded-xl border transition-all ${
                    user.is_banned ? 'bg-green-500/10 border-green-500/30 text-green-500' : 'bg-red-500/10 border-red-500/30 text-red-500'
                  }`}
                  title={user.is_banned ? 'Unban' : 'Ban'}
                >
                  <Ban size={16} />
                </button>
                <button className="p-3 bg-nexus-blue/10 border border-nexus-blue/30 text-nexus-blue rounded-xl hover:bg-nexus-blue hover:text-white transition-all">
                  <Edit3 size={16} />
                </button>
                <button 
                  onClick={() => handleDelete(user.id)}
                  className="p-3 bg-red-600/10 border border-red-600/30 text-red-600 rounded-xl hover:bg-red-600 hover:text-white transition-all"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
