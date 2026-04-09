import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { supabase } from '@/src/lib/supabase';
import { playSound } from '@/src/lib/sounds';
import { 
  Package, 
  Sparkles, 
  Zap, 
  Star, 
  Shield, 
  ChevronRight,
  Loader2,
  Gift
} from 'lucide-react';
import { toast } from 'sonner';

interface Card {
  id: string;
  name: string;
  rarity: string;
  power: number;
  type: string;
  image_url: string;
  description: string;
}

export default function StarterPackModal({ profile }: { profile: any }) {
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [cards, setCards] = useState<Card[]>([]);
  const [step, setStep] = useState<'intro' | 'opening' | 'reveal'>('intro');

  useEffect(() => {
    if (profile) {
      checkStarterPack();
    }
  }, [profile]);

  const checkStarterPack = async () => {
    const { count, error } = await supabase
      .from('user_cards')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', profile.id);

    if (error) return;

    // If user has 0 cards, show starter pack modal
    if (count === 0) {
      setIsOpen(true);
    }
  };

  const claimStarterPack = async () => {
    setLoading(true);
    setStep('opening');
    playSound('transition');

    try {
      // Fetch all cards
      const { data: allCards } = await supabase.from('cards').select('*');
      if (!allCards || allCards.length === 0) throw new Error("No cards found in database");

      // Separate by rarity for balancing
      const highRarity = allCards.filter(c => ['Legendary', 'Epic', 'Rare'].includes(c.rarity));
      const commonRarity = allCards.filter(c => c.rarity === 'Common');

      const starterCards: Card[] = [];
      
      // 1. Give 1 high rarity card
      if (highRarity.length > 0) {
        starterCards.push(highRarity[Math.floor(Math.random() * highRarity.length)]);
      }

      // 2. Give 4 more cards (prefer common but can be anything)
      while (starterCards.length < 5) {
        const randomIndex = Math.floor(Math.random() * allCards.length);
        const card = allCards[randomIndex];
        // Avoid duplicates in starter pack
        if (!starterCards.find(c => c.id === card.id)) {
          starterCards.push(card);
        }
      }

      // Add to user_cards
      const userCardsToInsert = starterCards.map(card => ({
        user_id: profile.id,
        card_id: card.id,
        level: Math.floor(Math.random() * 3) + 1, // Random level 1-3
        xp: 0
      }));

      const { error: insertError } = await supabase.from('user_cards').insert(userCardsToInsert);
      if (insertError) throw insertError;

      // Create initial active deck
      const { error: deckError } = await supabase.from('decks').insert({
        user_id: profile.id,
        card_ids: starterCards.map(c => c.id),
        is_active: true,
        name: 'Starter Deck'
      });
      if (deckError) throw deckError;

      // Log activity
      await supabase.from('activity_logs').insert({
        user_id: profile.id,
        action: 'CLAIM_STARTER_PACK',
        details: { card_count: 5, cards: starterCards.map(c => c.name) }
      });

      setCards(starterCards);
      
      // Simulate opening delay
      setTimeout(() => {
        setStep('reveal');
        playSound('success');
      }, 2000);

    } catch (error: any) {
      toast.error("Failed to claim starter pack: " + error.message);
      setIsOpen(false);
    } finally {
      setLoading(false);
    }
  };

  const getRarityColor = (rarity: string) => {
    switch (rarity) {
      case 'Legendary': return 'text-yellow-400 border-yellow-400/50';
      case 'Epic': return 'text-purple-400 border-purple-400/50';
      case 'Rare': return 'text-blue-400 border-blue-400/50';
      default: return 'text-gray-400 border-gray-400/50';
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/90 backdrop-blur-2xl"
          />

          <motion.div 
            initial={{ scale: 0.9, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0, y: 20 }}
            className="relative w-full max-w-4xl bg-nexus-bg border border-nexus-cyan/20 rounded-[3rem] overflow-hidden shadow-[0_0_100px_rgba(0,242,255,0.2)]"
          >
            {step === 'intro' && (
              <div className="p-12 text-center space-y-8">
                <div className="relative inline-block">
                  <motion.div 
                    animate={{ rotate: 360 }}
                    transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                    className="absolute inset-0 bg-gradient-to-r from-nexus-cyan via-nexus-purple to-nexus-cyan rounded-full opacity-20 blur-3xl"
                  />
                  <div className="relative p-8 bg-black/40 border border-nexus-cyan/20 rounded-full">
                    <Gift className="text-nexus-cyan" size={64} />
                  </div>
                </div>

                <div className="space-y-4">
                  <h2 className="text-5xl font-black tracking-tighter uppercase italic">Starter Protocol</h2>
                  <p className="text-nexus-cyan/60 font-mono text-xs uppercase tracking-[0.3em]">Welcome to the Nexus, Operator.</p>
                  <p className="max-w-xl mx-auto text-white/60 leading-relaxed">
                    As a new recruit, the Nexus Council has authorized a <span className="text-nexus-cyan font-bold">Starter Pack</span> to initialize your digital arsenal. 
                    These cards will form your first lineup for the battles ahead.
                  </p>
                </div>

                <button 
                  onClick={claimStarterPack}
                  disabled={loading}
                  className="nexus-button !w-auto px-12 !h-16 flex items-center gap-4 mx-auto group"
                >
                  {loading ? <Loader2 className="animate-spin" /> : <Package size={24} />}
                  INITIALIZE_ARSENAL
                  <ChevronRight className="group-hover:translate-x-1 transition-transform" />
                </button>
              </div>
            )}

            {step === 'opening' && (
              <div className="p-20 text-center space-y-8">
                <div className="relative w-48 h-64 mx-auto">
                  <motion.div 
                    animate={{ 
                      scale: [1, 1.1, 1],
                      rotate: [0, 5, -5, 0],
                      filter: ["brightness(1)", "brightness(2)", "brightness(1)"]
                    }}
                    transition={{ duration: 0.5, repeat: Infinity }}
                    className="w-full h-full bg-nexus-cyan/20 border-2 border-nexus-cyan rounded-2xl flex items-center justify-center"
                  >
                    <Package className="text-nexus-cyan animate-bounce" size={64} />
                  </motion.div>
                  <motion.div 
                    animate={{ scale: [1, 2], opacity: [0.5, 0] }}
                    transition={{ duration: 1, repeat: Infinity }}
                    className="absolute inset-0 border-4 border-nexus-cyan rounded-2xl"
                  />
                </div>
                <div className="space-y-2">
                  <h3 className="text-2xl font-black uppercase tracking-widest animate-pulse">Decrypting Assets...</h3>
                  <p className="text-[10px] font-mono text-nexus-cyan/40 uppercase tracking-[0.5em]">Accessing Secure Vault // Sector 7G</p>
                </div>
              </div>
            )}

            {step === 'reveal' && (
              <div className="p-10 space-y-10">
                <div className="text-center space-y-2">
                  <h2 className="text-3xl font-black uppercase tracking-tight">Arsenal Initialized</h2>
                  <p className="text-[10px] font-mono text-nexus-cyan/40 uppercase tracking-widest">5 New Digital Assets Added to Collection</p>
                </div>

                <div className="grid grid-cols-5 gap-4">
                  {cards.map((card, i) => (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0, y: 50, rotateY: 90 }}
                      animate={{ opacity: 1, y: 0, rotateY: 0 }}
                      transition={{ delay: i * 0.2, duration: 0.5, type: "spring" }}
                      className="bg-black/40 border border-nexus-cyan/10 rounded-xl overflow-hidden group nexus-panel"
                    >
                      <div className="aspect-[3/4] bg-black relative">
                        <img src={card.image_url} alt={card.name} className="w-full h-full object-cover" />
                        <div className={`absolute top-2 right-2 px-1.5 py-0.5 bg-black/80 rounded border text-[7px] font-mono uppercase ${getRarityColor(card.rarity)}`}>
                          {card.rarity}
                        </div>
                      </div>
                      <div className="p-3 space-y-1">
                        <h4 className="text-[9px] font-black uppercase truncate">{card.name}</h4>
                        <div className="flex justify-between items-center text-[8px] font-mono text-nexus-cyan">
                          <span className="flex items-center gap-0.5"><Zap size={8} /> {card.power}</span>
                          <span className="opacity-40">{card.type}</span>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>

                <button 
                  onClick={() => setIsOpen(false)}
                  className="nexus-button !w-auto px-12 !h-14 mx-auto flex items-center gap-3"
                >
                  ENTER_THE_NEXUS
                </button>
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
