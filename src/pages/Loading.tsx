import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { useNavigate } from 'react-router-dom';
import { VHSOverlay, GlitchText } from '@/src/components/VisualEffects';

export default function LoadingScreen() {
  const navigate = useNavigate();
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setProgress(prev => {
        if (prev >= 100) {
          clearInterval(timer);
          setTimeout(() => navigate('/app'), 500);
          return 100;
        }
        return prev + Math.random() * 15;
      });
    }, 200);
    return () => clearInterval(timer);
  }, [navigate]);

  return (
    <div className="min-h-screen bg-black flex flex-col items-center justify-center p-8 relative overflow-hidden">
      <VHSOverlay />
      
      <div className="w-full max-w-lg space-y-8">
        <div className="flex justify-between items-end">
          <div className="space-y-1">
            <h2 className="text-2xl font-black italic tracking-tighter">
              <GlitchText text="LOADING_NEXUS_OS" />
            </h2>
            <p className="text-zinc-500 font-mono text-[10px] uppercase tracking-[0.3em]">
              Establishing secure link to grid...
            </p>
          </div>
          <div className="text-blue-500 font-mono text-xl font-bold">
            {Math.floor(progress)}%
          </div>
        </div>

        <div className="h-4 w-full bg-zinc-900 border border-zinc-800 p-1 relative overflow-hidden">
          <motion.div 
            className="h-full bg-blue-600"
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
          />
          {/* Glitch bars on progress */}
          <div className="absolute inset-0 pointer-events-none">
             <div className="absolute top-0 left-1/4 w-1 h-full bg-white/10 animate-pulse" />
             <div className="absolute top-0 left-3/4 w-1 h-full bg-white/10 animate-pulse" />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 font-mono text-[10px] text-zinc-600 uppercase">
          <div className="space-y-1">
            <p className="">{'>'} SYNCING_DATABASE... OK</p>
            <p className="">{'>'} LOADING_ASSETS... OK</p>
            <p className="">{'>'} INITIALIZING_REALTIME... OK</p>
          </div>
          <div className="space-y-1">
            <p className="">{'>'} DECRYPTING_KEYS... OK</p>
            <p className="">{'>'} CHECKING_INTEGRITY... OK</p>
            <p className="">{'>'} ACCESS_GRANTED</p>
          </div>
        </div>
      </div>

      <div className="absolute top-12 left-12 opacity-20">
        <div className="w-32 h-32 border-t-2 border-l-2 border-white" />
      </div>
      <div className="absolute bottom-12 right-12 opacity-20">
        <div className="w-32 h-32 border-b-2 border-r-2 border-white" />
      </div>
    </div>
  );
}
