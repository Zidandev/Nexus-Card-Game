import React, { useEffect, useState } from 'react';
import { supabase } from '@/src/lib/supabase';
import { motion } from 'motion/react';
import { 
  Package, 
  Plus, 
  Coins, 
  Zap, 
  Trash2, 
  Edit3, 
  Save,
  Percent
} from 'lucide-react';
import { toast } from 'sonner';
import { playSound } from '@/src/lib/sounds';

export default function PackManagement() {
  const [packs, setPacks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingPack, setEditingPack] = useState<any>(null);

  useEffect(() => {
    fetchPacks();
  }, []);

  const fetchPacks = async () => {
    setLoading(true);
    const { data } = await supabase.from('pack_types').select('*').order('created_at', { ascending: false });
    if (data) setPacks(data);
    setLoading(false);
  };

  const handleSave = async () => {
    playSound('click');
    const { error } = editingPack.id 
      ? await supabase.from('pack_types').update(editingPack).eq('id', editingPack.id)
      : await supabase.from('pack_types').insert([editingPack]);

    if (error) {
      toast.error(error.message);
    } else {
      toast.success('Pack saved successfully');
      setEditingPack(null);
      fetchPacks();
    }
  };

  return (
    <div className="space-y-10">
      <div className="flex justify-between items-end">
        <div className="flex items-center gap-4">
          <Package className="text-nexus-blue" size={32} />
          <div>
            <h2 className="text-3xl font-black tracking-tight uppercase">Pack Factory</h2>
            <p className="text-nexus-cyan/40 font-mono text-[10px] uppercase tracking-[0.3em]">Configure Gacha Probabilities</p>
          </div>
        </div>
        <button 
          onClick={() => {
            setEditingPack({ name: '', price: 500, description: '', odds: { Common: 0.7, Rare: 0.2, Epic: 0.08, Legendary: 0.02 } });
            playSound('click');
          }}
          className="nexus-button !w-auto px-8 !h-14 flex items-center gap-3"
        >
          <Plus size={20} /> New Pack Type
        </button>
      </div>

      <div className="grid lg:grid-cols-2 gap-10">
        {/* Pack List */}
        <div className="space-y-6">
          {packs.map((pack) => (
            <div key={pack.id} className="bg-black/40 border border-nexus-cyan/10 rounded-[2rem] p-8 flex items-center justify-between nexus-panel group hover:border-nexus-cyan/30 transition-all">
              <div className="flex items-center gap-6">
                <div className="w-16 h-16 bg-nexus-blue/10 rounded-2xl flex items-center justify-center border border-nexus-blue/20">
                  <Package size={32} className="text-nexus-blue" />
                </div>
                <div>
                  <h3 className="text-xl font-black uppercase tracking-tight">{pack.name}</h3>
                  <p className="text-[10px] text-nexus-cyan/40 font-mono uppercase tracking-widest flex items-center gap-2">
                    <Coins size={12} /> {pack.price} COINS
                  </p>
                </div>
              </div>
              <div className="flex gap-3">
                <button 
                  onClick={() => setEditingPack(pack)}
                  className="p-3 bg-nexus-blue/10 border border-nexus-blue/30 text-nexus-blue rounded-xl hover:bg-nexus-blue hover:text-white transition-all"
                >
                  <Edit3 size={18} />
                </button>
                <button className="p-3 bg-red-600/10 border border-red-600/30 text-red-600 rounded-xl hover:bg-red-600 hover:text-white transition-all">
                  <Trash2 size={18} />
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Editor */}
        <div className="bg-black/40 border border-nexus-cyan/10 rounded-[2.5rem] p-10 space-y-8 nexus-panel">
          {editingPack ? (
            <>
              <h3 className="text-xl font-black uppercase tracking-tight">Pack Configuration</h3>
              <div className="space-y-6">
                <div className="space-y-2">
                  <label className="text-[9px] font-mono text-nexus-cyan/40 uppercase tracking-widest">Pack Name</label>
                  <input 
                    type="text" 
                    value={editingPack.name}
                    onChange={(e) => setEditingPack({...editingPack, name: e.target.value})}
                    className="nexus-input" 
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[9px] font-mono text-nexus-cyan/40 uppercase tracking-widest">Price (Coins)</label>
                  <input 
                    type="number" 
                    value={editingPack.price}
                    onChange={(e) => setEditingPack({...editingPack, price: parseInt(e.target.value)})}
                    className="nexus-input" 
                  />
                </div>
                
                <div className="space-y-4">
                  <label className="text-[9px] font-mono text-nexus-cyan/40 uppercase tracking-widest flex items-center gap-2">
                    <Percent size={12} /> Probability Odds (Total must be 1.0)
                  </label>
                  <div className="grid grid-cols-2 gap-4">
                    {['Common', 'Rare', 'Epic', 'Legendary'].map((rarity) => (
                      <div key={rarity} className="space-y-1">
                        <p className="text-[8px] font-mono text-nexus-cyan/60 uppercase">{rarity}</p>
                        <input 
                          type="number" 
                          step="0.01"
                          value={editingPack.odds[rarity]}
                          onChange={(e) => setEditingPack({
                            ...editingPack, 
                            odds: { ...editingPack.odds, [rarity]: parseFloat(e.target.value) }
                          })}
                          className="nexus-input !h-10 text-xs" 
                        />
                      </div>
                    ))}
                  </div>
                </div>

                <button 
                  onClick={handleSave}
                  className="nexus-button !h-14 flex items-center justify-center gap-3"
                >
                  <Save size={20} /> Save Configuration
                </button>
              </div>
            </>
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-center space-y-4 opacity-40">
              <Package size={48} />
              <p className="text-[10px] font-mono uppercase tracking-widest">Select a pack to edit or create a new one</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
