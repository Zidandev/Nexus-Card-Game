import React, { useEffect, useState } from 'react';
import { supabase } from '@/src/lib/supabase';
import { motion } from 'motion/react';
import { 
  Zap, 
  Shield, 
  Flame, 
  Filter, 
  Search, 
  Save, 
  RefreshCw,
  TrendingUp,
  AlertCircle,
  ChevronRight,
  ChevronLeft,
  Loader2
} from 'lucide-react';
import { toast } from 'sonner';
import { playSound } from '@/src/lib/sounds';

interface Card {
  id: string;
  name: string;
  rarity: string;
  power: number;
  type: string;
  base_level: number;
  stats: { hp: number; def: number };
  image_url: string;
}

export default function CardBalancing() {
  const [cards, setCards] = useState<Card[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState('');
  const [rarityFilter, setRarityFilter] = useState('All');
  const [typeFilter, setTypeFilter] = useState('All');
  const [editedCards, setEditedCards] = useState<Record<string, Partial<Card>>>({});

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

  const handleStatChange = (cardId: string, field: string, value: any) => {
    setEditedCards(prev => ({
      ...prev,
      [cardId]: {
        ...prev[cardId],
        [field]: value
      }
    }));
  };

  const handleNestedStatChange = (cardId: string, nestedField: string, value: number) => {
    const card = cards.find(c => c.id === cardId);
    if (!card) return;

    const currentStats = editedCards[cardId]?.stats || card.stats || { hp: 0, def: 0 };
    
    setEditedCards(prev => ({
      ...prev,
      [cardId]: {
        ...prev[cardId],
        stats: {
          ...currentStats,
          [nestedField]: value
        }
      }
    }));
  };

  const saveChanges = async () => {
    const updates = Object.entries(editedCards);
    if (updates.length === 0) {
      toast.info("No changes to save");
      return;
    }

    setSaving(true);
    playSound('click');

    try {
      for (const [id, changes] of updates) {
        const { error } = await supabase
          .from('cards')
          .update(changes)
          .eq('id', id);
        
        if (error) throw error;
      }

      toast.success(`Successfully updated ${updates.length} cards`);
      setEditedCards({});
      fetchCards();
      playSound('success');
    } catch (error: any) {
      toast.error("Failed to save changes: " + error.message);
    } finally {
      setSaving(false);
    }
  };

  const filteredCards = cards.filter(card => {
    const matchesSearch = card.name.toLowerCase().includes(search.toLowerCase()) || 
                         card.type.toLowerCase().includes(search.toLowerCase());
    const matchesRarity = rarityFilter === 'All' || card.rarity === rarityFilter;
    const matchesType = typeFilter === 'All' || card.type === typeFilter;
    return matchesSearch && matchesRarity && matchesType;
  });

  const getRarityColor = (rarity: string) => {
    switch (rarity) {
      case 'Legendary': return 'text-yellow-400';
      case 'Epic': return 'text-purple-400';
      case 'Rare': return 'text-blue-400';
      default: return 'text-gray-400';
    }
  };

  const types = ['All', ...Array.from(new Set(cards.map(c => c.type)))];

  return (
    <div className="space-y-10 pb-20">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-nexus-purple/10 rounded-2xl border border-nexus-purple/20">
            <TrendingUp className="text-nexus-purple" size={32} />
          </div>
          <div>
            <h2 className="text-3xl font-black tracking-tight uppercase">Card Balancing Lab</h2>
            <p className="text-nexus-cyan/40 font-mono text-[10px] uppercase tracking-[0.3em]">Fine-tune the Nexus Meta</p>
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
          <select 
            value={rarityFilter}
            onChange={(e) => setRarityFilter(e.target.value)}
            className="nexus-input !w-auto px-6"
          >
            <option value="All">All Rarities</option>
            <option value="Common">Common</option>
            <option value="Rare">Rare</option>
            <option value="Epic">Epic</option>
            <option value="Legendary">Legendary</option>
          </select>
          <select 
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="nexus-input !w-auto px-6"
          >
            {types.map(t => <option key={t} value={t}>{t}</option>)}
          </select>
          <button 
            onClick={saveChanges}
            disabled={saving || Object.keys(editedCards).length === 0}
            className="nexus-button !w-auto px-8 !h-12 flex items-center gap-3 disabled:opacity-50"
          >
            {saving ? <Loader2 className="animate-spin" size={18} /> : <Save size={18} />}
            Save Changes ({Object.keys(editedCards).length})
          </button>
        </div>
      </div>

      {/* Balancing Table */}
      <div className="bg-black/40 border border-nexus-cyan/10 rounded-[2.5rem] overflow-hidden nexus-panel">
        <div className="overflow-x-auto custom-scrollbar">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-nexus-cyan/10 bg-white/5">
                <th className="p-6 text-[10px] font-mono text-nexus-cyan/40 uppercase tracking-widest">Card Asset</th>
                <th className="p-6 text-[10px] font-mono text-nexus-cyan/40 uppercase tracking-widest">Rarity/Type</th>
                <th className="p-6 text-[10px] font-mono text-nexus-cyan/40 uppercase tracking-widest">Power</th>
                <th className="p-6 text-[10px] font-mono text-nexus-cyan/40 uppercase tracking-widest">Base LV</th>
                <th className="p-6 text-[10px] font-mono text-nexus-cyan/40 uppercase tracking-widest">HP Stat</th>
                <th className="p-6 text-[10px] font-mono text-nexus-cyan/40 uppercase tracking-widest">DEF Stat</th>
                <th className="p-6 text-[10px] font-mono text-nexus-cyan/40 uppercase tracking-widest text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-nexus-cyan/5">
              {loading ? (
                <tr>
                  <td colSpan={7} className="p-20 text-center">
                    <Loader2 className="animate-spin text-nexus-cyan mx-auto mb-4" size={40} />
                    <p className="text-[10px] font-mono text-nexus-cyan/40 uppercase tracking-widest">Syncing Database...</p>
                  </td>
                </tr>
              ) : filteredCards.map((card) => {
                const isEdited = !!editedCards[card.id];
                const currentPower = editedCards[card.id]?.power ?? card.power;
                const currentLevel = editedCards[card.id]?.base_level ?? card.base_level;
                const currentHP = editedCards[card.id]?.stats?.hp ?? card.stats?.hp ?? 0;
                const currentDEF = editedCards[card.id]?.stats?.def ?? card.stats?.def ?? 0;

                return (
                  <tr key={card.id} className={`hover:bg-white/5 transition-colors ${isEdited ? 'bg-nexus-purple/5' : ''}`}>
                    <td className="p-6">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-16 bg-black rounded-lg border border-nexus-cyan/10 overflow-hidden">
                          <img src={card.image_url} alt="" className="w-full h-full object-cover" />
                        </div>
                        <div>
                          <p className="text-xs font-black uppercase tracking-tight">{card.name}</p>
                          <p className="text-[9px] font-mono text-nexus-cyan/40 uppercase tracking-widest">ID: {card.id.slice(0, 8)}</p>
                        </div>
                      </div>
                    </td>
                    <td className="p-6">
                      <div className="space-y-1">
                        <p className={`text-[10px] font-black uppercase ${getRarityColor(card.rarity)}`}>{card.rarity}</p>
                        <p className="text-[9px] font-mono text-white/40 uppercase tracking-widest">{card.type}</p>
                      </div>
                    </td>
                    <td className="p-6">
                      <div className="relative w-24">
                        <Zap className="absolute left-3 top-1/2 -translate-y-1/2 text-nexus-cyan/40" size={12} />
                        <input 
                          type="number"
                          value={currentPower}
                          onChange={(e) => handleStatChange(card.id, 'power', parseInt(e.target.value))}
                          className="nexus-input !h-10 !pl-8 !text-xs !bg-black/60"
                        />
                      </div>
                    </td>
                    <td className="p-6">
                      <input 
                        type="number"
                        value={currentLevel}
                        onChange={(e) => handleStatChange(card.id, 'base_level', parseInt(e.target.value))}
                        className="nexus-input !h-10 !w-20 !text-xs !bg-black/60"
                      />
                    </td>
                    <td className="p-6">
                      <div className="relative w-24">
                        <Flame className="absolute left-3 top-1/2 -translate-y-1/2 text-red-500/40" size={12} />
                        <input 
                          type="number"
                          value={currentHP}
                          onChange={(e) => handleNestedStatChange(card.id, 'hp', parseInt(e.target.value))}
                          className="nexus-input !h-10 !pl-8 !text-xs !bg-black/60"
                        />
                      </div>
                    </td>
                    <td className="p-6">
                      <div className="relative w-24">
                        <Shield className="absolute left-3 top-1/2 -translate-y-1/2 text-nexus-purple/40" size={12} />
                        <input 
                          type="number"
                          value={currentDEF}
                          onChange={(e) => handleNestedStatChange(card.id, 'def', parseInt(e.target.value))}
                          className="nexus-input !h-10 !pl-8 !text-xs !bg-black/60"
                        />
                      </div>
                    </td>
                    <td className="p-6 text-right">
                      {isEdited ? (
                        <span className="inline-flex items-center gap-2 px-3 py-1 bg-nexus-purple/10 text-nexus-purple text-[8px] font-mono font-bold rounded-full border border-nexus-purple/30 uppercase tracking-widest">
                          <AlertCircle size={10} /> Pending
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-2 px-3 py-1 bg-green-500/10 text-green-500 text-[8px] font-mono font-bold rounded-full border border-green-500/30 uppercase tracking-widest">
                          Synced
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Quick Tips */}
      <div className="grid md:grid-cols-3 gap-6">
        <div className="p-6 bg-white/5 border border-white/10 rounded-3xl space-y-3">
          <h4 className="text-[10px] font-black uppercase tracking-widest text-nexus-cyan flex items-center gap-2">
            <Zap size={14} /> Power Scaling
          </h4>
          <p className="text-[10px] text-white/40 leading-relaxed uppercase tracking-wider">
            Legendary cards should typically range between 1500-2000 power. Common cards should stay below 500.
          </p>
        </div>
        <div className="p-6 bg-white/5 border border-white/10 rounded-3xl space-y-3">
          <h4 className="text-[10px] font-black uppercase tracking-widest text-nexus-purple flex items-center gap-2">
            <Shield size={14} /> Defense Ratios
          </h4>
          <p className="text-[10px] text-white/40 leading-relaxed uppercase tracking-wider">
            Defense stats should be roughly 40-60% of the card's Power to ensure balanced battle durations.
          </p>
        </div>
        <div className="p-6 bg-white/5 border border-white/10 rounded-3xl space-y-3">
          <h4 className="text-[10px] font-black uppercase tracking-widest text-red-400 flex items-center gap-2">
            <Flame size={14} /> HP Buffs
          </h4>
          <p className="text-[10px] text-white/40 leading-relaxed uppercase tracking-wider">
            High HP cards (Tanks) should have lower Power to compensate for their survivability in the arena.
          </p>
        </div>
      </div>
    </div>
  );
}
