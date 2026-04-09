import React, { useEffect, useState } from 'react';
import { supabase } from '@/src/lib/supabase';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Search, 
  Filter, 
  Zap, 
  Star, 
  Shield, 
  Info,
  X,
  Sparkles,
  Layers,
  Flame,
  Wind,
  Droplets,
  Mountain
} from 'lucide-react';
import { playSound } from '@/src/lib/sounds';

interface Card {
  id: string;
  name: string;
  rarity: string;
  power: number;
  type: string;
  image_url: string;
  description: string;
  passive_ability?: string;
  base_level?: number;
  is_event_card?: boolean;
  combo_description?: string;
  stats?: { hp: number; def: number };
  skills?: string[];
}

export default function CardIndex() {
  const [cards, setCards] = useState<Card[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('All');
  const [selectedCard, setSelectedCard] = useState<Card | null>(null);

  useEffect(() => {
    fetchCards();
  }, []);

  const fetchCards = async () => {
    setLoading(true);
    const { data } = await supabase
      .from('cards')
      .select('*')
      .order('power', { ascending: false });
    
    if (data) setCards(data);
    setLoading(false);
  };

  const filteredCards = cards.filter(card => {
    const matchesSearch = card.name.toLowerCase().includes(search.toLowerCase()) || 
                         card.type.toLowerCase().includes(search.toLowerCase());
    const matchesFilter = filter === 'All' || card.rarity === filter || (filter === 'Event' && card.is_event_card);
    return matchesSearch && matchesFilter;
  });

  const getRarityColor = (rarity: string) => {
    switch (rarity) {
      case 'Legendary': return 'text-yellow-400 border-yellow-400/50 bg-yellow-400/10';
      case 'Epic': return 'text-purple-400 border-purple-400/50 bg-purple-400/10';
      case 'Rare': return 'text-blue-400 border-blue-400/50 bg-blue-400/10';
      default: return 'text-gray-400 border-gray-400/50 bg-gray-400/10';
    }
  };

  return (
    <div className="space-y-10 pb-20">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-nexus-cyan/10 rounded-2xl border border-nexus-cyan/20">
            <Layers className="text-nexus-cyan" size={32} />
          </div>
          <div>
            <h2 className="text-3xl font-black tracking-tight uppercase">Nexus Encyclopedia</h2>
            <p className="text-nexus-cyan/40 font-mono text-[10px] uppercase tracking-[0.3em]">Master the Digital Arsenal</p>
          </div>
        </div>

        <div className="flex flex-wrap gap-3 w-full md:w-auto">
          <div className="relative flex-1 md:w-64">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-nexus-cyan/40" size={18} />
            <input 
              type="text"
              placeholder="SEARCH_CARDS..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="nexus-input !pl-12"
            />
          </div>
          <div className="relative">
            <Filter className="absolute left-4 top-1/2 -translate-y-1/2 text-nexus-cyan/40" size={18} />
            <select 
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="nexus-input !w-auto !pl-12 pr-10 appearance-none cursor-pointer"
            >
              <option value="All">All Rarities</option>
              <option value="Common">Common</option>
              <option value="Rare">Rare</option>
              <option value="Epic">Epic</option>
              <option value="Legendary">Legendary</option>
              <option value="Event">Event Cards</option>
            </select>
          </div>
        </div>
      </div>

      {/* Grid */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-20 space-y-4">
          <div className="w-12 h-12 border-4 border-nexus-cyan/20 border-t-nexus-cyan rounded-full animate-spin" />
          <p className="text-[10px] font-mono text-nexus-cyan/40 uppercase tracking-widest">Accessing Database...</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
          {filteredCards.map((card) => (
            <motion.div
              key={card.id}
              layoutId={card.id}
              onClick={() => {
                setSelectedCard(card);
                playSound('click');
              }}
              whileHover={{ y: -5, scale: 1.02 }}
              className="bg-black/40 border border-nexus-cyan/10 rounded-2xl overflow-hidden group cursor-pointer nexus-panel relative"
            >
              {card.is_event_card && (
                <div className="absolute top-2 left-2 z-10 px-2 py-0.5 bg-nexus-purple text-white text-[8px] font-black uppercase rounded shadow-[0_0_10px_rgba(168,85,247,0.5)]">
                  EVENT
                </div>
              )}
              <div className="aspect-[3/4] bg-black relative overflow-hidden">
                <img 
                  src={card.image_url || "https://picsum.photos/seed/nexus/400/600"} 
                  alt={card.name} 
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" 
                />
                <div className={`absolute top-3 right-3 px-2 py-1 rounded-lg text-[8px] font-mono border uppercase ${getRarityColor(card.rarity)}`}>
                  {card.rarity}
                </div>
                <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent opacity-60" />
                <div className="absolute bottom-3 left-3 right-3 flex justify-between items-center">
                  <div className="flex items-center gap-1 text-nexus-cyan text-[10px] font-black">
                    <Zap size={10} /> {card.power}
                  </div>
                  <div className="text-white/40 text-[8px] font-mono uppercase">LV.{card.base_level || 1}</div>
                </div>
              </div>
              <div className="p-4">
                <h3 className="text-xs font-black uppercase truncate group-hover:text-nexus-cyan transition-colors">{card.name}</h3>
                <p className="text-[9px] text-white/40 font-mono uppercase mt-1">{card.type}</p>
              </div>

              {/* Hover Tooltip */}
              <div className="absolute inset-x-0 -top-12 flex justify-center opacity-0 group-hover:opacity-100 transition-all duration-300 pointer-events-none z-20 translate-y-2 group-hover:translate-y-0">
                <div className="bg-black/90 border border-nexus-cyan/30 backdrop-blur-md px-4 py-2 rounded-xl shadow-[0_0_20px_rgba(0,242,255,0.2)] flex items-center gap-4">
                  <div className="flex items-center gap-1.5">
                    <Zap size={12} className="text-nexus-cyan" />
                    <span className="text-[10px] font-black font-mono">{card.power}</span>
                  </div>
                  <div className="w-px h-3 bg-white/10" />
                  <span className="text-[10px] font-black font-mono text-nexus-purple uppercase">{card.type}</span>
                  <div className="w-px h-3 bg-white/10" />
                  <span className={`text-[10px] font-black font-mono uppercase ${getRarityColor(card.rarity).split(' ')[0]}`}>
                    {card.rarity}
                  </span>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Detail Modal */}
      <AnimatePresence>
        {selectedCard && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-6">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedCard(null)}
              className="absolute inset-0 bg-black/90 backdrop-blur-xl"
            />
            <motion.div 
              layoutId={selectedCard.id}
              className="relative w-full max-w-5xl bg-nexus-bg border border-nexus-cyan/20 rounded-[3rem] overflow-hidden shadow-[0_0_100px_rgba(0,242,255,0.15)]"
            >
              <div className="grid md:grid-cols-2 h-[85vh] md:h-auto max-h-[90vh]">
                {/* Visual Side */}
                <div className="relative bg-black flex items-center justify-center p-10 border-r border-nexus-cyan/10">
                  <div className="w-full max-w-xs aspect-[3/4] rounded-3xl overflow-hidden border-2 border-nexus-cyan/20 shadow-[0_0_50px_rgba(0,242,255,0.1)] relative">
                    <img src={selectedCard.image_url} alt={selectedCard.name} className="w-full h-full object-cover" />
                    {selectedCard.is_event_card && (
                      <div className="absolute top-4 left-4 px-4 py-1 bg-nexus-purple text-white text-xs font-black uppercase rounded-lg shadow-lg">
                        Special Event Card
                      </div>
                    )}
                  </div>
                  <button 
                    onClick={() => setSelectedCard(null)}
                    className="absolute top-6 right-6 p-3 bg-white/5 hover:bg-white/10 rounded-full transition-colors md:hidden"
                  >
                    <X size={24} />
                  </button>
                </div>

                {/* Info Side */}
                <div className="p-8 md:p-12 space-y-8 overflow-y-auto custom-scrollbar">
                  <div className="flex justify-between items-start">
                    <div className="space-y-2">
                      <div className={`inline-block px-3 py-1 rounded-lg text-[10px] font-mono border uppercase ${getRarityColor(selectedCard.rarity)}`}>
                        {selectedCard.rarity}
                      </div>
                      <h3 className="text-4xl font-black uppercase tracking-tight">{selectedCard.name}</h3>
                      <p className="text-nexus-cyan font-mono text-xs uppercase tracking-widest">{selectedCard.type} // LV.{selectedCard.base_level || 1}</p>
                    </div>
                    <button 
                      onClick={() => setSelectedCard(null)}
                      className="hidden md:block p-3 bg-white/5 hover:bg-white/10 rounded-full transition-colors"
                    >
                      <X size={24} />
                    </button>
                  </div>

                  <div className="grid grid-cols-3 gap-4">
                    <div className="p-4 bg-white/5 rounded-2xl border border-white/10 text-center">
                      <Zap className="text-nexus-cyan mx-auto mb-2" size={20} />
                      <div className="text-[9px] font-mono text-white/40 uppercase">Power</div>
                      <div className="text-xl font-black">{selectedCard.power}</div>
                    </div>
                    <div className="p-4 bg-white/5 rounded-2xl border border-white/10 text-center">
                      <Shield className="text-nexus-purple mx-auto mb-2" size={20} />
                      <div className="text-[9px] font-mono text-white/40 uppercase">Defense</div>
                      <div className="text-xl font-black">{selectedCard.stats?.def || 0}</div>
                    </div>
                    <div className="p-4 bg-white/5 rounded-2xl border border-white/10 text-center">
                      <Flame className="text-red-400 mx-auto mb-2" size={20} />
                      <div className="text-[9px] font-mono text-white/40 uppercase">HP</div>
                      <div className="text-xl font-black">{selectedCard.stats?.hp || 0}</div>
                    </div>
                  </div>

                  <div className="space-y-6">
                    <div className="space-y-3">
                      <h4 className="text-xs font-black uppercase tracking-widest text-nexus-cyan flex items-center gap-2">
                        <Info size={14} /> Description
                      </h4>
                      <p className="text-sm text-white/70 leading-relaxed font-medium">
                        {selectedCard.description}
                      </p>
                    </div>

                    {selectedCard.passive_ability && (
                      <div className="p-5 bg-nexus-cyan/5 border border-nexus-cyan/20 rounded-2xl space-y-2">
                        <h4 className="text-[10px] font-black uppercase tracking-widest text-nexus-cyan flex items-center gap-2">
                          <Sparkles size={14} /> Passive Ability
                        </h4>
                        <p className="text-sm font-bold text-nexus-cyan italic">
                          "{selectedCard.passive_ability}"
                        </p>
                      </div>
                    )}

                    <div className="space-y-3">
                      <h4 className="text-xs font-black uppercase tracking-widest text-nexus-purple flex items-center gap-2">
                        <Zap size={14} /> Active Skills
                      </h4>
                      <div className="flex flex-wrap gap-2">
                        {selectedCard.skills?.map((skill, i) => (
                          <span key={i} className="px-4 py-2 bg-nexus-purple/10 border border-nexus-purple/20 rounded-xl text-xs font-bold text-nexus-purple">
                            {skill}
                          </span>
                        ))}
                      </div>
                    </div>

                    {selectedCard.combo_description && (
                      <div className="p-5 bg-nexus-purple/5 border border-nexus-purple/20 rounded-2xl space-y-2">
                        <h4 className="text-[10px] font-black uppercase tracking-widest text-nexus-purple flex items-center gap-2">
                          <Layers size={14} /> Combo Strategy
                        </h4>
                        <p className="text-sm text-white/70 leading-relaxed">
                          {selectedCard.combo_description}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
