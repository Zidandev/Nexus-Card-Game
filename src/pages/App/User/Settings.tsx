import React, { useState } from 'react';
import { Settings, Globe, Monitor, Volume2, Shield, Info } from 'lucide-react';
import { playSound } from '@/src/lib/sounds';

export default function SettingsPage() {
  const [language, setLanguage] = useState('id');
  const [graphics, setGraphics] = useState('high');
  const [volume, setVolume] = useState(80);

  return (
    <div className="max-w-2xl mx-auto space-y-10">
      <div className="flex items-center gap-4">
        <Settings className="text-nexus-cyan/60" size={32} />
        <div>
          <h2 className="text-3xl font-black tracking-tight uppercase">Settings</h2>
          <p className="text-nexus-cyan/40 font-mono text-[10px] uppercase tracking-[0.3em]">System Configuration</p>
        </div>
      </div>

      <div className="space-y-8">
        {/* Language */}
        <section className="bg-black/40 border border-nexus-cyan/10 rounded-[2rem] p-8 space-y-6 nexus-panel">
          <div className="flex items-center gap-3">
            <Globe size={18} className="text-nexus-blue" />
            <h3 className="text-[11px] font-mono font-bold uppercase tracking-[0.2em] text-nexus-cyan">Language / Bahasa</h3>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <button 
              onClick={() => { setLanguage('id'); playSound('click'); }}
              className={`py-4 rounded-2xl font-mono text-[10px] uppercase tracking-widest border transition-all ${language === 'id' ? 'bg-nexus-blue border-nexus-blue text-white shadow-[0_0_15px_rgba(0,102,255,0.3)]' : 'bg-black border-nexus-cyan/10 text-nexus-cyan/40 hover:border-nexus-cyan/30'}`}
            >
              Bahasa Indonesia
            </button>
            <button 
              onClick={() => { setLanguage('en'); playSound('click'); }}
              className={`py-4 rounded-2xl font-mono text-[10px] uppercase tracking-widest border transition-all ${language === 'en' ? 'bg-nexus-blue border-nexus-blue text-white shadow-[0_0_15px_rgba(0,102,255,0.3)]' : 'bg-black border-nexus-cyan/10 text-nexus-cyan/40 hover:border-nexus-cyan/30'}`}
            >
              English
            </button>
          </div>
        </section>

        {/* Graphics */}
        <section className="bg-black/40 border border-nexus-cyan/10 rounded-[2rem] p-8 space-y-6 nexus-panel">
          <div className="flex items-center gap-3">
            <Monitor size={18} className="text-nexus-purple" />
            <h3 className="text-[11px] font-mono font-bold uppercase tracking-[0.2em] text-nexus-cyan">Graphics Quality</h3>
          </div>
          <div className="grid grid-cols-3 gap-4">
            {['low', 'medium', 'high'].map((q) => (
              <button 
                key={q}
                onClick={() => { setGraphics(q); playSound('click'); }}
                className={`py-4 rounded-2xl font-mono text-[10px] uppercase tracking-widest border transition-all ${graphics === q ? 'bg-nexus-purple border-nexus-purple text-white shadow-[0_0_15px_rgba(188,19,254,0.3)]' : 'bg-black border-nexus-cyan/10 text-nexus-cyan/40 hover:border-nexus-cyan/30'}`}
              >
                {q}
              </button>
            ))}
          </div>
          <p className="text-[9px] text-nexus-cyan/30 font-mono uppercase italic tracking-widest">
            * Lower graphics quality if you experience lag on your device.
          </p>
        </section>

        {/* Audio */}
        <section className="bg-black/40 border border-nexus-cyan/10 rounded-[2rem] p-8 space-y-6 nexus-panel">
          <div className="flex items-center gap-3">
            <Volume2 size={18} className="text-orange-500" />
            <h3 className="text-[11px] font-mono font-bold uppercase tracking-[0.2em] text-nexus-cyan">Master Volume</h3>
          </div>
          <div className="px-2">
            <input 
              type="range" 
              min="0" 
              max="100" 
              value={volume}
              onChange={(e) => setVolume(parseInt(e.target.value))}
              className="w-full h-1.5 bg-black rounded-full appearance-none cursor-pointer accent-nexus-cyan border border-nexus-cyan/10"
            />
          </div>
          <div className="flex justify-between text-[9px] font-mono text-nexus-cyan/40 tracking-widest">
            <span>MUTE</span>
            <span className="text-nexus-cyan">{volume}%</span>
            <span>MAX</span>
          </div>
        </section>

        {/* Account Security */}
        <section className="bg-black/40 border border-nexus-cyan/10 rounded-[2rem] p-8 space-y-6 nexus-panel">
          <div className="flex items-center gap-3">
            <Shield size={18} className="text-green-500" />
            <h3 className="text-[11px] font-mono font-bold uppercase tracking-[0.2em] text-nexus-cyan">Security</h3>
          </div>
          <div className="grid gap-4">
            <button className="nexus-button !h-14 !text-[10px]">
              Change Password
            </button>
            <button className="w-full h-14 bg-red-900/10 hover:bg-red-900/20 text-red-500 font-mono text-[10px] uppercase tracking-[0.2em] rounded-2xl border border-red-900/30 transition-all">
              Delete Account
            </button>
          </div>
        </section>

        <div className="flex items-center gap-3 justify-center text-nexus-cyan/20 py-6">
          <Info size={14} />
          <p className="text-[9px] font-mono uppercase tracking-[0.4em]">Nexus-OS v1.0.4 Build 2026</p>
        </div>
      </div>
    </div>
  );
}
