import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useNavigate } from 'react-router-dom';
import { playSound } from '@/src/lib/sounds';
import { GlitchText, VHSOverlay } from '@/src/components/VisualEffects';
import { Rocket, Shield, Zap } from 'lucide-react';

export default function LandingPage() {
  const navigate = useNavigate();
  const [isEntering, setIsEntering] = useState(false);

  const handleEnter = () => {
    playSound('transition');
    setIsEntering(true);
    setTimeout(() => {
      navigate('/login');
    }, 2000);
  };

  return (
    <div className="relative min-h-screen bg-nexus-bg flex flex-col items-center justify-center overflow-hidden">
      <VHSOverlay />
      
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="z-10 text-center space-y-12"
      >
        <div className="space-y-4">
          <p className="text-[10px] font-mono text-nexus-cyan/60 tracking-[0.5em] uppercase animate-pulse">
            // Establishing Connection to Grid
          </p>
          <h1 className="text-8xl md:text-[10rem] font-black tracking-tight leading-none text-white">
            NEXUS <span className="text-nexus-cyan">//</span>
          </h1>
          <p className="text-nexus-cyan font-mono tracking-[0.8em] uppercase text-sm opacity-80">
            Digital Card Warfare System
          </p>
        </div>

        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={handleEnter}
          className="nexus-button max-w-[300px] mx-auto"
        >
          Initialize Portal
        </motion.button>
      </motion.div>

      {/* Portal Effect */}
      <AnimatePresence>
        {isEntering && (
          <motion.div
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 30, opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 2, ease: "circIn" }}
            className="fixed inset-0 z-[100] bg-nexus-cyan pointer-events-none flex items-center justify-center"
          >
             <div className="w-4 h-4 bg-white rounded-full blur-sm" />
          </motion.div>
        )}
      </AnimatePresence>

      <div className="absolute bottom-12 left-12 flex flex-col gap-4 opacity-40">
        <div className="flex items-center gap-3 font-mono text-[9px] tracking-widest uppercase">
          <Shield size={12} className="text-nexus-cyan" /> GRID_SECURITY: ACTIVE
        </div>
        <div className="flex items-center gap-3 font-mono text-[9px] tracking-widest uppercase">
          <Zap size={12} className="text-nexus-cyan" /> SYNC_LATENCY: 12ms
        </div>
      </div>
      
      <div className="absolute top-12 right-12 opacity-20 font-mono text-[9px] tracking-widest uppercase text-right">
        NEXUS_OS v2.4.1<br/>
        KERNEL_XI_STABLE
      </div>
    </div>
  );
}
