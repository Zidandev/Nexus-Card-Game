import React, { useEffect, useState } from 'react';
import { supabase } from '@/src/lib/supabase';
import { motion } from 'motion/react';
import { Megaphone, Calendar as CalendarIcon } from 'lucide-react';

export default function EventsPage() {
  const [events, setEvents] = useState<any[]>([]);

  useEffect(() => {
    const fetchEvents = async () => {
      const { data } = await supabase.from('events').select('*').eq('is_active', true);
      if (data) setEvents(data);
    };
    fetchEvents();
  }, []);

  return (
    <div className="space-y-10">
      <div className="flex items-center gap-4">
        <Megaphone className="text-nexus-purple" size={32} />
        <div>
          <h2 className="text-3xl font-black tracking-tight uppercase">Nexus Events</h2>
          <p className="text-nexus-cyan/40 font-mono text-[10px] uppercase tracking-[0.3em]">Limited Time Operations</p>
        </div>
      </div>

      <div className="grid gap-8">
        {events.length > 0 ? events.map((event) => (
          <motion.div 
            key={event.id}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="bg-black/40 border border-nexus-cyan/10 rounded-[2.5rem] overflow-hidden flex flex-col md:flex-row nexus-panel"
          >
            <div className="w-full md:w-1/3 h-56 md:h-auto bg-black relative overflow-hidden">
              <img src={event.banner_url || "https://picsum.photos/seed/nexus/800/400"} alt={event.title} className="w-full h-full object-cover opacity-80 group-hover:scale-110 transition-transform duration-700" />
              <div className="absolute inset-0 bg-gradient-to-r from-black/60 to-transparent md:hidden" />
            </div>
            <div className="p-10 flex-1 space-y-6">
              <div className="flex justify-between items-start">
                <h3 className="text-2xl font-black tracking-tight uppercase">{event.title}</h3>
                <span className="px-4 py-1 bg-nexus-purple/10 text-nexus-purple text-[9px] font-mono font-bold rounded-full border border-nexus-purple/30 tracking-widest">ACTIVE</span>
              </div>
              <p className="text-nexus-cyan/60 font-mono text-xs leading-relaxed uppercase tracking-wider">{event.description}</p>
              <div className="flex flex-wrap items-center gap-6 pt-4">
                <div className="flex items-center gap-3 text-nexus-cyan/40 font-mono text-[10px] tracking-widest">
                  <CalendarIcon size={14} />
                  ENDS: {new Date(event.end_date).toLocaleDateString()}
                </div>
                <button className="nexus-button !w-auto px-8 !h-10 text-[10px] !border-nexus-purple !text-nexus-purple hover:!bg-nexus-purple hover:!text-white">
                  View Rewards
                </button>
              </div>
            </div>
          </motion.div>
        )) : (
          <div className="p-20 text-center bg-black/40 border border-nexus-cyan/10 rounded-[2.5rem] nexus-panel">
            <p className="text-nexus-cyan/40 font-mono uppercase tracking-[0.3em] text-xs">No active events at this moment.</p>
          </div>
        )}
      </div>
    </div>
  );
}
