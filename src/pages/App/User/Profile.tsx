import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { User, Camera, Edit3, Shield, Trophy, Coins, Loader2, Save } from 'lucide-react';
import { playSound } from '@/src/lib/sounds';
import { supabase } from '@/src/lib/supabase';
import { toast } from 'sonner';

export default function ProfilePage({ profile }: { profile: any }) {
  const [bio, setBio] = useState(profile?.bio || "");
  const [avatarUrl, setAvatarUrl] = useState(profile?.avatar_url || "");
  const [saving, setSaving] = useState(false);
  const [friendCount, setFriendCount] = useState(0);

  useEffect(() => {
    if (profile) {
      setBio(profile.bio || "");
      setAvatarUrl(profile.avatar_url || "");
      fetchStats();
    }
  }, [profile]);

  const fetchStats = async () => {
    const { count } = await supabase
      .from('friends')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', profile.id)
      .eq('status', 'accepted');
    
    if (count !== null) setFriendCount(count);
  };

  const handleSave = async () => {
    setSaving(true);
    playSound('click');
    
    const { error } = await supabase
      .from('profiles')
      .update({ bio, avatar_url: avatarUrl })
      .eq('id', profile.id);

    if (error) {
      toast.error("Failed to update profile: " + error.message);
    } else {
      toast.success("Profile updated in Nexus-OS");
      playSound('success');
      
      // Log activity
      await supabase.from('activity_logs').insert([{
        user_id: profile.id,
        action: 'UPDATED_PROFILE',
        details: { bio_length: bio.length }
      }]);
    }
    setSaving(false);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-10">
      {/* Profile Header Card */}
      <div className="relative p-10 rounded-[3rem] border border-nexus-cyan/20 overflow-hidden bg-black/40 nexus-panel">
        <div className="relative z-10 flex flex-col md:flex-row items-center gap-10">
          <div className="relative group">
            <div className="w-40 h-40 rounded-[2rem] overflow-hidden border-4 border-nexus-cyan/20 shadow-[0_0_30px_rgba(0,242,255,0.1)] bg-black">
              <img src={avatarUrl || `https://api.dicebear.com/7.x/pixel-art/svg?seed=${profile?.username}`} alt="avatar" className="w-full h-full object-cover" />
            </div>
            <button 
              onClick={() => {
                const newUrl = prompt("Enter Avatar URL:", avatarUrl);
                if (newUrl !== null) setAvatarUrl(newUrl);
              }}
              className="absolute -bottom-2 -right-2 p-3 bg-nexus-blue rounded-2xl border-2 border-black hover:scale-110 transition-transform shadow-lg"
            >
              <Camera size={18} />
            </button>
          </div>

          <div className="flex-1 text-center md:text-left space-y-6">
            <div>
              <h2 className="text-4xl font-black tracking-tight uppercase flex items-center justify-center md:justify-start gap-4">
                {profile?.username}
                <Shield size={28} className="text-nexus-blue" />
              </h2>
              <p className="text-nexus-cyan/40 font-mono text-[10px] uppercase tracking-[0.3em] mt-1">Nexus ID: {profile?.id?.slice(0, 8)}</p>
            </div>
            
            <div className="relative group max-w-md mx-auto md:mx-0">
              <textarea 
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                className="nexus-input !h-28 py-4 resize-none"
                placeholder="Enter your bio..."
              />
              <Edit3 size={14} className="absolute top-4 right-4 text-nexus-cyan/20 group-hover:text-nexus-cyan transition-colors" />
            </div>
          </div>
        </div>

        {/* Background Decoration */}
        <div className="absolute -top-24 -right-24 w-64 h-64 bg-nexus-blue/10 blur-[100px] rounded-full" />
        <div className="absolute -bottom-24 -left-24 w-64 h-64 bg-nexus-purple/10 blur-[100px] rounded-full" />
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
        <div className="bg-black/40 border border-nexus-cyan/10 p-8 rounded-[2rem] text-center space-y-3 nexus-panel">
          <Trophy className="text-yellow-500 mx-auto" size={28} />
          <div>
            <p className="text-[9px] text-nexus-cyan/40 font-mono uppercase tracking-widest mb-1">Rank</p>
            <p className="text-xl font-black uppercase text-nexus-blue">{profile?.rank}</p>
          </div>
        </div>
        <div className="bg-black/40 border border-nexus-cyan/10 p-8 rounded-[2rem] text-center space-y-3 nexus-panel">
          <Coins className="text-nexus-cyan mx-auto" size={28} />
          <div>
            <p className="text-[9px] text-nexus-cyan/40 font-mono uppercase tracking-widest mb-1">Coins</p>
            <p className="text-xl font-black uppercase text-white">{profile?.nexus_coins}</p>
          </div>
        </div>
        <div className="bg-black/40 border border-nexus-cyan/10 p-8 rounded-[2rem] text-center space-y-3 nexus-panel">
          <User className="text-nexus-purple mx-auto" size={28} />
          <div>
            <p className="text-[9px] text-nexus-cyan/40 font-mono uppercase tracking-widest mb-1">Friends</p>
            <p className="text-xl font-black uppercase text-white">{friendCount}</p>
          </div>
        </div>
        <div className="bg-black/40 border border-nexus-cyan/10 p-8 rounded-[2rem] text-center space-y-3 nexus-panel">
          <Shield className="text-green-500 mx-auto" size={28} />
          <div>
            <p className="text-[9px] text-nexus-cyan/40 font-mono uppercase tracking-widest mb-1">Status</p>
            <p className="text-xl font-black uppercase text-white">{profile?.role?.toUpperCase()}</p>
          </div>
        </div>
      </div>

      <div className="flex justify-end pt-4">
        <button 
          onClick={handleSave}
          disabled={saving}
          className="nexus-button !w-auto px-12 !h-14 flex items-center gap-3"
        >
          {saving ? <Loader2 className="animate-spin" size={20} /> : <Save size={20} />}
          Save Changes
        </button>
      </div>
    </div>
  );
}
