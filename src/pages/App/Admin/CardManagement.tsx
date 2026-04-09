import React, { useEffect, useState } from 'react';
import { supabase } from '@/src/lib/supabase';
import { motion, AnimatePresence } from 'motion/react';
import { 
  LayoutGrid, 
  Plus, 
  Sparkles, 
  Zap, 
  Star, 
  Trash2, 
  Edit3, 
  Save, 
  X,
  RefreshCw,
  Wand2
} from 'lucide-react';
import { toast } from 'sonner';
import { playSound } from '@/src/lib/sounds';
import { GoogleGenAI, Type } from "@google/genai";

export default function CardManagement() {
  const [cards, setCards] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [editingCard, setEditingCard] = useState<any>(null);

  useEffect(() => {
    fetchCards();
  }, []);

  const fetchCards = async () => {
    setLoading(true);
    const { data } = await supabase.from('cards').select('*').order('created_at', { ascending: false });
    if (data) setCards(data);
    setLoading(false);
  };

  const handleGenerateAI = async () => {
    if (!editingCard?.name) {
      toast.error("Enter a card name first!");
      return;
    }

    setIsGenerating(true);
    playSound('click');

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `Generate RPG card stats and description for a character named "${editingCard.name}". 
        Theme: Sci-fi, Cyberpunk, Outer Space.
        Return JSON format with: 
        power (number 100-2000), 
        rarity (Common, Rare, Epic, Legendary), 
        type (e.g. Mecha, Void, Cyber), 
        description (short), 
        skills (array of 2 strings),
        passive_ability (string),
        combo_description (string).`,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              power: { type: Type.NUMBER },
              rarity: { type: Type.STRING },
              type: { type: Type.STRING },
              description: { type: Type.STRING },
              skills: { type: Type.ARRAY, items: { type: Type.STRING } },
              passive_ability: { type: Type.STRING },
              combo_description: { type: Type.STRING }
            }
          }
        }
      });

      const aiData = JSON.parse(response.text);
      
      // Also generate an image prompt
      const imagePrompt = `Cyberpunk card art for ${editingCard.name}, ${aiData.type} type, high tech, neon colors, cinematic lighting, digital painting style`;
      const imageUrl = `https://pollinations.ai/p/${encodeURIComponent(imagePrompt)}?width=400&height=600&seed=${Math.random()}`;

      setEditingCard({
        ...editingCard,
        ...aiData,
        image_url: imageUrl,
        stats: { hp: Math.floor(aiData.power * 1.5), def: Math.floor(aiData.power * 0.8) },
        skills: aiData.skills,
        base_level: 1,
        is_event_card: false
      });

      toast.success("AI Generation Complete!");
      playSound('success');
    } catch (error) {
      console.error(error);
      toast.error("AI Generation Failed");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSave = async () => {
    playSound('click');
    const { error } = editingCard.id 
      ? await supabase.from('cards').update(editingCard).eq('id', editingCard.id)
      : await supabase.from('cards').insert([editingCard]);

    if (error) {
      toast.error(error.message);
    } else {
      toast.success('Card saved successfully');
      setIsModalOpen(false);
      fetchCards();
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this card?')) return;
    const { error } = await supabase.from('cards').delete().eq('id', id);
    if (error) toast.error(error.message);
    else {
      toast.success('Card deleted');
      fetchCards();
    }
  };

  return (
    <div className="space-y-10">
      <div className="flex justify-between items-end">
        <div className="flex items-center gap-4">
          <LayoutGrid className="text-nexus-purple" size={32} />
          <div>
            <h2 className="text-3xl font-black tracking-tight uppercase">Card Forge</h2>
            <p className="text-nexus-cyan/40 font-mono text-[10px] uppercase tracking-[0.3em]">Create & Manage Digital Assets</p>
          </div>
        </div>
        <button 
          onClick={() => {
            setEditingCard({ name: '', rarity: 'Common', power: 100, stats: {}, skills: [], type: 'Cyber' });
            setIsModalOpen(true);
            playSound('click');
          }}
          className="nexus-button !w-auto px-8 !h-14 flex items-center gap-3"
        >
          <Plus size={20} /> New Card
        </button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-8">
        {cards.map((card) => (
          <motion.div
            key={card.id}
            whileHover={{ y: -5 }}
            className="bg-black/40 border border-nexus-cyan/10 rounded-2xl overflow-hidden group nexus-panel"
          >
            <div className="aspect-[3/4] bg-black relative">
              <img src={card.image_url || "https://picsum.photos/seed/nexus/400/600"} alt={card.name} className="w-full h-full object-cover" />
              <div className="absolute top-3 right-3 px-2 py-1 bg-black/80 rounded-lg text-[8px] font-mono border border-nexus-cyan/20 text-nexus-cyan uppercase">
                {card.rarity}
              </div>
              <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 flex items-center justify-center gap-3 transition-opacity">
                <button 
                  onClick={() => {
                    setEditingCard(card);
                    setIsModalOpen(true);
                  }}
                  className="p-3 bg-nexus-blue text-white rounded-xl"
                >
                  <Edit3 size={18} />
                </button>
                <button 
                  onClick={() => handleDelete(card.id)}
                  className="p-3 bg-red-600 text-white rounded-xl"
                >
                  <Trash2 size={18} />
                </button>
              </div>
            </div>
            <div className="p-4 space-y-2">
              <h3 className="text-xs font-black uppercase truncate">{card.name}</h3>
              <div className="flex justify-between items-center text-[10px] font-mono">
                <span className="text-nexus-cyan flex items-center gap-1"><Zap size={10} /> {card.power}</span>
                <span className="text-nexus-purple">{card.type}</span>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-6">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsModalOpen(false)}
              className="absolute inset-0 bg-black/80 backdrop-blur-md"
            />
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="relative w-full max-w-4xl bg-nexus-bg border border-nexus-cyan/20 rounded-[3rem] overflow-hidden shadow-[0_0_50px_rgba(0,242,255,0.1)]"
            >
              <div className="grid md:grid-cols-2 h-[80vh]">
                {/* Preview */}
                <div className="bg-black/60 p-10 flex flex-col items-center justify-center space-y-6 border-r border-nexus-cyan/10">
                  <div className="w-64 aspect-[3/4] bg-black rounded-3xl border-2 border-nexus-cyan/20 overflow-hidden relative shadow-[0_0_30px_rgba(0,242,255,0.1)]">
                    {isGenerating ? (
                      <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/80 z-20">
                        <RefreshCw className="text-nexus-cyan animate-spin mb-4" size={40} />
                        <p className="text-[10px] font-mono text-nexus-cyan uppercase tracking-widest animate-pulse">AI Generating...</p>
                      </div>
                    ) : null}
                    <img src={editingCard?.image_url || "https://picsum.photos/seed/nexus/400/600"} alt="preview" className="w-full h-full object-cover" />
                    <div className="absolute top-4 right-4 px-3 py-1 bg-black/80 rounded-lg text-[10px] font-mono border border-nexus-cyan/20 text-nexus-cyan uppercase">
                      {editingCard?.rarity}
                    </div>
                  </div>
                  <div className="text-center space-y-2">
                    <h4 className="text-2xl font-black uppercase tracking-tight">{editingCard?.name || "CARD_NAME"}</h4>
                    <p className="text-[10px] text-nexus-cyan/40 font-mono uppercase tracking-widest">{editingCard?.type} // POWER: {editingCard?.power}</p>
                  </div>
                </div>

                {/* Form */}
                <div className="p-10 space-y-6 overflow-y-auto custom-scrollbar">
                  <div className="flex justify-between items-center">
                    <h3 className="text-xl font-black uppercase tracking-tight">Card Details</h3>
                    <button onClick={() => setIsModalOpen(false)} className="p-2 hover:bg-white/5 rounded-full transition-colors">
                      <X size={20} />
                    </button>
                  </div>

                  <div className="space-y-4">
                    <div className="space-y-2">
                      <label className="text-[9px] font-mono text-nexus-cyan/40 uppercase tracking-widest">Name</label>
                      <div className="flex gap-2">
                        <input 
                          type="text" 
                          value={editingCard?.name}
                          onChange={(e) => setEditingCard({...editingCard, name: e.target.value})}
                          className="nexus-input" 
                          placeholder="ENTER_NAME..." 
                        />
                        <button 
                          onClick={handleGenerateAI}
                          disabled={isGenerating}
                          className="px-4 bg-nexus-purple/20 border border-nexus-purple/40 text-nexus-purple rounded-xl hover:bg-nexus-purple hover:text-white transition-all disabled:opacity-50"
                        >
                          <Wand2 size={20} />
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <label className="text-[9px] font-mono text-nexus-cyan/40 uppercase tracking-widest">Rarity</label>
                        <select 
                          value={editingCard?.rarity}
                          onChange={(e) => setEditingCard({...editingCard, rarity: e.target.value})}
                          className="nexus-input"
                        >
                          <option>Common</option>
                          <option>Rare</option>
                          <option>Epic</option>
                          <option>Legendary</option>
                        </select>
                      </div>
                      <div className="space-y-2">
                        <label className="text-[9px] font-mono text-nexus-cyan/40 uppercase tracking-widest">Type</label>
                        <input 
                          type="text" 
                          value={editingCard?.type}
                          onChange={(e) => setEditingCard({...editingCard, type: e.target.value})}
                          className="nexus-input" 
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <label className="text-[9px] font-mono text-nexus-cyan/40 uppercase tracking-widest">Power</label>
                        <input 
                          type="number" 
                          value={editingCard?.power}
                          onChange={(e) => setEditingCard({...editingCard, power: parseInt(e.target.value)})}
                          className="nexus-input" 
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-[9px] font-mono text-nexus-cyan/40 uppercase tracking-widest">Base Level</label>
                        <input 
                          type="number" 
                          value={editingCard?.base_level || 1}
                          onChange={(e) => setEditingCard({...editingCard, base_level: parseInt(e.target.value)})}
                          className="nexus-input" 
                        />
                      </div>
                    </div>

                    <div className="flex items-center gap-3 p-4 bg-white/5 rounded-2xl border border-white/10">
                      <input 
                        type="checkbox" 
                        checked={editingCard?.is_event_card}
                        onChange={(e) => setEditingCard({...editingCard, is_event_card: e.target.checked})}
                        className="w-5 h-5 rounded border-nexus-cyan/20 bg-black text-nexus-cyan focus:ring-nexus-cyan"
                      />
                      <label className="text-xs font-black uppercase tracking-tight">Special Event Card</label>
                    </div>

                    <div className="space-y-2">
                      <label className="text-[9px] font-mono text-nexus-cyan/40 uppercase tracking-widest">Passive Ability</label>
                      <input 
                        type="text" 
                        value={editingCard?.passive_ability}
                        onChange={(e) => setEditingCard({...editingCard, passive_ability: e.target.value})}
                        className="nexus-input" 
                        placeholder="PASSIVE_EFFECT..."
                      />
                    </div>

                    <div className="space-y-2">
                      <label className="text-[9px] font-mono text-nexus-cyan/40 uppercase tracking-widest">Description</label>
                      <textarea 
                        value={editingCard?.description}
                        onChange={(e) => setEditingCard({...editingCard, description: e.target.value})}
                        className="nexus-input h-20 resize-none" 
                      />
                    </div>

                    <div className="space-y-2">
                      <label className="text-[9px] font-mono text-nexus-cyan/40 uppercase tracking-widest">Combo Info</label>
                      <textarea 
                        value={editingCard?.combo_description}
                        onChange={(e) => setEditingCard({...editingCard, combo_description: e.target.value})}
                        className="nexus-input h-20 resize-none" 
                        placeholder="COMBO_DETAILS..."
                      />
                    </div>

                    <button 
                      onClick={handleSave}
                      className="nexus-button !h-14 flex items-center justify-center gap-3"
                    >
                      <Save size={20} /> Save Card
                    </button>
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
