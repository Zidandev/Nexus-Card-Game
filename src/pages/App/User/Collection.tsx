import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { useNavigate } from 'react-router-dom';
import { LayoutGrid, Filter, Star, Zap, Loader2, Save, Trash2 } from 'lucide-react';
import { supabase } from '@/src/lib/supabase';
import { playSound } from '@/src/lib/sounds';
import { toast } from 'sonner';

interface Card {
  id: string;
  name: string;
  rarity: string;
  power: number;
  type: string;
  image_url: string;
}

export default function CollectionPage({ profile }: { profile: any }) {
  const navigate = useNavigate();
  const [cards, setCards] = useState<Card[]>([]);
  const [lineup, setLineup] = useState<Card[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    if (profile) {
      fetchCollection();
    }
  }, [profile]);

  const fetchCollection = async () => {
    setLoading(true);
    
    // 1. Fetch User's Cards
    const { data: userCardsData } = await supabase
      .from('user_cards')
      .select(`
        card_id,
        card:cards (*)
      `)
      .eq('user_id', profile.id);

    if (userCardsData) {
      const userCards = userCardsData.map(uc => uc.card as unknown as Card);
      setCards(userCards);
    }

    // 2. Fetch Active Deck
    const { data: deckData } = await supabase
      .from('decks')
      .select('*')
      .eq('user_id', profile.id)
      .eq('is_active', true)
      .single();

    if (deckData && deckData.card_ids) {
      // Fetch cards in deck
      const { data: deckCards } = await supabase
        .from('cards')
        .select('*')
        .in('id', deckData.card_ids);
      
      if (deckCards) setLineup(deckCards);
    }
    
    setLoading(false);
  };

  const toggleLineup = (card: Card) => {
    if (lineup.find(c => c.id === card.id)) {
      setLineup(lineup.filter(c => c.id !== card.id));
      playSound('click');
    } else if (lineup.length < 5) {
      setLineup([...lineup, card]);
      playSound('success');
    } else {
      toast.error("Lineup is full (Max 5)");
    }
  };

  const saveDeck = async () => {
    if (lineup.length === 0) {
      toast.error("Lineup cannot be empty!");
      return;
    }
    
    playSound('click');
    const cardIds = lineup.map(c => c.id);
    
    // 1. Deactivate existing active decks for this user
    await supabase
      .from('decks')
      .update({ is_active: false })
      .eq('user_id', profile.id);

    // 2. Insert or Update active deck
    const { error } = await supabase
      .from('decks')
      .insert([{
        user_id: profile.id,
        card_ids: cardIds,
        is_active: true,
        name: 'Main Deck'
      }]);

    if (error) {
      toast.error("Failed to save deck: " + error.message);
    } else {
      toast.success("Lineup Deck saved to Nexus-OS");
      // Log activity
      await supabase.from('activity_logs').insert([{
        user_id: profile.id,
        action: 'UPDATED_DECK',
        details: { count: cardIds.length }
      }]);
    }
  };

  const filteredCards = cards.filter(c => {
    if (filter === 'all') return true;
    return c.rarity.toLowerCase() === filter.toLowerCase();
  });

  if (loading) return (
    <div className="h-full flex items-center justify-center">
      <Loader2 className="animate-spin text-nexus-cyan" size={40} />
    </div>
  );

  return (
    <div className="space-y-10">
      <div className="flex justify-between items-end">
        <div className="flex items-center gap-4">
          <LayoutGrid className="text-pink-600" size={32} />
          <div>
            <h2 className="text-3xl font-black tracking-tight uppercase">You Card</h2>
            <p className="text-nexus-cyan/40 font-mono text-[10px] uppercase tracking-[0.3em]">Your Digital Arsenal</p>
          </div>
        </div>
        <div className="flex gap-3">
          <select 
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="nexus-input !w-auto px-6 !h-12 !text-[10px] bg-black/40 border-nexus-cyan/20 text-nexus-cyan uppercase tracking-widest"
          >
            <option value="all">All Rarities</option>
            <option value="common">Common</option>
            <option value="rare">Rare</option>
            <option value="epic">Epic</option>
            <option value="legendary">Legendary</option>
          </select>
        </div>
      </div>

      {/* Lineup Deck Section */}
      <section className="bg-black/40 border border-nexus-cyan/10 rounded-[2.5rem] p-10 space-y-8 nexus-panel">
        <div className="flex justify-between items-center">
          <h3 className="text-[11px] font-mono font-bold uppercase tracking-[0.2em] flex items-center gap-3 text-nexus-blue">
            <Zap size={16} /> Lineup Deck ({lineup.length}/5)
          </h3>
          <button 
            onClick={saveDeck}
            className="nexus-button !w-auto px-8 !h-12 !text-[10px] flex items-center gap-3"
          >
            <Save size={16} /> Save Deck
          </button>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-6">
          {[0, 1, 2, 3, 4].map((i) => (
            <div key={i} className="aspect-[3/4] bg-black/60 rounded-2xl border-2 border-dashed border-nexus-cyan/10 flex items-center justify-center overflow-hidden relative group">
              {lineup[i] ? (
                <>
                  <img src={lineup[i].image_url || `https://picsum.photos/seed/${lineup[i].name}/400/600`} alt="card" className="w-full h-full object-cover" />
                  <button 
                    onClick={() => toggleLineup(lineup[i])}
                    className="absolute inset-0 bg-red-500/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity"
                  >
                    <Trash2 size={24} className="text-white" />
                  </button>
                </>
              ) : (
                <span className="text-[10px] font-mono text-nexus-cyan/10 uppercase tracking-widest">Empty Slot</span>
              )}
            </div>
          ))}
        </div>
      </section>

      {filteredCards.length > 0 ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-8">
          {filteredCards.map((card) => {
            const isInLineup = lineup.find(c => c.id === card.id);
            return (
              <motion.div
                key={card.id}
                whileHover={{ scale: 1.05, y: -10 }}
                onClick={() => toggleLineup(card)}
                className={`bg-black/40 border rounded-2xl overflow-hidden group cursor-pointer transition-all nexus-panel ${isInLineup ? 'border-nexus-cyan shadow-[0_0_20px_rgba(0,242,255,0.2)]' : 'border-nexus-cyan/10'}`}
              >
                <div className="aspect-[3/4] bg-black relative overflow-hidden">
                  <img src={card.image_url || `https://picsum.photos/seed/${card.name}/400/600`} alt={card.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                  <div className="absolute top-3 right-3 px-3 py-1 bg-black/80 backdrop-blur-md rounded-lg text-[9px] font-mono font-bold uppercase border border-nexus-cyan/20 text-nexus-cyan">
                    {card.rarity}
                  </div>
                  {isInLineup && (
                    <div className="absolute inset-0 bg-nexus-cyan/20 flex items-center justify-center">
                      <div className="bg-nexus-cyan text-black px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest">In Deck</div>
                    </div>
                  )}
                </div>
                <div className="p-5 space-y-3">
                  <h3 className="text-sm font-black tracking-tight uppercase truncate">{card.name}</h3>
                  <div className="flex justify-between items-center">
                    <div className="flex items-center gap-2 text-nexus-cyan">
                      <Zap size={14} />
                      <span className="text-xs font-mono font-bold">{card.power}</span>
                    </div>
                    <div className="flex items-center gap-2 text-nexus-purple">
                      <Star size={14} />
                      <span className="text-[9px] font-mono uppercase tracking-widest">{card.type}</span>
                    </div>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      ) : (
        <div className="p-20 text-center space-y-6 opacity-40">
          <LayoutGrid size={64} className="mx-auto" />
          <p className="text-xl font-black uppercase tracking-widest">No cards found in your collection</p>
          <button 
            onClick={() => navigate('/app/packs')}
            className="nexus-button !w-auto px-10 mx-auto"
          >
            Open Packs
          </button>
        </div>
      )}
    </div>
  );
}
