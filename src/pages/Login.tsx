import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/src/lib/supabase';
import { playSound } from '@/src/lib/sounds';
import { VHSOverlay, GlitchText } from '@/src/components/VisualEffects';
import { AlertCircle, Loader2 } from 'lucide-react';
import { toast } from 'sonner';

export default function LoginPage() {
  const navigate = useNavigate();
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(false);
    playSound('click');

    try {
      if (isLogin) {
        const { data, error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        playSound('success');
        navigate('/loading');
      } else {
        const { data: authData, error: authError } = await supabase.auth.signUp({ email, password });
        if (authError) throw authError;
        
        if (authData.user) {
          const { error: profileError } = await supabase.from('profiles').insert({
            id: authData.user.id,
            username,
            role: 'user',
            nexus_coins: 1000,
            rank: 'Wood 1'
          });
          if (profileError) throw profileError;
        }
        
        playSound('success');
        toast.success('Registration successful! Please login.');
        setIsLogin(true);
      }
    } catch (err: any) {
      setError(true);
      playSound('error');
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-nexus-bg flex items-center justify-center p-4 relative overflow-hidden">
      <VHSOverlay />
      
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-[450px] nexus-panel p-10 relative z-10"
      >
        <div className="text-center mb-10">
          <p className="text-[10px] font-mono text-nexus-cyan/60 tracking-[0.3em] mb-2 uppercase">
            // Nexus System v2.4.1
          </p>
          <h2 className="text-4xl font-black tracking-[0.1em] text-white flex items-center justify-center gap-4">
            NEXUS <span className="text-nexus-cyan">//</span>
          </h2>
          <p className="text-[10px] font-mono text-nexus-cyan tracking-[0.4em] mt-4 uppercase opacity-80">
            [ Secure Access Portal ]
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-8">
          {!isLogin && (
            <div className="space-y-2">
              <label className="text-[10px] font-mono text-nexus-cyan uppercase tracking-widest">Username_ID</label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-nexus-cyan/40 font-mono text-xs">›</span>
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="nexus-input pl-8"
                  placeholder="enter username..."
                />
              </div>
            </div>
          )}
          <div className="space-y-2">
            <label className="text-[10px] font-mono text-nexus-cyan uppercase tracking-widest">Email_Address</label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-nexus-cyan/40 font-mono text-xs">›</span>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="nexus-input pl-8"
                placeholder="enter email..."
              />
            </div>
          </div>
          <div className="space-y-2">
            <label className="text-[10px] font-mono text-nexus-cyan uppercase tracking-widest">Passwd_Key</label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-nexus-cyan/40 font-mono text-xs">›</span>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="nexus-input pl-8"
                placeholder="enter password..."
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="nexus-button mt-4"
          >
            {loading ? <Loader2 className="animate-spin mx-auto" /> : "Authenticate"}
          </button>
        </form>

        <div className="mt-8 text-center flex flex-col gap-4">
          <button
            onClick={() => {
              setIsLogin(!isLogin);
              playSound('click');
            }}
            className="text-nexus-cyan/40 hover:text-nexus-cyan text-[10px] font-mono uppercase tracking-widest transition-colors"
          >
            {isLogin ? "› Create New Identity" : "› Return to Login"}
          </button>
          
          <div className="flex justify-between items-center pt-6 border-t border-nexus-cyan/10">
            <span className="text-[8px] font-mono text-nexus-cyan/30 uppercase">Enkripsi Enabled</span>
            <span className="text-[8px] font-mono text-nexus-cyan/30 uppercase">Nexus Network v2.4.1 - XI</span>
          </div>
        </div>

        {error && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="absolute -bottom-20 left-0 w-full p-3 bg-red-900/20 border border-red-500/50 text-red-500 text-[10px] font-mono flex items-center justify-center gap-2 uppercase tracking-widest"
          >
            <AlertCircle size={12} />
            <GlitchText text="ERROR: ACCESS_DENIED_INVALID_CREDENTIALS" />
          </motion.div>
        )}
      </motion.div>
    </div>
  );
}
